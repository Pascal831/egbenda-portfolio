# UdaPlay: An AI Research Agent for the Video Game Industry

A research agent that answers questions about video games from its own vector database first, judges whether those results are good enough, and falls back to a web search when they aren't.

- **Program:** Udacity Agentic AI Nanodegree (in progress)
- **Completed:** Dec 2026
- **Write-up:** [pascalegbenda.com](https://www.pascalegbenda.com/work/udaplay-research-agent)

## What's here

- [`Udaplay_01_starter_project.ipynb`](Udaplay_01_starter_project.ipynb): Part 1, offline RAG. Indexes the 15 games in [`games/`](games/) into a persistent ChromaDB collection with OpenAI embeddings, and tests semantic search.
- [`Udaplay_02_starter_project.ipynb`](Udaplay_02_starter_project.ipynb): Part 2, the agent. Three tools (`retrieve_game`, `evaluate_retrieval`, `game_web_search`), a tool-calling agent with per-session conversation state and structured answers, and a state-machine version of the same retrieve, evaluate, fall back process.
- [`lib/`](lib/): the agent framework the notebooks import (LLM wrapper, messages, tools, state machine, agent).
- [`COURSE_README.md`](COURSE_README.md): the project brief and setup notes.

The `chromadb/` folder that Part 1 builds is not included (about 60 MB, rebuilt by running Part 1). This is my submitted project work for the Udacity program, kept as submitted. No API keys or credentials are included; put your own `OPENAI_API_KEY`, `OPENAI_BASE_URL` and `TAVILY_API_KEY` in a `.env` file to run it.
