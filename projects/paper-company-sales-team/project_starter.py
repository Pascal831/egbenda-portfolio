import pandas as pd
import numpy as np
import os
import time
import dotenv
import ast
from sqlalchemy.sql import text
from datetime import datetime, timedelta
from typing import Dict, List, Union
from sqlalchemy import create_engine, Engine

# Create an SQLite database
db_engine = create_engine("sqlite:///munder_difflin.db")

# List containing the different kinds of papers 
paper_supplies = [
    # Paper Types (priced per sheet unless specified)
    {"item_name": "A4 paper",                         "category": "paper",        "unit_price": 0.05},
    {"item_name": "Letter-sized paper",              "category": "paper",        "unit_price": 0.06},
    {"item_name": "Cardstock",                        "category": "paper",        "unit_price": 0.15},
    {"item_name": "Colored paper",                    "category": "paper",        "unit_price": 0.10},
    {"item_name": "Glossy paper",                     "category": "paper",        "unit_price": 0.20},
    {"item_name": "Matte paper",                      "category": "paper",        "unit_price": 0.18},
    {"item_name": "Recycled paper",                   "category": "paper",        "unit_price": 0.08},
    {"item_name": "Eco-friendly paper",               "category": "paper",        "unit_price": 0.12},
    {"item_name": "Poster paper",                     "category": "paper",        "unit_price": 0.25},
    {"item_name": "Banner paper",                     "category": "paper",        "unit_price": 0.30},
    {"item_name": "Kraft paper",                      "category": "paper",        "unit_price": 0.10},
    {"item_name": "Construction paper",               "category": "paper",        "unit_price": 0.07},
    {"item_name": "Wrapping paper",                   "category": "paper",        "unit_price": 0.15},
    {"item_name": "Glitter paper",                    "category": "paper",        "unit_price": 0.22},
    {"item_name": "Decorative paper",                 "category": "paper",        "unit_price": 0.18},
    {"item_name": "Letterhead paper",                 "category": "paper",        "unit_price": 0.12},
    {"item_name": "Legal-size paper",                 "category": "paper",        "unit_price": 0.08},
    {"item_name": "Crepe paper",                      "category": "paper",        "unit_price": 0.05},
    {"item_name": "Photo paper",                      "category": "paper",        "unit_price": 0.25},
    {"item_name": "Uncoated paper",                   "category": "paper",        "unit_price": 0.06},
    {"item_name": "Butcher paper",                    "category": "paper",        "unit_price": 0.10},
    {"item_name": "Heavyweight paper",                "category": "paper",        "unit_price": 0.20},
    {"item_name": "Standard copy paper",              "category": "paper",        "unit_price": 0.04},
    {"item_name": "Bright-colored paper",             "category": "paper",        "unit_price": 0.12},
    {"item_name": "Patterned paper",                  "category": "paper",        "unit_price": 0.15},

    # Product Types (priced per unit)
    {"item_name": "Paper plates",                     "category": "product",      "unit_price": 0.10},  # per plate
    {"item_name": "Paper cups",                       "category": "product",      "unit_price": 0.08},  # per cup
    {"item_name": "Paper napkins",                    "category": "product",      "unit_price": 0.02},  # per napkin
    {"item_name": "Disposable cups",                  "category": "product",      "unit_price": 0.10},  # per cup
    {"item_name": "Table covers",                     "category": "product",      "unit_price": 1.50},  # per cover
    {"item_name": "Envelopes",                        "category": "product",      "unit_price": 0.05},  # per envelope
    {"item_name": "Sticky notes",                     "category": "product",      "unit_price": 0.03},  # per sheet
    {"item_name": "Notepads",                         "category": "product",      "unit_price": 2.00},  # per pad
    {"item_name": "Invitation cards",                 "category": "product",      "unit_price": 0.50},  # per card
    {"item_name": "Flyers",                           "category": "product",      "unit_price": 0.15},  # per flyer
    {"item_name": "Party streamers",                  "category": "product",      "unit_price": 0.05},  # per roll
    {"item_name": "Decorative adhesive tape (washi tape)", "category": "product", "unit_price": 0.20},  # per roll
    {"item_name": "Paper party bags",                 "category": "product",      "unit_price": 0.25},  # per bag
    {"item_name": "Name tags with lanyards",          "category": "product",      "unit_price": 0.75},  # per tag
    {"item_name": "Presentation folders",             "category": "product",      "unit_price": 0.50},  # per folder

    # Large-format items (priced per unit)
    {"item_name": "Large poster paper (24x36 inches)", "category": "large_format", "unit_price": 1.00},
    {"item_name": "Rolls of banner paper (36-inch width)", "category": "large_format", "unit_price": 2.50},

    # Specialty papers
    {"item_name": "100 lb cover stock",               "category": "specialty",    "unit_price": 0.50},
    {"item_name": "80 lb text paper",                 "category": "specialty",    "unit_price": 0.40},
    {"item_name": "250 gsm cardstock",                "category": "specialty",    "unit_price": 0.30},
    {"item_name": "220 gsm poster paper",             "category": "specialty",    "unit_price": 0.35},
]

# Given below are some utility functions you can use to implement your multi-agent system

def generate_sample_inventory(paper_supplies: list, coverage: float = 0.4, seed: int = 137) -> pd.DataFrame:
    """
    Generate inventory for exactly a specified percentage of items from the full paper supply list.

    This function randomly selects exactly `coverage` × N items from the `paper_supplies` list,
    and assigns each selected item:
    - a random stock quantity between 200 and 800,
    - a minimum stock level between 50 and 150.

    The random seed ensures reproducibility of selection and stock levels.

    Args:
        paper_supplies (list): A list of dictionaries, each representing a paper item with
                               keys 'item_name', 'category', and 'unit_price'.
        coverage (float, optional): Fraction of items to include in the inventory (default is 0.4, or 40%).
        seed (int, optional): Random seed for reproducibility (default is 137).

    Returns:
        pd.DataFrame: A DataFrame with the selected items and assigned inventory values, including:
                      - item_name
                      - category
                      - unit_price
                      - current_stock
                      - min_stock_level
    """
    # Ensure reproducible random output
    np.random.seed(seed)

    # Calculate number of items to include based on coverage
    num_items = int(len(paper_supplies) * coverage)

    # Randomly select item indices without replacement
    selected_indices = np.random.choice(
        range(len(paper_supplies)),
        size=num_items,
        replace=False
    )

    # Extract selected items from paper_supplies list
    selected_items = [paper_supplies[i] for i in selected_indices]

    # Construct inventory records
    inventory = []
    for item in selected_items:
        inventory.append({
            "item_name": item["item_name"],
            "category": item["category"],
            "unit_price": item["unit_price"],
            "current_stock": np.random.randint(200, 800),  # Realistic stock range
            "min_stock_level": np.random.randint(50, 150)  # Reasonable threshold for reordering
        })

    # Return inventory as a pandas DataFrame
    return pd.DataFrame(inventory)

def init_database(db_engine: Engine, seed: int = 137) -> Engine:    
    """
    Set up the Munder Difflin database with all required tables and initial records.

    This function performs the following tasks:
    - Creates the 'transactions' table for logging stock orders and sales
    - Loads customer inquiries from 'quote_requests.csv' into a 'quote_requests' table
    - Loads previous quotes from 'quotes.csv' into a 'quotes' table, extracting useful metadata
    - Generates a random subset of paper inventory using `generate_sample_inventory`
    - Inserts initial financial records including available cash and starting stock levels

    Args:
        db_engine (Engine): A SQLAlchemy engine connected to the SQLite database.
        seed (int, optional): A random seed used to control reproducibility of inventory stock levels.
                              Default is 137.

    Returns:
        Engine: The same SQLAlchemy engine, after initializing all necessary tables and records.

    Raises:
        Exception: If an error occurs during setup, the exception is printed and raised.
    """
    try:
        # ----------------------------
        # 1. Create an empty 'transactions' table schema
        # ----------------------------
        transactions_schema = pd.DataFrame({
            "id": [],
            "item_name": [],
            "transaction_type": [],  # 'stock_orders' or 'sales'
            "units": [],             # Quantity involved
            "price": [],             # Total price for the transaction
            "transaction_date": [],  # ISO-formatted date
        })
        transactions_schema.to_sql("transactions", db_engine, if_exists="replace", index=False)

        # Set a consistent starting date
        initial_date = datetime(2025, 1, 1).isoformat()

        # ----------------------------
        # 2. Load and initialize 'quote_requests' table
        # ----------------------------
        quote_requests_df = pd.read_csv("quote_requests.csv")
        quote_requests_df["id"] = range(1, len(quote_requests_df) + 1)
        quote_requests_df.to_sql("quote_requests", db_engine, if_exists="replace", index=False)

        # ----------------------------
        # 3. Load and transform 'quotes' table
        # ----------------------------
        quotes_df = pd.read_csv("quotes.csv")
        quotes_df["request_id"] = range(1, len(quotes_df) + 1)
        quotes_df["order_date"] = initial_date

        # Unpack metadata fields (job_type, order_size, event_type) if present
        if "request_metadata" in quotes_df.columns:
            quotes_df["request_metadata"] = quotes_df["request_metadata"].apply(
                lambda x: ast.literal_eval(x) if isinstance(x, str) else x
            )
            quotes_df["job_type"] = quotes_df["request_metadata"].apply(lambda x: x.get("job_type", ""))
            quotes_df["order_size"] = quotes_df["request_metadata"].apply(lambda x: x.get("order_size", ""))
            quotes_df["event_type"] = quotes_df["request_metadata"].apply(lambda x: x.get("event_type", ""))

        # Retain only relevant columns
        quotes_df = quotes_df[[
            "request_id",
            "total_amount",
            "quote_explanation",
            "order_date",
            "job_type",
            "order_size",
            "event_type"
        ]]
        quotes_df.to_sql("quotes", db_engine, if_exists="replace", index=False)

        # ----------------------------
        # 4. Generate inventory and seed stock
        # ----------------------------
        inventory_df = generate_sample_inventory(paper_supplies, seed=seed)

        # Seed initial transactions
        initial_transactions = []

        # Add a starting cash balance via a dummy sales transaction
        initial_transactions.append({
            "item_name": None,
            "transaction_type": "sales",
            "units": None,
            "price": 50000.0,
            "transaction_date": initial_date,
        })

        # Add one stock order transaction per inventory item
        for _, item in inventory_df.iterrows():
            initial_transactions.append({
                "item_name": item["item_name"],
                "transaction_type": "stock_orders",
                "units": item["current_stock"],
                "price": item["current_stock"] * item["unit_price"],
                "transaction_date": initial_date,
            })

        # Commit transactions to database
        pd.DataFrame(initial_transactions).to_sql("transactions", db_engine, if_exists="append", index=False)

        # Save the inventory reference table
        inventory_df.to_sql("inventory", db_engine, if_exists="replace", index=False)

        return db_engine

    except Exception as e:
        print(f"Error initializing database: {e}")
        raise

def create_transaction(
    item_name: str,
    transaction_type: str,
    quantity: int,
    price: float,
    date: Union[str, datetime],
) -> int:
    """
    This function records a transaction of type 'stock_orders' or 'sales' with a specified
    item name, quantity, total price, and transaction date into the 'transactions' table of the database.

    Args:
        item_name (str): The name of the item involved in the transaction.
        transaction_type (str): Either 'stock_orders' or 'sales'.
        quantity (int): Number of units involved in the transaction.
        price (float): Total price of the transaction.
        date (str or datetime): Date of the transaction in ISO 8601 format.

    Returns:
        int: The ID of the newly inserted transaction.

    Raises:
        ValueError: If `transaction_type` is not 'stock_orders' or 'sales'.
        Exception: For other database or execution errors.
    """
    try:
        # Convert datetime to ISO string if necessary
        date_str = date.isoformat() if isinstance(date, datetime) else date

        # Validate transaction type
        if transaction_type not in {"stock_orders", "sales"}:
            raise ValueError("Transaction type must be 'stock_orders' or 'sales'")

        # Prepare transaction record as a single-row DataFrame
        transaction = pd.DataFrame([{
            "item_name": item_name,
            "transaction_type": transaction_type,
            "units": quantity,
            "price": price,
            "transaction_date": date_str,
        }])

        # Insert the record into the database
        transaction.to_sql("transactions", db_engine, if_exists="append", index=False)

        # Fetch and return the ID of the inserted row
        result = pd.read_sql("SELECT last_insert_rowid() as id", db_engine)
        return int(result.iloc[0]["id"])

    except Exception as e:
        print(f"Error creating transaction: {e}")
        raise

def get_all_inventory(as_of_date: str) -> Dict[str, int]:
    """
    Retrieve a snapshot of available inventory as of a specific date.

    This function calculates the net quantity of each item by summing 
    all stock orders and subtracting all sales up to and including the given date.

    Only items with positive stock are included in the result.

    Args:
        as_of_date (str): ISO-formatted date string (YYYY-MM-DD) representing the inventory cutoff.

    Returns:
        Dict[str, int]: A dictionary mapping item names to their current stock levels.
    """
    # SQL query to compute stock levels per item as of the given date
    query = """
        SELECT
            item_name,
            SUM(CASE
                WHEN transaction_type = 'stock_orders' THEN units
                WHEN transaction_type = 'sales' THEN -units
                ELSE 0
            END) as stock
        FROM transactions
        WHERE item_name IS NOT NULL
        AND transaction_date <= :as_of_date
        GROUP BY item_name
        HAVING stock > 0
    """

    # Execute the query with the date parameter
    result = pd.read_sql(query, db_engine, params={"as_of_date": as_of_date})

    # Convert the result into a dictionary {item_name: stock}
    return dict(zip(result["item_name"], result["stock"]))

def get_stock_level(item_name: str, as_of_date: Union[str, datetime]) -> pd.DataFrame:
    """
    Retrieve the stock level of a specific item as of a given date.

    This function calculates the net stock by summing all 'stock_orders' and 
    subtracting all 'sales' transactions for the specified item up to the given date.

    Args:
        item_name (str): The name of the item to look up.
        as_of_date (str or datetime): The cutoff date (inclusive) for calculating stock.

    Returns:
        pd.DataFrame: A single-row DataFrame with columns 'item_name' and 'current_stock'.
    """
    # Convert date to ISO string format if it's a datetime object
    if isinstance(as_of_date, datetime):
        as_of_date = as_of_date.isoformat()

    # SQL query to compute net stock level for the item
    stock_query = """
        SELECT
            item_name,
            COALESCE(SUM(CASE
                WHEN transaction_type = 'stock_orders' THEN units
                WHEN transaction_type = 'sales' THEN -units
                ELSE 0
            END), 0) AS current_stock
        FROM transactions
        WHERE item_name = :item_name
        AND transaction_date <= :as_of_date
    """

    # Execute query and return result as a DataFrame
    return pd.read_sql(
        stock_query,
        db_engine,
        params={"item_name": item_name, "as_of_date": as_of_date},
    )

def get_supplier_delivery_date(input_date_str: str, quantity: int) -> str:
    """
    Estimate the supplier delivery date based on the requested order quantity and a starting date.

    Delivery lead time increases with order size:
        - ≤10 units: same day
        - 11–100 units: 1 day
        - 101–1000 units: 4 days
        - >1000 units: 7 days

    Args:
        input_date_str (str): The starting date in ISO format (YYYY-MM-DD).
        quantity (int): The number of units in the order.

    Returns:
        str: Estimated delivery date in ISO format (YYYY-MM-DD).
    """
    # Debug log (comment out in production if needed)
    print(f"FUNC (get_supplier_delivery_date): Calculating for qty {quantity} from date string '{input_date_str}'")

    # Attempt to parse the input date
    try:
        input_date_dt = datetime.fromisoformat(input_date_str.split("T")[0])
    except (ValueError, TypeError):
        # Fallback to current date on format error
        print(f"WARN (get_supplier_delivery_date): Invalid date format '{input_date_str}', using today as base.")
        input_date_dt = datetime.now()

    # Determine delivery delay based on quantity
    if quantity <= 10:
        days = 0
    elif quantity <= 100:
        days = 1
    elif quantity <= 1000:
        days = 4
    else:
        days = 7

    # Add delivery days to the starting date
    delivery_date_dt = input_date_dt + timedelta(days=days)

    # Return formatted delivery date
    return delivery_date_dt.strftime("%Y-%m-%d")

def get_cash_balance(as_of_date: Union[str, datetime]) -> float:
    """
    Calculate the current cash balance as of a specified date.

    The balance is computed by subtracting total stock purchase costs ('stock_orders')
    from total revenue ('sales') recorded in the transactions table up to the given date.

    Args:
        as_of_date (str or datetime): The cutoff date (inclusive) in ISO format or as a datetime object.

    Returns:
        float: Net cash balance as of the given date. Returns 0.0 if no transactions exist or an error occurs.
    """
    try:
        # Convert date to ISO format if it's a datetime object
        if isinstance(as_of_date, datetime):
            as_of_date = as_of_date.isoformat()

        # Query all transactions on or before the specified date
        transactions = pd.read_sql(
            "SELECT * FROM transactions WHERE transaction_date <= :as_of_date",
            db_engine,
            params={"as_of_date": as_of_date},
        )

        # Compute the difference between sales and stock purchases
        if not transactions.empty:
            total_sales = transactions.loc[transactions["transaction_type"] == "sales", "price"].sum()
            total_purchases = transactions.loc[transactions["transaction_type"] == "stock_orders", "price"].sum()
            return float(total_sales - total_purchases)

        return 0.0

    except Exception as e:
        print(f"Error getting cash balance: {e}")
        return 0.0


def generate_financial_report(as_of_date: Union[str, datetime]) -> Dict:
    """
    Generate a complete financial report for the company as of a specific date.

    This includes:
    - Cash balance
    - Inventory valuation
    - Combined asset total
    - Itemized inventory breakdown
    - Top 5 best-selling products

    Args:
        as_of_date (str or datetime): The date (inclusive) for which to generate the report.

    Returns:
        Dict: A dictionary containing the financial report fields:
            - 'as_of_date': The date of the report
            - 'cash_balance': Total cash available
            - 'inventory_value': Total value of inventory
            - 'total_assets': Combined cash and inventory value
            - 'inventory_summary': List of items with stock and valuation details
            - 'top_selling_products': List of top 5 products by revenue
    """
    # Normalize date input
    if isinstance(as_of_date, datetime):
        as_of_date = as_of_date.isoformat()

    # Get current cash balance
    cash = get_cash_balance(as_of_date)

    # Get current inventory snapshot
    inventory_df = pd.read_sql("SELECT * FROM inventory", db_engine)
    inventory_value = 0.0
    inventory_summary = []

    # Compute total inventory value and summary by item
    for _, item in inventory_df.iterrows():
        stock_info = get_stock_level(item["item_name"], as_of_date)
        stock = stock_info["current_stock"].iloc[0]
        item_value = stock * item["unit_price"]
        inventory_value += item_value

        inventory_summary.append({
            "item_name": item["item_name"],
            "stock": stock,
            "unit_price": item["unit_price"],
            "value": item_value,
        })

    # Identify top-selling products by revenue
    top_sales_query = """
        SELECT item_name, SUM(units) as total_units, SUM(price) as total_revenue
        FROM transactions
        WHERE transaction_type = 'sales' AND transaction_date <= :date
        GROUP BY item_name
        ORDER BY total_revenue DESC
        LIMIT 5
    """
    top_sales = pd.read_sql(top_sales_query, db_engine, params={"date": as_of_date})
    top_selling_products = top_sales.to_dict(orient="records")

    return {
        "as_of_date": as_of_date,
        "cash_balance": cash,
        "inventory_value": inventory_value,
        "total_assets": cash + inventory_value,
        "inventory_summary": inventory_summary,
        "top_selling_products": top_selling_products,
    }


def search_quote_history(search_terms: List[str], limit: int = 5) -> List[Dict]:
    """
    Retrieve a list of historical quotes that match any of the provided search terms.

    The function searches both the original customer request (from `quote_requests`) and
    the explanation for the quote (from `quotes`) for each keyword. Results are sorted by
    most recent order date and limited by the `limit` parameter.

    Args:
        search_terms (List[str]): List of terms to match against customer requests and explanations.
        limit (int, optional): Maximum number of quote records to return. Default is 5.

    Returns:
        List[Dict]: A list of matching quotes, each represented as a dictionary with fields:
            - original_request
            - total_amount
            - quote_explanation
            - job_type
            - order_size
            - event_type
            - order_date
    """
    conditions = []
    params = {}

    # Build SQL WHERE clause using LIKE filters for each search term
    for i, term in enumerate(search_terms):
        param_name = f"term_{i}"
        conditions.append(
            f"(LOWER(qr.response) LIKE :{param_name} OR "
            f"LOWER(q.quote_explanation) LIKE :{param_name})"
        )
        params[param_name] = f"%{term.lower()}%"

    # Combine conditions; fallback to always-true if no terms provided
    where_clause = " AND ".join(conditions) if conditions else "1=1"

    # Final SQL query to join quotes with quote_requests
    query = f"""
        SELECT
            qr.response AS original_request,
            q.total_amount,
            q.quote_explanation,
            q.job_type,
            q.order_size,
            q.event_type,
            q.order_date
        FROM quotes q
        JOIN quote_requests qr ON q.request_id = qr.id
        WHERE {where_clause}
        ORDER BY q.order_date DESC
        LIMIT {limit}
    """

    # Execute parameterized query
    with db_engine.connect() as conn:
        result = conn.execute(text(query), params)
        return [dict(row._mapping) for row in result]

########################
########################
########################
# YOUR MULTI AGENT STARTS HERE
########################
########################
########################
#
# Architecture (5 agents, smolagents ToolCallingAgent):
#
#   OrchestratorAgent ──► InventoryAgent  : parse request, check stock, plan & place restock orders
#                     ──► QuotingAgent    : look up quote history, price the order with bulk discounts
#                     ──► SalesAgent      : cash health check, record sales, write the customer reply
#                     ──► BusinessAdvisorAgent (end of run): financial report + recommendations
#
# Every helper function from the starter code is used by at least one tool:
#   create_transaction ........ place_restock_orders (Inventory), finalize_sales_order (Sales)
#   get_all_inventory ......... get_inventory_snapshot (Inventory, Business Advisor)
#   get_stock_level ........... check_item_stock, plan_order_fulfillment (Inventory), finalize_sales_order (Sales)
#   get_supplier_delivery_date  check_supplier_delivery, plan_order_fulfillment (Inventory)
#   get_cash_balance .......... plan_order_fulfillment (Inventory), check_cash_balance (Sales)
#   generate_financial_report . get_financial_report (Business Advisor)
#   search_quote_history ...... find_similar_past_quotes (Quoting)
#
# Design choice: the agents decide WHICH step to run and explain the outcome, while
# the tools hold the business rules (pricing, stock, cash). This keeps numbers exact
# and the database consistent, no matter how the LLM phrases its messages.

import re
from typing import Optional
import json
from smolagents import ToolCallingAgent, OpenAIServerModel, tool

# ---------------------------------------------------------------------------
# Set up and load your env parameters and instantiate your model.
# ---------------------------------------------------------------------------
dotenv.load_dotenv()
dotenv.load_dotenv(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env"))

model = OpenAIServerModel(
    model_id="gpt-4o-mini",
    api_base="https://openai.vocareum.com/v1",
    api_key=os.getenv("UDACITY_OPENAI_API_KEY"),
)

# ---------------------------------------------------------------------------
# Business policy constants
# ---------------------------------------------------------------------------
REAM_SIZE = 500                 # sheets per ream
DEFAULT_BOX_SIZE = 500          # sheets per box when the customer does not say
SUPPLIER_COST_RATIO = 0.60      # we buy from suppliers at 60% of our list price (internal only)
MIN_CASH_RESERVE = 5000.00      # never let a restock order push cash below this
REPLENISH_MULTIPLIER = 2        # after a sale, top stock back up to 2x the minimum level
IN_STOCK_DISPATCH_DAYS = 1      # items already in stock ship the next day

# Bulk discount tiers applied per line item: (minimum units, discount rate)
BULK_DISCOUNT_TIERS = [(5000, 0.15), (1000, 0.10), (500, 0.05)]

# Catalog lookup built from the starter's paper_supplies list
CATALOG = {item["item_name"]: item for item in paper_supplies}

# Keyword rules that map a customer's wording to an exact catalog item name.
# Order matters: more specific rules come first. None = not something we sell.
ITEM_KEYWORD_RULES = [
    (r"napkin", "Paper napkins"),
    (r"\bcups?\b", "Paper cups"),
    (r"plates?", "Paper plates"),
    (r"table cover", "Table covers"),
    (r"envelope", "Envelopes"),
    (r"streamer", "Party streamers"),
    (r"balloon", None),
    (r"washi|decorative adhesive tape", "Decorative adhesive tape (washi tape)"),
    (r"masking tape|packaging tape|adhesive tape", None),
    (r"sticky note", "Sticky notes"),
    (r"notepad", "Notepads"),
    (r"invitation card", "Invitation cards"),
    (r"flyer", "Flyers"),
    (r"^(?!.*(card|paper)).*ticket", None),
    (r"folder", "Presentation folders"),
    (r"name tag", "Name tags with lanyards"),
    (r"party bag", "Paper party bags"),
    (r"cardboard|display board", None),
    (r"poster board|24\s*\"?\s*x\s*36|large poster|large-format poster", "Large poster paper (24x36 inches)"),
    (r"banner.*(roll|36)|(roll|36).*banner", "Rolls of banner paper (36-inch width)"),
    (r"banner", "Banner paper"),
    (r"poster paper|poster sheet", "Poster paper"),
    (r"^(?!.*(card|paper)).*\bposters?\b", None),
    (r"cover stock|100\s*lb", "100 lb cover stock"),
    (r"80\s*lb text|text paper", "80 lb text paper"),
    (r"250\s*gsm.*card|card.*250\s*gsm", "250 gsm cardstock"),
    (r"220\s*gsm.*poster", "220 gsm poster paper"),
    (r"card\s?stock", "Cardstock"),
    (r"photo paper", "Photo paper"),
    (r"gloss", "Glossy paper"),
    (r"matte", "Matte paper"),
    (r"construction", "Construction paper"),
    (r"crepe", "Crepe paper"),
    (r"glitter", "Glitter paper"),
    (r"kraft", "Kraft paper"),
    (r"butcher", "Butcher paper"),
    (r"wrapping", "Wrapping paper"),
    (r"pattern", "Patterned paper"),
    (r"decorative paper|specialty paper", "Decorative paper"),
    (r"letterhead", "Letterhead paper"),
    (r"legal", "Legal-size paper"),
    (r"bright", "Bright-colored paper"),
    (r"colou?r", "Colored paper"),
    (r"eco-friendly|environmentally friendly", "Eco-friendly paper"),
    (r"recycled", "Recycled paper"),
    (r"uncoated", "Uncoated paper"),
    (r"heavyweight paper|heavy-weight paper", "Heavyweight paper"),
    (r"copy paper|copier paper", "Standard copy paper"),
    (r"letter[- ]size|8\.5\s*\"?\s*x\s*11", "Letter-sized paper"),
    (r"\bA3\b|\bA5\b|11\s*x\s*17", None),                 # sizes we do not stock
    (r"\bA4\b|printer|printing|white paper|plain paper|multi-purpose|paper", "A4 paper"),
]

LINE_ITEM_PATTERN = re.compile(
    r"(?<![\w.])(\d{1,3}(?:,\d{3})+|\d+)\s+"
    r"(reams?|sheets?|rolls?|packets?|packs?|boxes|box|sets?|pieces?)?\s*(?:of\s+)?"
    r"(.+?)"
    r"(?=(?:,|;|\n|\.\s|\.$|\band\s+\d|\balong with\b|\badditionally\b|\bfor (?:our|the|an|a)\b|\bin time\b|$))",
    re.IGNORECASE | re.DOTALL,
)
DEADLINE_PATTERN = re.compile(
    r"(January|February|March|April|May|June|July|August|September|October|November|December)"
    r"\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})",
    re.IGNORECASE,
)


# ---------------------------------------------------------------------------
# Shared per-request state (a simple blackboard the agents' tools read/write)
# ---------------------------------------------------------------------------
order_context: Dict = {}


def reset_order_context(request_text: str, request_date: str) -> None:
    """Start a fresh context for a new customer request."""
    order_context.clear()
    order_context.update({
        "request_text": request_text,
        "request_date": request_date,
        "deadline": None,
        "lines": [],          # parsed + planned line items
        "quote": None,        # priced quote
        "result": None,       # final outcome
    })


# ---------------------------------------------------------------------------
# Plain helper functions (business rules, no LLM)
# ---------------------------------------------------------------------------
def map_description_to_catalog_item(description: str) -> Optional[str]:
    """Map a free-text item description to an exact catalog item name (or None)."""
    text_lower = description.lower()
    for pattern, item_name in ITEM_KEYWORD_RULES:
        if re.search(pattern, text_lower, re.IGNORECASE):
            return item_name
    return None


def parse_request_lines(request_text: str) -> List[Dict]:
    """Extract (quantity, unit, description) line items from a customer request."""
    # Join adjective lists such as "high-quality, recycled cardstock" so they stay one item
    cleaned = re.sub(r",\s+(?=[a-z][\w-]*\s+(?:card|paper))", " ", request_text)
    # Ignore the delivery date so "April 15, 2025" is not read as a quantity
    cleaned = DEADLINE_PATTERN.sub(" ", cleaned)

    lines = []
    for match in LINE_ITEM_PATTERN.finditer(cleaned):
        quantity = int(match.group(1).replace(",", ""))
        unit = (match.group(2) or "").lower()
        description = match.group(3).strip(" -:\t")
        # "- A4 printer paper: 10 boxes (500 sheets per box)" -> the item name comes before the number
        if description.startswith("("):
            line_start = cleaned.rfind("\n", 0, match.start()) + 1
            description = cleaned[line_start:match.start()].strip(" -:\t") or description
        # Skip numbers that are dimensions or weights, not quantities
        if re.match(r'^(inch|inches|"|x\b|gsm|lb\b|oz\b|ply|-ply|feet|ft\b|%|sheets per)', description, re.I):
            continue
        if not description or quantity == 0 or len(re.sub(r"[^A-Za-z]", "", description)) < 3:
            continue
        # Skip numbers inside brackets, e.g. "(500 sheets per box)" or "(24 inches by 100 feet)"
        if cleaned[:match.start()].rstrip().endswith("("):
            continue

        units = quantity
        unit_note = ""
        if unit.startswith("ream"):
            units = quantity * REAM_SIZE
            unit_note = f"{quantity} reams = {units:,} sheets"
        elif unit.startswith("box"):
            per_box = re.search(r"(\d+)\s*sheets per box", request_text)
            box_size = int(per_box.group(1)) if per_box else DEFAULT_BOX_SIZE
            units = quantity * box_size
            unit_note = f"{quantity} boxes = {units:,} sheets"

        lines.append({
            "requested_text": f"{match.group(1)} {unit + ' ' if unit else ''}{description}".strip(),
            "description": description,
            "units": units,
            "unit_note": unit_note,
            "item_name": map_description_to_catalog_item(description),
        })
    return lines


def parse_deadline(request_text: str) -> Optional[str]:
    """Return the requested delivery date (YYYY-MM-DD) found in the request, if any."""
    match = DEADLINE_PATTERN.search(request_text)
    if not match:
        return None
    try:
        return datetime.strptime(f"{match.group(1)} {match.group(2)} {match.group(3)}", "%B %d %Y").strftime("%Y-%m-%d")
    except ValueError:
        return None


def get_stocked_items() -> Dict[str, Dict]:
    """Items the company actively stocks (the 'inventory' reference table)."""
    inventory_df = pd.read_sql("SELECT * FROM inventory", db_engine)
    return {row["item_name"]: row for row in inventory_df.to_dict(orient="records")}


def current_stock(item_name: str, as_of_date: str) -> int:
    """Net units on hand for one item, via the starter's get_stock_level helper."""
    stock_df = get_stock_level(item_name, as_of_date)
    return int(stock_df["current_stock"].iloc[0]) if not stock_df.empty else 0


def bulk_discount_rate(units: int) -> float:
    """Discount rate for a line item based on its quantity."""
    for minimum_units, rate in BULK_DISCOUNT_TIERS:
        if units >= minimum_units:
            return rate
    return 0.0


def add_days(date_str: str, days: int) -> str:
    return (datetime.fromisoformat(date_str) + timedelta(days=days)).strftime("%Y-%m-%d")


# ===========================================================================
# Tools for inventory agent
# ===========================================================================
@tool
def extract_order_items() -> str:
    """
    Parse the current customer request into line items mapped to exact catalog item
    names, and read the requested delivery deadline. Call this first for every request.

    Returns:
        JSON summary of the parsed line items and the delivery deadline.
    """
    # Parse only once per request so a repeated call cannot reset planned restocks
    if not order_context.get("lines"):
        order_context["lines"] = parse_request_lines(order_context.get("request_text", ""))
    lines = order_context["lines"]
    order_context["deadline"] = parse_deadline(order_context.get("request_text", ""))
    return json.dumps({
        "request_date": order_context.get("request_date"),
        "delivery_deadline": order_context["deadline"],
        "line_items": [
            {"requested": l["requested_text"], "units": l["units"], "catalog_item": l["item_name"] or "NOT IN CATALOG"}
            for l in lines
        ],
    }, indent=2)


@tool
def check_item_stock(item_name: str, as_of_date: str) -> str:
    """
    Check how many units of one catalog item are in stock on a given date.

    Args:
        item_name: Exact catalog item name, e.g. "A4 paper".
        as_of_date: Date in YYYY-MM-DD format.

    Returns:
        JSON with the item name and units in stock.
    """
    return json.dumps({"item_name": item_name, "as_of_date": as_of_date,
                       "units_in_stock": current_stock(item_name, as_of_date)})


@tool
def get_inventory_snapshot(as_of_date: str) -> str:
    """
    List every item with positive stock on a given date.

    Args:
        as_of_date: Date in YYYY-MM-DD format.

    Returns:
        JSON mapping item names to units in stock.
    """
    snapshot = get_all_inventory(as_of_date)
    return json.dumps({name: int(units) for name, units in snapshot.items()}, indent=2)


@tool
def check_supplier_delivery(as_of_date: str, quantity: int) -> str:
    """
    Estimate when a supplier restock order of a given size would arrive.

    Args:
        as_of_date: Date the restock order is placed (YYYY-MM-DD).
        quantity: Number of units to order.

    Returns:
        JSON with the estimated supplier delivery date.
    """
    return json.dumps({"order_date": as_of_date, "quantity": quantity,
                       "estimated_delivery": get_supplier_delivery_date(as_of_date, int(quantity))})


@tool
def plan_order_fulfillment() -> str:
    """
    Decide, for every parsed line item, whether it can be supplied from stock, needs a
    supplier restock that still arrives before the customer's deadline, or must be
    declined (item not carried, restock too slow, or cash reserve too low). Also plans
    replenishment for items that would fall below their minimum stock level.
    Call after extract_order_items.

    Returns:
        JSON with the status and reason for each line item.
    """
    request_date = order_context["request_date"]
    deadline = order_context.get("deadline")
    stocked_items = get_stocked_items()
    available_cash = get_cash_balance(request_date)
    committed_units: Dict[str, int] = {}   # units already promised to earlier lines of this order
    planned_restock: Dict[str, int] = {}   # units already being reordered for earlier lines

    for line in order_context["lines"]:
        item_name = line["item_name"]
        line.update({"status": None, "reason": "", "restock_units": 0, "delivery_date": None})

        if item_name is None:
            line["status"] = "declined"
            line["reason"] = f"'{line['description']}' is not part of our product range."
            continue
        if item_name not in stocked_items:
            line["status"] = "declined"
            line["reason"] = f"We don't currently stock {item_name.lower()}."
            continue

        # Stock still free for this line = on hand + restocks already planned - units promised earlier
        on_hand = (current_stock(item_name, request_date) + planned_restock.get(item_name, 0)
                   - committed_units.get(item_name, 0))
        min_level = int(stocked_items[item_name]["min_stock_level"])
        unit_cost = float(stocked_items[item_name]["unit_price"]) * SUPPLIER_COST_RATIO
        shortfall = max(0, line["units"] - on_hand)
        remaining_after_sale = on_hand - line["units"]

        if shortfall == 0:
            # Fully in stock; top up afterwards if we would drop below the minimum level
            line["status"] = "in_stock"
            line["delivery_date"] = add_days(request_date, IN_STOCK_DISPATCH_DAYS)
            if remaining_after_sale < min_level:
                line["restock_units"] = REPLENISH_MULTIPLIER * min_level - remaining_after_sale
                line["restock_reason"] = "replenish below minimum level"
        else:
            # Need a supplier restock: shortfall plus enough to get back to the minimum level
            restock_units = shortfall + REPLENISH_MULTIPLIER * min_level
            arrival = get_supplier_delivery_date(request_date, restock_units)
            restock_cost = restock_units * unit_cost
            if deadline and arrival > deadline:
                line["status"] = "declined"
                line["reason"] = (f"We do not have enough {item_name} in stock and a supplier restock "
                                  f"would only arrive on {arrival}, after your {deadline} deadline.")
                continue
            if available_cash - restock_cost < MIN_CASH_RESERVE:
                line["status"] = "declined"
                line["reason"] = f"We are unable to source this quantity of {item_name} right now."
                continue
            line["status"] = "restock_needed"
            line["restock_units"] = restock_units
            line["restock_reason"] = "cover customer order"
            line["delivery_date"] = max(arrival, add_days(request_date, IN_STOCK_DISPATCH_DAYS))

        available_cash -= line["restock_units"] * unit_cost
        committed_units[item_name] = committed_units.get(item_name, 0) + line["units"]
        planned_restock[item_name] = planned_restock.get(item_name, 0) + line["restock_units"]

    return json.dumps([
        {"item": l["item_name"] or l["description"], "units": l["units"], "status": l["status"],
         "planned_restock_units": l["restock_units"], "delivery_date": l["delivery_date"], "reason": l["reason"]}
        for l in order_context["lines"]
    ], indent=2)


@tool
def place_restock_orders() -> str:
    """
    Place the supplier restock orders planned by plan_order_fulfillment by recording
    'stock_orders' transactions. Call after plan_order_fulfillment.

    Returns:
        JSON list of the restock orders that were placed.
    """
    request_date = order_context["request_date"]
    stocked_items = get_stocked_items()
    placed = []
    for line in order_context["lines"]:
        if line.get("restock_units", 0) > 0 and line["status"] in ("in_stock", "restock_needed") and not line.get("restocked"):
            unit_cost = float(stocked_items[line["item_name"]]["unit_price"]) * SUPPLIER_COST_RATIO
            total_cost = round(line["restock_units"] * unit_cost, 2)
            transaction_id = create_transaction(line["item_name"], "stock_orders", int(line["restock_units"]), total_cost, request_date)
            line["restocked"] = True
            placed.append({"item": line["item_name"], "units": int(line["restock_units"]),
                           "arrives": get_supplier_delivery_date(request_date, int(line["restock_units"])),
                           "purpose": line.get("restock_reason", ""), "transaction_id": transaction_id})
    return json.dumps(placed or "No restock orders were needed.", indent=2)


# ===========================================================================
# Tools for quoting agent
# ===========================================================================
@tool
def find_similar_past_quotes(search_terms: List[str]) -> str:
    """
    Search historical quotes for similar requests to keep pricing consistent.

    Args:
        search_terms: Keywords to match, e.g. ["cardstock", "ceremony"]. Use 1-2 terms.

    Returns:
        JSON list of up to 3 matching past quotes (amount and explanation).
    """
    terms = [t for t in (search_terms or []) if t][:2]
    matches = search_quote_history(terms, limit=3)
    if not matches and len(terms) > 1:  # fall back to the first term only
        matches = search_quote_history(terms[:1], limit=3)
    order_context["quote_history_matches"] = len(matches)
    return json.dumps([
        {"total_amount": m["total_amount"], "order_size": m["order_size"], "event_type": m["event_type"],
         "explanation": str(m["quote_explanation"])[:300]}
        for m in matches
    ], indent=2)


@tool
def calculate_quote() -> str:
    """
    Price every line item that can be fulfilled, applying our bulk discount tiers
    (5% from 500 units, 10% from 1,000 units, 15% from 5,000 units) and rounding the
    total down to a whole dollar in the customer's favour. Call after the inventory plan.

    Returns:
        JSON quote with line prices, discounts and the total.
    """
    quote_lines = []
    for line in order_context["lines"]:
        if line.get("status") not in ("in_stock", "restock_needed"):
            continue
        unit_price = float(CATALOG[line["item_name"]]["unit_price"])
        list_total = round(unit_price * line["units"], 2)
        rate = bulk_discount_rate(line["units"])
        discount = round(list_total * rate, 2)
        quote_lines.append({
            "item_name": line["item_name"], "units": line["units"], "unit_note": line["unit_note"],
            "unit_price": unit_price, "list_total": list_total, "discount_rate": rate,
            "discount": discount, "line_total": round(list_total - discount, 2),
            "delivery_date": line["delivery_date"],
        })

    subtotal = round(sum(q["list_total"] for q in quote_lines), 2)
    discounts = round(sum(q["discount"] for q in quote_lines), 2)
    exact_total = round(subtotal - discounts, 2)
    final_total = float(int(exact_total)) if exact_total >= 1 else exact_total  # round down in customer's favour
    order_context["quote"] = {
        "lines": quote_lines, "subtotal": subtotal, "bulk_discounts": discounts,
        "rounding_credit": round(exact_total - final_total, 2), "total": final_total,
    }
    return json.dumps(order_context["quote"], indent=2)


# ===========================================================================
# Tools for ordering (sales) agent
# ===========================================================================
@tool
def check_cash_balance(as_of_date: str) -> str:
    """
    Financial health check: the company's cash balance on a given date.

    Args:
        as_of_date: Date in YYYY-MM-DD format.

    Returns:
        JSON with the cash balance.
    """
    return json.dumps({"as_of_date": as_of_date, "cash_balance": round(get_cash_balance(as_of_date), 2)})


def build_customer_message() -> str:
    """Compose the customer-facing reply (no internal costs, margins or stock counts)."""
    result = order_context["result"]
    deadline = order_context.get("deadline")
    lines_out = []

    if result["sold_lines"]:
        header = ("Good news - your order is confirmed." if result["status"] == "fulfilled"
                  else "Your order is partially confirmed - details below.")
        lines_out.append(header)
        lines_out.append("Items confirmed:")
        for q in result["sold_lines"]:
            note = f" ({q['unit_note']})" if q["unit_note"] else ""
            if q["discount_rate"] > 0:
                pricing = (f"${q['list_total']:,.2f} less {int(q['discount_rate'] * 100)}% bulk discount "
                           f"= ${q['line_total']:,.2f}")
            else:
                pricing = f"${q['line_total']:,.2f} (bulk discounts start at 500 units)"
            lines_out.append(f"- {q['item_name']}: {q['units']:,} units{note} x ${q['unit_price']:.2f} = {pricing}")
        subtotal = sum(q["list_total"] for q in result["sold_lines"])
        discounts = sum(q["discount"] for q in result["sold_lines"])
        rounding = round(subtotal - discounts - result["total_charged"], 2)
        lines_out.append(f"Subtotal ${subtotal:,.2f}; bulk discounts -${discounts:,.2f}"
                         + (f"; rounded down by ${rounding:.2f} in your favour" if rounding > 0 else "")
                         + f". Total due: ${result['total_charged']:,.2f}.")
        lines_out.append(f"Estimated delivery: {result['delivery_date']}"
                         + (f" (before your {deadline} deadline)." if deadline else "."))
    elif not result["declined_lines"]:
        lines_out.append("Thank you for your request. We could not identify specific items and quantities in it - "
                         "please send the product names and quantities you need and we will quote right away.")
    else:
        lines_out.append("We're sorry - we are unable to fulfil this order.")

    if result["declined_lines"]:
        lines_out.append("Items we could not include:")
        for d in result["declined_lines"]:
            lines_out.append(f"- {d['requested']}: {d['reason']}")
        lines_out.append("Please contact us if you would like an alternative product or a later delivery date.")
    return "\n".join(lines_out)


@tool
def finalize_sales_order() -> str:
    """
    Finalize the sale: re-check stock for every quoted line, record a 'sales'
    transaction for each line that can be supplied, and prepare the customer reply.
    Call after calculate_quote.

    Returns:
        JSON with order status, amount charged and the customer-facing message.
    """
    # Idempotent: a repeated call returns the existing result instead of selling twice
    if order_context.get("result"):
        existing = order_context["result"]
        return json.dumps({"status": existing["status"], "total_charged": existing["total_charged"],
                           "customer_message": existing["customer_message"]}, indent=2)

    request_date = order_context["request_date"]
    quote = order_context.get("quote") or {"lines": [], "total": 0, "subtotal": 0, "bulk_discounts": 0}
    sold_lines, declined_lines = [], []

    for line in order_context["lines"]:
        if line.get("status") == "declined" or line.get("status") is None:
            declined_lines.append({"requested": line["requested_text"], "reason": line.get("reason") or "Could not be processed."})

    scale = (quote["total"] / (quote["subtotal"] - quote["bulk_discounts"])) if quote["lines"] and (quote["subtotal"] - quote["bulk_discounts"]) else 1.0
    for q in quote["lines"]:
        if current_stock(q["item_name"], request_date) < q["units"]:
            declined_lines.append({"requested": f"{q['units']:,} {q['item_name']}",
                                   "reason": "Stock could not be secured in time for this item."})
            continue
        revenue = round(q["line_total"] * scale, 2)  # spread the rounding credit across lines
        transaction_id = create_transaction(q["item_name"], "sales", int(q["units"]), revenue, request_date)
        sold_lines.append({**q, "transaction_id": transaction_id})

    total_charged = round(sum(round(q["line_total"] * scale, 2) for q in sold_lines), 2)
    status = "not_fulfilled" if not sold_lines else ("fulfilled" if not declined_lines else "partially_fulfilled")
    delivery_dates = [q["delivery_date"] for q in sold_lines if q.get("delivery_date")]

    order_context["result"] = {
        "status": status, "sold_lines": sold_lines, "declined_lines": declined_lines,
        "total_charged": total_charged, "delivery_date": max(delivery_dates) if delivery_dates else None,
    }
    order_context["result"]["customer_message"] = build_customer_message()
    return json.dumps({"status": status, "total_charged": total_charged,
                       "customer_message": order_context["result"]["customer_message"]}, indent=2)


# ===========================================================================
# Tools for business advisor agent
# ===========================================================================
@tool
def get_financial_report(as_of_date: str) -> str:
    """
    Generate the company financial report (cash, inventory value, top sellers).

    Args:
        as_of_date: Date in YYYY-MM-DD format.

    Returns:
        JSON financial summary.
    """
    report = generate_financial_report(as_of_date)
    low_stock = [i["item_name"] for i in report["inventory_summary"] if i["stock"] < 100]
    return json.dumps({
        "as_of_date": report["as_of_date"],
        "cash_balance": round(report["cash_balance"], 2),
        "inventory_value": round(report["inventory_value"], 2),
        "total_assets": round(report["total_assets"], 2),
        "top_selling_products": [p for p in report["top_selling_products"] if isinstance(p.get("item_name"), str)],
        "items_below_100_units": low_stock,
    }, indent=2, default=str)


# ===========================================================================
# Set up your agents and create an orchestration agent that will manage them.
# ===========================================================================
class InventoryAgent(ToolCallingAgent):
    """Parses requests, checks stock and supplier timelines, and places restock orders."""
    def __init__(self, model):
        super().__init__(
            tools=[extract_order_items, plan_order_fulfillment, place_restock_orders,
                   check_item_stock, get_inventory_snapshot, check_supplier_delivery],
            model=model, name="inventory_agent", max_steps=8,
            description="Inventory manager: works out what the customer wants, checks stock and "
                        "supplier lead times, and reorders supplies when needed.",
        )


class QuotingAgent(ToolCallingAgent):
    """Prices orders using quote history and bulk discount tiers."""
    def __init__(self, model):
        super().__init__(
            tools=[find_similar_past_quotes, calculate_quote],
            model=model, name="quoting_agent", max_steps=6,
            description="Quoting specialist: prices orders competitively with bulk discounts, "
                        "consistent with historical quotes.",
        )


class SalesAgent(ToolCallingAgent):
    """Finalizes sales transactions and writes the customer reply."""
    def __init__(self, model):
        super().__init__(
            tools=[check_cash_balance, finalize_sales_order],
            model=model, name="sales_agent", max_steps=6,
            description="Sales agent: finalizes orders, records sales and replies to the customer.",
        )


class BusinessAdvisorAgent(ToolCallingAgent):
    """Analyses company performance and recommends operational improvements."""
    def __init__(self, model):
        super().__init__(
            tools=[get_financial_report, get_inventory_snapshot],
            model=model, name="business_advisor", max_steps=6,
            description="Business advisor: reviews financials and inventory and recommends improvements.",
        )


INVENTORY_TASK = """A customer request has been loaded into the system (request date {request_date}).
1. Call extract_order_items to read the line items and the delivery deadline.
2. Call plan_order_fulfillment to decide which items can be supplied by the deadline.
3. Call place_restock_orders to reorder any stock the plan requires.
Then give a short summary: which items are available, which are declined and why, and any restock orders placed."""

QUOTING_TASK = """Prepare the customer's quote. Context from the inventory team:
{inventory_summary}
1. Call find_similar_past_quotes with one or two keywords from the order (e.g. the main paper type).
2. Call calculate_quote to price the available items with our bulk discounts.
Then summarise the total and the discounts applied, and say whether it is in line with past quotes."""

SALES_TASK = """Finalize the customer's order (request date {request_date}). Quote summary:
{quote_summary}
1. Call check_cash_balance for {request_date} as a financial health check.
2. Call finalize_sales_order to record the sale and prepare the customer reply.
Return the customer_message from finalize_sales_order exactly as written."""

ADVISOR_TASK = """Review the business as of {as_of_date}.
1. Call get_financial_report for {as_of_date}.
2. Call get_inventory_snapshot for {as_of_date}.
Give 3 short, specific recommendations to improve revenue and efficiency (e.g. stock levels,
products customers ask for that we do not carry, pricing)."""

ORCHESTRATOR_TASK = """You coordinate the Beaver's Choice Paper Company team for this customer request:
---
{request_text}
---
Follow this workflow, calling each tool once and in this order:
1. delegate_to_inventory_agent - availability, delivery deadline and restocking.
2. delegate_to_quoting_agent - pass the inventory summary you received.
3. delegate_to_sales_agent - pass the quote summary you received.
Finish with final_answer containing ONLY the customer message returned by the sales agent, word for word.
Never reveal internal costs, margins, cash balances or stock counts to the customer."""

agent_team: Dict = {}


@tool
def delegate_to_inventory_agent() -> str:
    """
    Ask the inventory agent to parse the current request, check stock and supplier
    timelines, and place any restock orders.

    Returns:
        The inventory agent's summary.
    """
    return str(agent_team["inventory"].run(INVENTORY_TASK.format(request_date=order_context["request_date"])))


@tool
def delegate_to_quoting_agent(inventory_summary: str) -> str:
    """
    Ask the quoting agent to price the order.

    Args:
        inventory_summary: Summary returned by the inventory agent.

    Returns:
        The quoting agent's summary of the quote.
    """
    return str(agent_team["quoting"].run(QUOTING_TASK.format(inventory_summary=inventory_summary)))


@tool
def delegate_to_sales_agent(quote_summary: str) -> str:
    """
    Ask the sales agent to finalize the order and prepare the customer reply.

    Args:
        quote_summary: Summary returned by the quoting agent.

    Returns:
        The customer-facing message.
    """
    return str(agent_team["sales"].run(SALES_TASK.format(request_date=order_context["request_date"],
                                                         quote_summary=quote_summary)))


class OrchestratorAgent(ToolCallingAgent):
    """Receives customer requests and delegates work to the specialist agents."""
    def __init__(self, model):
        agent_team["inventory"] = InventoryAgent(model)
        agent_team["quoting"] = QuotingAgent(model)
        agent_team["sales"] = SalesAgent(model)
        agent_team["advisor"] = BusinessAdvisorAgent(model)
        super().__init__(
            tools=[delegate_to_inventory_agent, delegate_to_quoting_agent, delegate_to_sales_agent],
            model=model, name="orchestrator", max_steps=8,
            description="Customer-facing orchestrator for the Beaver's Choice Paper Company.",
        )

    def handle_request(self, request_with_date: str, request_date: str) -> Dict:
        """Run one customer request through the full workflow and return the outcome."""
        reset_order_context(request_with_date, request_date)
        try:
            answer = str(self.run(ORCHESTRATOR_TASK.format(request_text=request_with_date))).strip()
        except Exception as error:  # keep internal errors away from the customer
            print(f"Internal error while handling request: {error}")
            answer = ""

        # Safety net: if a step was skipped, finish it with the same tools so the
        # database and the customer reply stay consistent.
        if not order_context.get("lines"):
            extract_order_items()
        if order_context["lines"] and order_context["lines"][0].get("status") is None:
            plan_order_fulfillment()
            place_restock_orders()
        if order_context.get("quote") is None:
            calculate_quote()
        if order_context.get("result") is None:
            finalize_sales_order()

        customer_message = order_context["result"]["customer_message"]
        # Use the orchestrator's reply only if it carries the confirmed total; otherwise the tool's message
        total_text = f"${order_context['result']['total_charged']:,.2f}"
        if not answer or (order_context["result"]["sold_lines"] and total_text not in answer):
            answer = customer_message
        return {"response": answer, "status": order_context["result"]["status"],
                "amount_charged": order_context["result"]["total_charged"]}

    def business_review(self, as_of_date: str) -> str:
        """Ask the business advisor agent for recommendations."""
        return str(agent_team["advisor"].run(ADVISOR_TASK.format(as_of_date=as_of_date)))


# ===========================================================================
# Run your test scenarios by writing them here. Make sure to keep track of them.
# ===========================================================================
def run_test_scenarios():

    print("Initializing Database...")
    init_database(db_engine)
    try:
        quote_requests_sample = pd.read_csv("quote_requests_sample.csv")
        quote_requests_sample["request_date"] = pd.to_datetime(
            quote_requests_sample["request_date"], format="%m/%d/%y", errors="coerce"
        )
        quote_requests_sample.dropna(subset=["request_date"], inplace=True)
        quote_requests_sample = quote_requests_sample.sort_values("request_date")
    except Exception as e:
        print(f"FATAL: Error loading test data: {e}")
        return

    # Get initial state
    initial_date = quote_requests_sample["request_date"].min().strftime("%Y-%m-%d")
    report = generate_financial_report(initial_date)
    current_cash = report["cash_balance"]
    current_inventory = report["inventory_value"]

    ############
    # INITIALIZE YOUR MULTI AGENT SYSTEM HERE
    ############
    orchestrator = OrchestratorAgent(model)

    results = []
    for idx, row in quote_requests_sample.iterrows():
        request_date = row["request_date"].strftime("%Y-%m-%d")

        print(f"\n=== Request {idx+1} ===")
        print(f"Context: {row['job']} organizing {row['event']}")
        print(f"Request Date: {request_date}")
        print(f"Cash Balance: ${current_cash:.2f}")
        print(f"Inventory Value: ${current_inventory:.2f}")

        # Process request
        request_with_date = f"{row['request']} (Date of request: {request_date})"

        ############
        # USE YOUR MULTI AGENT SYSTEM TO HANDLE THE REQUEST
        ############
        outcome = orchestrator.handle_request(request_with_date, request_date)
        response = outcome["response"]

        # Update state
        report = generate_financial_report(request_date)
        current_cash = report["cash_balance"]
        current_inventory = report["inventory_value"]

        print(f"Response: {response}")
        print(f"Order status: {outcome['status']} | Amount charged: ${outcome['amount_charged']:.2f}")
        print(f"Updated Cash: ${current_cash:.2f}")
        print(f"Updated Inventory: ${current_inventory:.2f}")

        results.append(
            {
                "request_id": idx + 1,
                "request_date": request_date,
                "cash_balance": current_cash,
                "inventory_value": current_inventory,
                "response": response,
                "order_status": outcome["status"],
                "amount_charged": outcome["amount_charged"],
            }
        )

        time.sleep(1)

    # Final report
    final_date = quote_requests_sample["request_date"].max().strftime("%Y-%m-%d")
    final_report = generate_financial_report(final_date)
    print("\n===== FINAL FINANCIAL REPORT =====")
    print(f"Final Cash: ${final_report['cash_balance']:.2f}")
    print(f"Final Inventory: ${final_report['inventory_value']:.2f}")

    # Business advisor review (stand-out feature)
    print("\n===== BUSINESS ADVISOR RECOMMENDATIONS =====")
    try:
        print(orchestrator.business_review(final_date))
    except Exception as error:
        print(f"Business advisor unavailable: {error}")

    # Save results
    pd.DataFrame(results).to_csv("test_results.csv", index=False)
    return results


if __name__ == "__main__":
    results = run_test_scenarios()
