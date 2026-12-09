# NASA Mission Intelligence Chat: Project Report

**Author:** Pascal Egbenda  
**Date:** October 4, 2026

## 1. Project overview

NASA Mission Intelligence Chat is a Retrieval-Augmented Generation (RAG) application that lets a user ask questions about Apollo 11, Apollo 13, and Challenger mission documents. The system combines five main components: an embedding pipeline, a RAG retrieval client, an LLM client, a RAGAS evaluator, and a Streamlit chat application. A user question is embedded and searched against the ChromaDB collection, the most relevant mission passages are formatted as context, the LLM generates a source-aware answer, and the evaluator scores the response. The goal is to make the historical mission archive easier to explore while keeping answers grounded in retrieved documents.

## 2. How to run it

```bash
python embedding_pipeline.py --openai-key YOUR_KEY --data-path ./data_text
python embedding_pipeline.py --openai-key YOUR_KEY --stats-only
streamlit run chat.py
python ragas_evaluator.py --dataset evaluation_dataset.txt
python ragas_evaluator.py --dataset evaluation_dataset.txt --query-expansion --output batch_evaluation_query_expansion.json
```

Before running the project, I installed the required packages with `pip install -r requirements.txt`. I also had to fix a RAGAS 0.4.3 compatibility issue by changing the VertexAI imports from `langchain_community` to `langchain_google_vertexai`, as documented in the project README.

## 3. Implementation summary

### 3.1 Embedding pipeline

I used character-based chunking with a chunk size of 500 characters and an overlap of 100 characters. The overlap helps preserve meaning when an important statement crosses a chunk boundary, while the splitter tries to end chunks at natural paragraph, sentence, or line breaks where possible. In my completed run, 12 source files produced 17,928 chunks: 9,646 for Apollo 11, 7,218 for Apollo 13, and 1,064 for Challenger. The chunks were embedded with `text-embedding-3-small` in batches of 50, and metadata such as mission, source, category, file path, and chunk position was stored with each chunk.

![Collection statistics](stats.png)

The statistics show that the collection contains 17,928 embedded text chunks covering all three missions, with the largest share coming from Apollo 11 and Apollo 13 source material.

### 3.2 Retrieval and context

For retrieval, the user's question is embedded with the same embedding model used for the document chunks. The RAG client searches ChromaDB for the most similar passages, optionally applies a mission filter, sorts results by similarity, and removes repeated snippets. The selected passages are then formatted into numbered sources that include mission, document, and category information so the LLM can answer with traceable `[Source N]` citations.

### 3.3 LLM client

The LLM client uses a system prompt that tells the model to behave as a NASA mission specialist and answer primarily from the retrieved context. It is instructed to cite retrieved evidence using `[Source N]`, state when the available context is insufficient, and clearly label any general knowledge that is not supported by the retrieved documents. To keep the conversation manageable, only the 10 most recent messages are passed forward. I used `gpt-4o-mini` as the default answer model.

### 3.4 Evaluation

The application evaluates each answer using response relevancy, faithfulness, and context precision. The batch evaluator also calculates BLEU and ROUGE against expected answers in an eight-question test dataset covering overview, emergency, crew, disaster analysis, technical, timeline, and out-of-scope cases. Invalid or empty inputs return an error message instead of crashing the evaluation pipeline.

![Chat app with evaluation scores](chat.png)

The screenshot above shows the current chat application answering an Apollo 13 question with mission-focused retrieval, query expansion enabled, and the evaluation scores displayed for the generated response.

## 4. Challenges and solutions

One of the first problems I encountered was that RAGAS 0.4.3 failed to import because it expected `ChatVertexAI` and `VertexAI` in older `langchain_community` paths. I traced the error to the installed RAGAS package and fixed the imports to use `langchain_google_vertexai`. After verifying the replacement imports, RAGAS loaded successfully.

I also ran into missing dependency errors when the workspace environment did not yet have everything required by the starter project. Installing the packages from `requirements.txt` resolved those failures and allowed me to test the components individually before integrating them.

The embedding run also experienced API rate limiting, which caused retries and slowed the full indexing process. The pipeline handled this with retry behavior, and I kept batched embedding requests so that I was not sending one request per chunk. Even with the delays, the final run completed with 17,928 chunks and no processing errors.

A more important retrieval issue was that some questions did not return the passage that contained the exact answer. For example, the baseline Apollo 13 crew question retrieved mission documents but not the crew-name passage, so the model knew the names only as background knowledge. I added optional query expansion so the search could use both the original question and a hypothetical answer-like passage, which improved retrieval for some questions, most clearly the Apollo 13 crew question.

Another problem was that the model sometimes presented correct general knowledge as if it had come directly from a retrieved source. I tightened the system prompt so unsupported information had to be identified as background rather than cited as document evidence. This did not solve every retrieval gap, but it made the answers more transparent about what was and was not grounded in the archive.

## 5. Evaluation results

I ran the same eight-question batch evaluation twice with three retrieved documents per question. The baseline used the original retrieval and prompting behavior, while the second run combined a stricter grounding prompt with query expansion before retrieval.

| Metric (mean of 8 questions) | Baseline | Stricter prompt + query expansion |
|---|---:|---:|
| Response relevancy | 0.672 | 0.757 |
| Faithfulness | 0.522 | 0.781 |
| Context precision | 0.604 | 0.802 |
| BLEU | 0.115 | 0.064 |
| ROUGE | 0.289 | 0.266 |

The full per-question results are saved in `batch_evaluation_baseline.json` and `batch_evaluation_query_expansion.json`.

The second run improved the three RAG-focused metrics, especially faithfulness and context precision. A clear example was the Apollo 13 crew question: faithfulness increased from 0 to 1.0 once the retrieval step found a passage containing Lovell, Swigert, and Haise. However, BLEU and ROUGE both decreased, showing that stronger grounding did not necessarily produce wording that more closely matched the reference answers. One comparison is not completely like-for-like: the expected answer for the Challenger crew question was corrected between the two runs to include the commander and pilot, so that question's BLEU and ROUGE scores should be interpreted with that change in mind.

There were also cases where retrieval was still incomplete. For the Apollo 11 program-alarm question, the baseline named the `1202` alarm but attached an unsupported citation; after the changes, the answer was better grounded in the mission report but no longer stated the exact alarm number. For the Apollo 13 problems question, the oxygen-flow evidence was retrieved, but the specific failed oxygen-tank passage was still missing, so the tank failure had to be labeled as background knowledge. The out-of-scope Artemis budget question was correctly refused in both runs, even though response relevancy and context precision still scored 0 for that case. Because I changed both the prompt and retrieval strategy at the same time, these results do not isolate which change caused each individual improvement.

## 6. Additional features

- Mission-specific filtering and a sources panel in the Streamlit chat interface.
- Optional HyDE-style query expansion in both the chat app and batch evaluation.
- Batch evaluation with per-question scores, aggregate statistics, and JSON output.
- Similarity ordering and de-duplication of repeated retrieved passages.

## 7. Limitations and future work

The system still has retrieval limitations, especially for famous statements or exact facts that fall across OCR-heavy text and 500-character chunks. The live metrics also do not directly measure completeness, so an answer can be relevant and well-grounded while still missing part of the expected answer. In addition, the evaluation dataset contains only eight questions, and LLM-based judging can vary between runs. Future improvements could include larger or adaptive chunks, retrieving more passages, hybrid keyword-plus-vector search, re-ranking, a larger evaluation set, and a reference-based retrieval metric such as context recall.

## 8. Sample questions and expected responses

See `evaluation_dataset.txt` for the eight batch-evaluation questions, expected answers, mission filters, and expected source documents.

## 9. Acknowledgements

I used generative AI assistance during the project for code implementation and refinement across the Python components, as well as for troubleshooting, explanations, and help organizing and refining this report. I reviewed and tested the generated code in my own workspace and verified the implementation behavior and reported results against my own project runs, output files, and evaluation results. I also used the Udacity starter project instructions, project README, and the documentation for the libraries used in the implementation.
