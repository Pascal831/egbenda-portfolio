import os
import chromadb
from chromadb.config import Settings
from chromadb.utils.embedding_functions import OpenAIEmbeddingFunction
from typing import Dict, List, Optional
from pathlib import Path

# Vocareum keys (starting with "voc-") only work through Vocareum's endpoint
VOCAREUM_BASE_URL = "https://openai.vocareum.com/v1"

# Used when a collection does not record which embedding model built it
DEFAULT_EMBEDDING_MODEL = "text-embedding-3-small"

# Longest excerpt, in characters, passed to the LLM for one retrieved document
MAX_DOCUMENT_CHARS = 2000

# The same settings object must be used every time a database folder is opened
CHROMA_SETTINGS = Settings(anonymized_telemetry=False)


def discover_chroma_backends() -> Dict[str, Dict[str, str]]:
    """Discover available ChromaDB backends in the project directory"""
    backends = {}
    current_dir = Path(".")

    # Look for ChromaDB directories: folders whose name contains "chroma"
    chroma_dirs = sorted(
        d for d in current_dir.iterdir()
        if d.is_dir() and "chroma" in d.name.lower()
    )

    # Loop through each discovered directory
    for chroma_dir in chroma_dirs:
        # Wrap connection attempt in try-except block for error handling
        try:
            # Initialize database client with directory path and configuration settings
            client = chromadb.PersistentClient(path=str(chroma_dir), settings=CHROMA_SETTINGS)

            # Retrieve list of available collections from the database
            collections = client.list_collections()

            # Loop through each collection found
            for collection in collections:
                collection_name = getattr(collection, "name", str(collection))

                # Create unique identifier key combining directory and collection names
                key = f"{chroma_dir.name}_{collection_name}"

                # Get document count with fallback for unsupported operations
                try:
                    document_count = client.get_collection(collection_name).count()
                except Exception:
                    document_count = "unknown"

                # Build information dictionary and add it to the backends
                backends[key] = {
                    "directory": str(chroma_dir),
                    "collection_name": collection_name,
                    "display_name": f"{collection_name} ({document_count} docs) in {chroma_dir.name}",
                    "document_count": str(document_count),
                }

        # Handle connection or access errors gracefully
        except Exception as e:
            # Create fallback entry for inaccessible directories, with the
            # error shown (truncated) in the display name
            error_text = str(e)
            if len(error_text) > 50:
                error_text = error_text[:50] + "..."
            backends[chroma_dir.name] = {
                "directory": str(chroma_dir),
                "collection_name": "",
                "display_name": f"{chroma_dir.name} (Error: {error_text})",
                "document_count": "0",
            }

    # Return complete backends dictionary with all discovered collections
    return backends


def _build_embedding_function(model_name: str) -> OpenAIEmbeddingFunction:
    """
    Create the function ChromaDB uses to embed search queries.

    Queries must be embedded with the same model as the stored documents. The key
    is read from CHROMA_OPENAI_API_KEY (set by the chat app) or OPENAI_API_KEY.
    """
    api_key = os.getenv("CHROMA_OPENAI_API_KEY") or os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise ValueError("No OpenAI API key found. Set OPENAI_API_KEY or enter the key in the sidebar.")
    os.environ["CHROMA_OPENAI_API_KEY"] = api_key

    api_base = os.getenv("OPENAI_BASE_URL")
    if not api_base and api_key.startswith("voc"):
        api_base = VOCAREUM_BASE_URL

    return OpenAIEmbeddingFunction(
        model_name=model_name,
        api_base=api_base,
        api_key_env_var="CHROMA_OPENAI_API_KEY",
    )


def initialize_rag_system(chroma_dir: str, collection_name: str):
    """Initialize the RAG system with specified backend (cached for performance)"""

    # Create a chromadb persistentclient
    client = chromadb.PersistentClient(path=chroma_dir, settings=CHROMA_SETTINGS)

    # Find out which embedding model built the collection (recorded by the pipeline)
    metadata = client.get_collection(name=collection_name).metadata or {}
    embedding_model = metadata.get("embedding_model", DEFAULT_EMBEDDING_MODEL)

    # Return the collection with the collection_name, set up to embed queries
    # with that same model. The chat app expects (collection, success, error).
    collection = client.get_collection(
        name=collection_name,
        embedding_function=_build_embedding_function(embedding_model),
    )
    return collection, True, None


def _normalize_text(text: str) -> str:
    """Collapse whitespace and case so that repeated snippets can be recognized."""
    return " ".join(str(text or "").lower().split())


def _sort_and_deduplicate(results: Dict) -> Dict:
    """
    Order query results from most to least similar and remove repeated snippets.

    The same passage can appear more than once in the archive (for example in
    two transcripts of the same event). Sending it twice wastes context space,
    so only the best-scoring copy of each snippet is kept.
    """
    if not results or not results.get("documents") or not results["documents"][0]:
        return results

    documents = results["documents"][0]
    count = len(documents)

    def column(name, default):
        values = results.get(name)
        return values[0] if values and values[0] is not None and len(values[0]) == count else [default] * count

    ids = column("ids", None)
    metadatas = column("metadatas", None)
    distances = column("distances", None)

    # Sort by score: a smaller distance means a closer match
    order = list(range(count))
    if all(d is not None for d in distances):
        order.sort(key=lambda i: distances[i])

    # Deduplicate, keeping the first (best-scoring) copy of each snippet
    seen = set()
    kept = []
    for i in order:
        fingerprint = _normalize_text(documents[i])
        if not fingerprint or fingerprint in seen:
            continue
        seen.add(fingerprint)
        kept.append(i)

    cleaned = dict(results)
    cleaned["documents"] = [[documents[i] for i in kept]]
    if results.get("ids"):
        cleaned["ids"] = [[ids[i] for i in kept]]
    if results.get("metadatas"):
        cleaned["metadatas"] = [[metadatas[i] or {} for i in kept]]
    if results.get("distances"):
        cleaned["distances"] = [[distances[i] for i in kept]]
    return cleaned


def retrieve_documents(collection, query: str, n_results: int = 3,
                      mission_filter: Optional[str] = None) -> Optional[Dict]:
    """Retrieve relevant documents from ChromaDB with optional filtering"""

    # Initialize filter variable to None (represents no filtering)
    where_filter = None

    # Check if filter parameter exists and is not set to "all" or equivalent
    if mission_filter:
        normalized = mission_filter.strip().lower().replace(" ", "_")
        if normalized not in ("", "all", "all_missions", "any", "none"):
            # Create filter dictionary matching the "mission" metadata field,
            # for example {"mission": "apollo_13"}
            where_filter = {"mission": normalized}

    # Never ask for more results than the collection holds
    try:
        n_results = max(1, min(n_results, collection.count()))
    except Exception:
        n_results = max(1, n_results)

    # Execute database query
    results = collection.query(
        query_texts=[query],                                # search query, as a list
        n_results=n_results,                                # maximum number of results
        where=where_filter,                                 # None means no filtering
        include=["documents", "metadatas", "distances"],
    )

    # Return query results to caller, best match first and without repeated snippets
    return _sort_and_deduplicate(results)


def format_context(documents: List[str], metadatas: List[Dict]) -> str:
    """Format retrieved documents into context"""
    if not documents:
        return ""

    separator = "-" * 60

    # Initialize list with header text for context section
    context_parts = ["=== RETRIEVED NASA MISSION DOCUMENTS ===",
                     "(ordered from most to least relevant)"]

    # Loop through paired documents and their metadata using enumeration
    seen_snippets = set()
    source_number = 0
    for index, document in enumerate(documents):
        text = (document or "").strip()

        # Skip empty snippets and snippets that repeat an earlier one
        fingerprint = _normalize_text(text)
        if not fingerprint or fingerprint in seen_snippets:
            continue
        seen_snippets.add(fingerprint)
        source_number += 1

        metadata = (metadatas[index] if metadatas and index < len(metadatas) else None) or {}

        # Extract mission information from metadata with fallback value,
        # and clean up its formatting ("apollo_11" -> "Apollo 11")
        mission = str(metadata.get("mission", "unknown")).replace("_", " ").title()

        # Extract source information from metadata with fallback value
        source = str(metadata.get("source", "unknown source"))

        # Extract category information from metadata with fallback value,
        # and clean up its formatting ("public_affairs_officer" -> "Public Affairs Officer")
        category = str(metadata.get("document_category", "general")).replace("_", " ").title()

        # Create formatted source header with index number and extracted information
        context_parts.append(separator)
        context_parts.append(
            f"[Source {source_number}] Mission: {mission} | Document: {source} | Category: {category}"
        )

        # Check document length and truncate if necessary
        if len(text) > MAX_DOCUMENT_CHARS:
            text = text[:MAX_DOCUMENT_CHARS].rstrip() + "... [truncated]"

        # Add truncated or full document content to context parts list
        context_parts.append(text)

    if source_number == 0:
        return ""
    context_parts.append(separator)

    # Join all context parts with newlines and return formatted string
    return "\n".join(context_parts)
