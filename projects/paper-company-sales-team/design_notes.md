# Beaver's Choice Paper Company – Multi-Agent System
## Design Notes and Reflection Report

**Files in this submission**

| File | Purpose |
|---|---|
| `project_starter.py` | Complete implementation (single Python file) |
| `agent_workflow_diagram.png` | Agent workflow diagram (agents, tools, helper functions, data flow) |
| `test_results.csv` | Output of `run_test_scenarios()` on all 20 rows of `quote_requests_sample.csv` |
| `design_notes.md` | This report |

---

## 1. System overview

The system automates three jobs for Beaver's Choice: answering inventory questions and reordering stock, quoting customers, and finalizing sales. It is built with **smolagents** (`ToolCallingAgent`, model `gpt-4o-mini` through the Vocareum OpenAI proxy). It uses **five agents**, the maximum the project allows.

| # | Agent | Responsibility (no overlap) | Tools (→ starter helper functions used) |
|---|---|---|---|
| 1 | **Orchestrator Agent** | Receives each customer request, delegates the work in a fixed order, and returns the customer reply. It never touches the database directly. | `delegate_to_inventory_agent`, `delegate_to_quoting_agent`, `delegate_to_sales_agent` |
| 2 | **Inventory Agent** | Reads the request, maps the wording to exact catalog items, checks stock and supplier lead times, decides what to reorder, and places restock orders. | `extract_order_items`; `plan_order_fulfillment` (→ `get_stock_level`, `get_supplier_delivery_date`, `get_cash_balance`); `place_restock_orders` (→ `create_transaction` 'stock_orders'); `check_item_stock` (→ `get_stock_level`); `get_inventory_snapshot` (→ `get_all_inventory`); `check_supplier_delivery` (→ `get_supplier_delivery_date`) |
| 3 | **Quoting Agent** | Prices the items that can be supplied, using historical quotes for consistency and bulk-discount tiers. | `find_similar_past_quotes` (→ `search_quote_history`); `calculate_quote` |
| 4 | **Sales Agent** | Runs a cash health check, re-verifies stock, records the sale and writes the customer-facing reply. | `check_cash_balance` (→ `get_cash_balance`); `finalize_sales_order` (→ `get_stock_level`, `create_transaction` 'sales') |
| 5 | **Business Advisor Agent** | Runs once after all requests are processed. It reviews the financial report and inventory and recommends improvements. This is one of the rubric's stand-out suggestions. | `get_financial_report` (→ `generate_financial_report`); `get_inventory_snapshot` (→ `get_all_inventory`) |

All seven required helper functions are used in at least one tool: `create_transaction`, `get_all_inventory`, `get_stock_level`, `get_supplier_delivery_date`, `get_cash_balance`, `generate_financial_report` and `search_quote_history`. `init_database` is called at the start of `run_test_scenarios()`. The starter code called it without its `db_engine` argument, which raised an error, so I fixed that call.

### 1.1 Workflow (see `agent_workflow_diagram.png`)

1. **Customer → Orchestrator.** The request text, with its request date appended, arrives at the Orchestrator. Before the Orchestrator runs, `handle_request()` stores the text in a shared per-request *order context*.
2. **Orchestrator → Inventory Agent.**
   - `extract_order_items` parses each line item ("500 reams of printer paper" becomes 250,000 units of *A4 paper*) and the delivery deadline ("April 15, 2025" becomes 2025-04-15).
   - `plan_order_fulfillment` labels every line as one of:
     - **in stock**: dispatched the next day;
     - **restock needed**: the supplier order arrives before the deadline and cash stays above a $5,000 reserve;
     - **declined**: we don't sell the item, or a restock would arrive after the deadline. The reason is recorded.
   - `place_restock_orders` writes the supplier orders to the database. It also tops up any item that would fall below its minimum stock level.
3. **Orchestrator → Quoting Agent.** The Orchestrator passes on the inventory summary.
   - `find_similar_past_quotes` retrieves comparable historical quotes.
   - `calculate_quote` prices each available line at list price with bulk tiers: **5% from 500 units, 10% from 1,000, 15% from 5,000**. The total is rounded *down* to a whole dollar in the customer's favour, matching the "rounded, friendly total" style of the historical quotes.
4. **Orchestrator → Sales Agent.** The Orchestrator passes on the quote summary.
   - `check_cash_balance` is the health check.
   - `finalize_sales_order` re-checks stock for each line, records a `sales` transaction per line, and builds the customer message.
5. **Orchestrator → Customer.** The Orchestrator returns the customer message as its final answer.
6. **After the last request**, the Business Advisor Agent reviews the financial report and inventory snapshot and prints three recommendations.

### 1.2 Why this architecture

- **One agent per business function.** The rubric asks for distinct inventory, quoting and sales roles, so each gets its own agent and tool set. No tool is shared across the three order-handling agents except `get_inventory_snapshot`, a read-only report also used by the advisor. This keeps responsibilities from overlapping and makes failures easy to trace.
- **LLM for coordination, code for business rules.** Early tests showed that letting the LLM do arithmetic or type item names led to errors, such as "A4 printer paper" not matching the database name *A4 paper*, or wrong totals. So the agents decide *which step to run* and *explain the outcome*, while the tools hold the rules: catalog mapping, stock, lead times, discounts and transactions. Prices, stock and cash are therefore exact and reproducible.
- **Shared order context (a "blackboard").** Agents pass short summaries to each other, but the structured data (line items, plan, quote) is stored in one per-request dictionary that the tools read and write. Agents never re-type numbers, which removes a whole class of hand-off errors.
- **Safety nets.** `finalize_sales_order` and `extract_order_items` can be called twice without selling or restocking twice. If an agent skips a step, `handle_request()` completes it with the same tools, so the database stays consistent. If the Orchestrator's final answer leaves out the confirmed total, the tool-generated customer message is used instead.
- **Fixed sequence.** Every request needs the same three steps, so a sequential delegation pattern (inventory → quote → sale) is simpler and more predictable than free-form routing. The Business Advisor is outside the per-request loop because it analyses the business as a whole.

### 1.3 Key business rules

| Rule | Value | Reason |
|---|---|---|
| Products sold | The 18 items in the `inventory` table | These are the items the company actively stocks. Other catalog items are declined as "not currently stocked". |
| Unit conversion | 1 ream = 500 sheets; 1 box = 500 sheets unless stated | Requests mix reams, boxes and sheets |
| Bulk discounts | 5% ≥ 500, 10% ≥ 1,000, 15% ≥ 5,000 units per line | Rewards volume. In line with the roughly 10% discounts in `quotes.csv` |
| Rounding | Total rounded down to a whole dollar | Mirrors the historical "friendly total" style |
| Restock trigger | Shortfall plus 2 × the item's minimum level; or a top-up when stock would drop below the minimum after a sale | Covers the order and rebuilds a buffer |
| Restock feasibility | Supplier date (`get_supplier_delivery_date`) must be on or before the customer deadline | Prevents promises the company cannot keep |
| Cash reserve | Restocks may not push cash below $5,000 | Protects liquidity |
| Supplier cost | 60% of list price (internal only) | Keeps a margin after discounts. Never shown to customers |
| Customer delivery | Next day for stock on hand; the supplier arrival date for restocked lines | Simple, transparent estimate |

**Simplification:** a restock transaction is dated on the day it is placed, so the stock counts immediately. The supplier arrival date is used only to decide whether the deadline can be met and to quote the delivery date.

---

## 2. Evaluation results (`test_results.csv`)

All 20 requests in `quote_requests_sample.csv` were processed in date order.

| Measure | Result | Rubric requirement |
|---|---|---|
| Requests that changed the cash balance | **17 of 20** | At least 3 ✅ |
| Orders fully fulfilled | **3** (requests 1, 4, 10) | At least 3 fulfilled ✅ |
| Orders partially fulfilled (some items supplied, others declined with reasons) | **14** | – |
| Orders not fulfilled, with reasons | **3** (requests 2, 15, 20) | At least 1 unfulfilled ✅ |
| Total sales charged | **$12,756.00** | – |
| Cash balance: start → end | $45,059.70 → **$49,311.45** | – |
| Total assets (cash + inventory): start → end | $50,000.00 → **$53,648.00** | – |
| Top seller | A4 paper (about 261,000 sheets, $11,110 revenue) | – |

**Examples of system output**

- **Fulfilled (request 1):** 200 glossy, 100 cardstock and 100 colored sheets for $65.00, delivered 2025-04-02. The reply says bulk discounts start at 500 units, so the customer knows why no discount was applied.
- **Partial, largest sale (request 3):** 10,000 sheets plus 500 reams (250,000 sheets) of A4. Both lines got 15% off, for a total of $11,050.00. The Inventory Agent placed a supplier order that arrives 2025-04-11, before the 2025-04-15 deadline. The 5,000 sheets of A3 were declined because A3 is not in the product range.
- **Not fulfilled because of timing (request 15):** 10,000 A4 and 5,000 colored sheets on 2025-04-12 for a 2025-04-15 deadline. A restock of that size takes 7 days and would arrive 2025-04-19, so the system declined these lines and explained why instead of promising a late delivery. Cardboard is not carried.
- **Not fulfilled because the products aren't carried (requests 2 and 20):** balloons, streamers, poster paper, flyers, printed posters and tickets are not products the company stocks.

**Business Advisor Agent output (end of run, as of 2025-04-17).** The advisor called `get_financial_report` and `get_inventory_snapshot` and recommended:
1. *Optimize stock levels*: hold more of top sellers such as A4 paper (about 261,000 sheets sold) to avoid stockouts.
2. *Expand the product range*: add the paper types customers ask for but we don't stock.
3. *Review pricing*: check the pricing of slower items such as cardstock and glossy paper, or bundle them with top sellers.

These match the weaknesses identified in section 2.2. The advisor surfaced them on its own from the data.

### 2.1 Strengths

1. **Transparent replies.** Every reply lists the items, quantities, unit prices, discount percentages, subtotal, total, and the delivery date against the customer's deadline. Every declined item comes with a specific reason. Replies do not reveal supplier costs, margins, cash balances, exact stock counts, internal errors or personal information.
2. **Correct, consistent bookkeeping.** All sales and restocks go through `create_transaction`, and the totals in the replies match the cash changes in `test_results.csv`. The fix that tracks stock already promised to earlier lines in the same order stopped the system from paying for a restock it could not sell. In testing, this was the multi-line A4 case in request 3.
3. **Realistic constraints.** The system respects supplier lead times and the customer's deadline. It declines what it cannot deliver in time and still fills the rest of the order, which keeps revenue without over-promising.
4. **Competitive pricing.** The discount tiers are applied consistently, rounding always favours the customer, and the Quoting Agent checks quote history for comparable jobs.
5. **Resilient orchestration.** The idempotent tools and the fallback in `handle_request()` mean that even if the LLM skips or repeats a step, the database and the reply stay consistent.

### 2.2 Areas for improvement found in the results

- **Too many partial orders (14 of 20).** Most declined lines are products the company doesn't stock: matte, recycled and construction paper, napkins, cups, envelopes and A3 sizes. Customers clearly want these.
- **Restock buffers are too small for fast movers.** A4 paper sells far more than anything else. After request 3, its buffer is only 2 × 135 = 270 sheets, so later A4 orders (requests 13–18) need a 4–7 day restock and some miss the deadline.
- **Rule-based parsing.** The keyword parser handled every line in the 20 sample requests and in all 100 historical requests, but unusual wording could still be missed.

---

## 3. Suggestions for further improvement

1. **Demand-based reorder points.** Replace the fixed "2 × minimum level" buffer with a reorder point per item, calculated as (average daily demand × supplier lead time) + safety stock, using the sales history in the `transactions` table. A4 paper would then keep a buffer in the thousands, and most of the deadline-related declines in requests 13–18 would become sales. The same data could trigger a weekly proactive restock instead of reacting to each order.
2. **Expand the stocked range and offer substitutes.** The declined lines are a ready-made demand report: matte paper, recycled paper, construction paper, napkins, cups, envelopes and A3 paper appear again and again. Adding these to the stocked list, or having the Quoting Agent offer the nearest stocked alternative (for example, glossy paper instead of matte), would turn many partial orders into full ones.
3. **LLM-assisted parsing with validation.** Use the Inventory Agent's LLM to extract line items as structured output (Pydantic), then check each item name against the catalog with the existing keyword rules. This would handle unusual phrasing while keeping the exact-name guarantee.
4. **A customer negotiation agent.** A customer agent, using the job and event context from the sample file, could accept or counter a quote, such as asking for a later delivery date or a different quantity. The team would then re-quote. This is one of the rubric's stand-out ideas.

---

## 4. How to run

```bash
pip install -r requirements.txt
pip install smolagents
# .env in the project folder:
# UDACITY_OPENAI_API_KEY=voc-...
python project_starter.py
```

The script initializes the database, processes all 20 sample requests, prints the final financial report and the Business Advisor's recommendations, and writes `test_results.csv`. That file has the starter's columns plus `order_status` and `amount_charged`.
