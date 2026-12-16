# Beaver's Choice Paper Company: A Multi-Agent Sales Team

The capstone project of my Udacity Agentic AI Nanodegree. Five agents handle a paper supplier's customer requests end to end: they check stock and reorder from suppliers, quote prices with bulk discounts, record the sale, and write the reply to the customer. A fifth agent reviews the business at the end of the run.

- **Program:** Udacity Agentic AI Nanodegree ([certificate](https://www.udacity.com/certificate/e/6c3306e6-eb4e-11f1-b56b-b37211962875))
- **Completed:** Dec 2026
- **Write-up:** [pascalegbenda.com](https://www.pascalegbenda.com/work/paper-company-sales-team)

## What's here

- [`project_starter.py`](project_starter.py): the full implementation in one file. A smolagents Orchestrator delegates each request to Inventory, Quoting and Sales agents, whose tools wrap the starter's database helpers; a Business Advisor agent runs once at the end.
- [`agent_workflow_diagram.png`](agent_workflow_diagram.png): the agents, their tools, the helper functions they call, and how data flows between them.
- [`design_notes.md`](design_notes.md): the design, business rules, evaluation results and suggested improvements.
- [`test_results.csv`](test_results.csv): the output for all 20 sample requests, with cash balance, inventory value, the customer reply, order status and amount charged.

![Agent workflow diagram](agent_workflow_diagram.png)

This is my submitted project work for the Udacity program, kept as submitted. The course's data files (`quotes.csv`, `quote_requests.csv`, `quote_requests_sample.csv`) are not included. No API keys or credentials are included; put your own `UDACITY_OPENAI_API_KEY` in a `.env` file to run it.
