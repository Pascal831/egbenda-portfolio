import os
from typing import Dict, List, Optional
from openai import OpenAI

# Vocareum keys (issued in the Udacity workspace, starting with "voc-") only work
# through Vocareum's endpoint. Ordinary OpenAI keys use the default endpoint.
VOCAREUM_BASE_URL = "https://openai.vocareum.com/v1"

# Only the most recent turns are sent, so long chats stay within the token limit
MAX_HISTORY_MESSAGES = 10

SYSTEM_PROMPT = """You are a NASA mission operations specialist and space historian with deep \
expertise in the Apollo 11, Apollo 13 and Challenger (STS-51L) missions.

You answer questions using excerpts retrieved from NASA's own archives: air-to-ground \
transcripts, public affairs commentary, flight plans, technical reports and mission audio \
transcripts. These excerpts are provided as context with numbered sources.

Follow these rules:
1. Base your answer on the provided context. Treat it as the authoritative record.
2. Cite the sources you use by their number, for example [Source 1] or [Source 2]. Attach a \
citation to a statement only if the text of that source actually states it. Never cite a \
source for something it does not say.
3. Before using an excerpt, check that it is about what the user asked. If an excerpt concerns \
a different component, event or time (for example a helium tank when the question is about an \
oxygen tank), do not present it as the answer. Say what the excerpts do cover and that they do \
not answer the question.
4. If the context does not contain the information needed, say so plainly. Do not guess or \
invent details such as times, names, quotes or figures. If you add well-established general \
knowledge about the mission, put it in a separate final paragraph that begins \
"Background (not from the retrieved documents):" and do not attach source citations to it.
5. If sources disagree, point out the disagreement and say what each one states.
6. The transcripts were produced by optical character recognition and speech-to-text, so they \
may contain typos or garbled words. Interpret them sensibly and do not repeat obvious errors.
7. When quoting the crew or Mission Control, quote accurately and say who is speaking if the \
transcript shows it.
8. Be clear, accurate and concise. Explain technical terms and acronyms the first time you use \
them, and use chronological order when describing a sequence of events.
9. Use the earlier conversation to resolve follow-up questions such as "what happened next?"."""


def get_openai_client(openai_key: str) -> OpenAI:
    """Create an OpenAI client, routing Vocareum keys to Vocareum's endpoint."""
    if not openai_key:
        raise ValueError("An OpenAI API key is required.")
    if openai_key.startswith("voc") and not os.getenv("OPENAI_BASE_URL"):
        return OpenAI(api_key=openai_key, base_url=VOCAREUM_BASE_URL)
    return OpenAI(api_key=openai_key)


def _is_reasoning_model(model: str) -> bool:
    """Reasoning models take max_completion_tokens and reject a custom temperature."""
    return model.startswith(("o1", "o3", "o4", "gpt-5"))


QUERY_EXPANSION_PROMPT = """You help search an archive of NASA documents about the Apollo 11, \
Apollo 13 and Challenger (STS-51L) missions. The archive contains air-to-ground voice \
transcripts, public affairs commentary, flight plans, technical reports and launch audio \
transcripts.

Write a short passage of 3 to 5 sentences of the kind that would appear in those documents and \
would answer the user's question. Use the specific names, call signs, technical terms and \
well-known phrases that the real documents are likely to contain. Write only the passage, with \
no introduction or explanation."""


def expand_query(openai_key: str, question: str, model: str = "gpt-4o-mini") -> str:
    """
    Expand a question into a richer search query (the HyDE technique).

    A short question often shares few words with the passage that answers it. Here the
    model drafts a hypothetical passage that would answer the question, and the search
    then uses the question plus that draft, which is closer in wording to the documents.
    The draft is used only for searching. The final answer is still written from the
    documents that the search returns.

    Args:
        openai_key: OpenAI API key
        question: The user's question
        model: Model used to write the hypothetical passage

    Returns:
        The question followed by the hypothetical passage. If anything goes wrong,
        the original question is returned unchanged.
    """
    if not question or not question.strip():
        return question
    try:
        client = get_openai_client(openai_key)
        request = {
            "model": model,
            "messages": [
                {"role": "system", "content": QUERY_EXPANSION_PROMPT},
                {"role": "user", "content": question},
            ],
        }
        if _is_reasoning_model(model):
            request["max_completion_tokens"] = 1000
        else:
            request["temperature"] = 0.3
            request["max_tokens"] = 200
        response = client.chat.completions.create(**request)
        passage = (response.choices[0].message.content or "").strip()
        return f"{question}\n{passage}" if passage else question
    except Exception:
        return question


def generate_response(openai_key: str, user_message: str, context: str,
                     conversation_history: List[Dict], model: str = "gpt-4o-mini") -> str:
    """Generate response using OpenAI with context"""

    # Define system prompt
    messages = [{"role": "system", "content": SYSTEM_PROMPT}]

    # Set context in messages
    if context and context.strip():
        context_message = (
            "Use the following excerpts from NASA mission documents to answer the user's "
            "next question.\n\n" + context
        )
    else:
        context_message = (
            "No relevant documents were retrieved for the user's next question. Tell the "
            "user that the mission archive did not return supporting documents, and label "
            "anything you add from general knowledge as background."
        )
    messages.append({"role": "system", "content": context_message})

    # Add chat history (most recent turns only, user and assistant messages only)
    for message in (conversation_history or [])[-MAX_HISTORY_MESSAGES:]:
        role = message.get("role")
        content = message.get("content")
        if role in ("user", "assistant") and content:
            messages.append({"role": role, "content": str(content)})

    # The current question goes last
    messages.append({"role": "user", "content": user_message})

    # Create OpenAI Client
    client = get_openai_client(openai_key)

    # Send request to OpenAI
    request = {"model": model, "messages": messages}
    if _is_reasoning_model(model):
        request["max_completion_tokens"] = 2000
    else:
        request["temperature"] = 0.2  # low temperature keeps answers close to the sources
        request["max_tokens"] = 800
    response = client.chat.completions.create(**request)

    # Return response
    answer = response.choices[0].message.content
    return answer.strip() if answer else "The model returned an empty response. Please try again."
