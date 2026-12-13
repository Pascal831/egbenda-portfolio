# agentic_workflow.py
"""
General-purpose agentic workflow for technical project management.

Flow:
  1. ActionPlanningAgent turns the TPM's high-level prompt into a list of steps.
  2. RoutingAgent sends each step to the best-matching team (by embedding similarity).
  3. Each team = a KnowledgeAugmentedPromptAgent (worker) + an EvaluationAgent (quality gate).
  4. The validated outputs are assembled into one consolidated project plan.

Pilot input: Product-Spec-Email-Router.txt
"""

# ---------------------------------------------------------------------------
# Setup
# ---------------------------------------------------------------------------
from workflow_agents.base_agents import (
    ActionPlanningAgent,
    KnowledgeAugmentedPromptAgent,
    EvaluationAgent,
    RoutingAgent,
)

import os
from dotenv import load_dotenv

# Load the OpenAI key into a variable called openai_api_key
load_dotenv()
openai_api_key = os.getenv("OPENAI_API_KEY")

# Load the product spec (path is relative to this script, so it works from any folder)
spec_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "Product-Spec-Email-Router.txt")
with open(spec_path, "r", encoding="utf-8") as spec_file:
    product_spec = spec_file.read()

# How many worker/evaluator rounds each team gets before accepting the last answer
MAX_INTERACTIONS = 10

# ---------------------------------------------------------------------------
# Agent instantiation
# ---------------------------------------------------------------------------

# Action Planning Agent
knowledge_action_planning = (
    "Stories are defined from a product spec by identifying a "
    "persona, an action, and a desired outcome for each story. "
    "Each story represents a specific functionality of the product "
    "described in the specification. \n"
    "Features are defined by grouping related user stories. \n"
    "Tasks are defined for each story and represent the engineering "
    "work required to develop the product. \n"
    "A development Plan for a product contains all these components"
)
action_planning_agent = ActionPlanningAgent(openai_api_key, knowledge_action_planning)

# Product Manager - Knowledge Augmented Prompt Agent
persona_product_manager = "You are a Product Manager, you are responsible for defining the user stories for a product."
knowledge_product_manager = (
    "Stories are defined by writing sentences with a persona, an action, and a desired outcome. "
    "The sentences always start with: As a "
    "Write several stories for the product spec below, where the personas are the different users of the product. "
    f"{product_spec}"
)
product_manager_knowledge_agent = KnowledgeAugmentedPromptAgent(
    openai_api_key, persona_product_manager, knowledge_product_manager
)

# Product Manager - Evaluation Agent
persona_product_manager_eval = "You are an evaluation agent that checks the answers of other worker agents"
evaluation_criteria_product_manager = (
    "The answer should be stories that follow the following structure: "
    "As a [type of user], I want [an action or feature] so that [benefit/value]."
)
product_manager_evaluation_agent = EvaluationAgent(
    openai_api_key=openai_api_key,
    persona=persona_product_manager_eval,
    evaluation_criteria=evaluation_criteria_product_manager,
    agent_to_evaluate=product_manager_knowledge_agent,
    max_interactions=MAX_INTERACTIONS,
)

# Program Manager - Knowledge Augmented Prompt Agent
persona_program_manager = "You are a Program Manager, you are responsible for defining the features for a product."
knowledge_program_manager = "Features of a product are defined by organizing similar user stories into cohesive groups."
program_manager_knowledge_agent = KnowledgeAugmentedPromptAgent(
    openai_api_key, persona_program_manager, knowledge_program_manager
)

# Program Manager - Evaluation Agent
persona_program_manager_eval = "You are an evaluation agent that checks the answers of other worker agents."
evaluation_criteria_program_manager = (
    "The answer should be product features that follow the following structure: "
    "Feature Name: A clear, concise title that identifies the capability\n"
    "Description: A brief explanation of what the feature does and its purpose\n"
    "Key Functionality: The specific capabilities or actions the feature provides\n"
    "User Benefit: How this feature creates value for the user"
)
program_manager_evaluation_agent = EvaluationAgent(
    openai_api_key=openai_api_key,
    persona=persona_program_manager_eval,
    evaluation_criteria=evaluation_criteria_program_manager,
    agent_to_evaluate=program_manager_knowledge_agent,
    max_interactions=MAX_INTERACTIONS,
)

# Development Engineer - Knowledge Augmented Prompt Agent
persona_dev_engineer = "You are a Development Engineer, you are responsible for defining the development tasks for a product."
knowledge_dev_engineer = "Development tasks are defined by identifying what needs to be built to implement each user story."
development_engineer_knowledge_agent = KnowledgeAugmentedPromptAgent(
    openai_api_key, persona_dev_engineer, knowledge_dev_engineer
)

# Development Engineer - Evaluation Agent
persona_dev_engineer_eval = "You are an evaluation agent that checks the answers of other worker agents."
evaluation_criteria_dev_engineer = (
    "The answer should be tasks following this exact structure: "
    "Task ID: A unique identifier for tracking purposes\n"
    "Task Title: Brief description of the specific development work\n"
    "Related User Story: Reference to the parent user story\n"
    "Description: Detailed explanation of the technical work required\n"
    "Acceptance Criteria: Specific requirements that must be met for completion\n"
    "Estimated Effort: Time or complexity estimation\n"
    "Dependencies: Any tasks that must be completed first"
)
development_engineer_evaluation_agent = EvaluationAgent(
    openai_api_key=openai_api_key,
    persona=persona_dev_engineer_eval,
    evaluation_criteria=evaluation_criteria_dev_engineer,
    agent_to_evaluate=development_engineer_knowledge_agent,
    max_interactions=MAX_INTERACTIONS,
)

# ---------------------------------------------------------------------------
# Support functions (one per team)
#
# Each one calls its team's EvaluationAgent.evaluate(). The EvaluationAgent
# calls its own worker agent internally, so respond() is NOT called here first.
#
# Context passing: the Program Manager and Development Engineer agents only
# hold general rules in their knowledge, so on the bare step text they invent
# generic content. To keep every section tied to the Email Router, the outputs
# of earlier teams are carried forward:
#   Product Manager      -> step (its knowledge already contains the product spec)
#   Program Manager      -> step + the validated user stories
#   Development Engineer -> step + the validated user stories + product features
# If an upstream result doesn't exist yet (e.g. the plan orders steps
# differently), the product spec is passed instead so the output is still
# about the Email Router.
#
# Routing itself still uses only the short step text (see the main loop);
# this context is added after the route has been chosen.
# ---------------------------------------------------------------------------
last_routed_role = {"name": None}

# Latest validated output from each team, reused as context by later teams
team_outputs = {
    "Product Manager": None,
    "Program Manager": None,
    "Development Engineer": None,
}

FEATURE_FORMAT = (
    "For EACH feature, use exactly these four labelled lines:\n"
    "Feature Name: ...\nDescription: ...\nKey Functionality: ...\nUser Benefit: ..."
)
TASK_FORMAT = (
    "For EACH task, use exactly these seven labelled lines:\n"
    "Task ID: ...\nTask Title: ...\nRelated User Story: ...\nDescription: ...\n"
    "Acceptance Criteria: ...\nEstimated Effort: ...\nDependencies: ..."
)


def build_context_query(step, sections):
    """Append labelled context blocks to the step, so the worker builds on earlier results."""
    query = f"{step}\n\nThis work is for the Email Router product."
    for title, content in sections:
        query += f"\n\n--- {title} ---\n{content}\n--- END {title} ---"
    return query


def product_manager_support_function(query):
    """Product Manager team: generate and validate user stories."""
    last_routed_role["name"] = "Product Manager"
    result = product_manager_evaluation_agent.evaluate(query)
    team_outputs["Product Manager"] = result["final_response"]
    return result["final_response"]


def program_manager_support_function(query):
    """Program Manager team: group the Email Router user stories into product features."""
    last_routed_role["name"] = "Program Manager"
    stories = team_outputs["Product Manager"]
    context = ([("EMAIL ROUTER USER STORIES", stories)] if stories
               else [("EMAIL ROUTER PRODUCT SPECIFICATION", product_spec)])
    enriched_query = build_context_query(query, context) + (
        "\n\nDefine the product features by grouping the related user stories above "
        "into cohesive features. " + FEATURE_FORMAT
    )
    result = program_manager_evaluation_agent.evaluate(enriched_query)
    team_outputs["Program Manager"] = result["final_response"]
    return result["final_response"]


def development_engineer_support_function(query):
    """Development Engineer team: define engineering tasks for the Email Router stories and features."""
    last_routed_role["name"] = "Development Engineer"
    stories = team_outputs["Product Manager"]
    features = team_outputs["Program Manager"]
    context = []
    if stories:
        context.append(("EMAIL ROUTER USER STORIES", stories))
    if features:
        context.append(("EMAIL ROUTER PRODUCT FEATURES", features))
    if not context:
        context.append(("EMAIL ROUTER PRODUCT SPECIFICATION", product_spec))
    enriched_query = build_context_query(query, context) + (
        "\n\nDefine the development tasks needed to implement the user stories above. "
        "Each task's Related User Story must reference one of those stories. " + TASK_FORMAT
    )
    result = development_engineer_evaluation_agent.evaluate(enriched_query)
    team_outputs["Development Engineer"] = result["final_response"]
    return result["final_response"]


# ---------------------------------------------------------------------------
# Routing Agent
# Note: routing is by embedding similarity, which ignores negation ("does not
# write user stories" still looks similar to "user stories"). So each description
# leans on its own key term (stories / features / tasks) and avoids repeating
# the other teams' key terms.
# ---------------------------------------------------------------------------
routing_agent = RoutingAgent(openai_api_key, {})
routes = [
    {
        "name": "Product Manager",
        "description": (
            "Responsible for defining product personas and user stories only. "
            "Does not define features or tasks. Does not group stories."
        ),
        "func": lambda x: product_manager_support_function(x),
    },
    {
        "name": "Program Manager",
        "description": (
            "Responsible for defining product features only, by grouping related stories "
            "into cohesive features. Does not define development tasks."
        ),
        "func": lambda x: program_manager_support_function(x),
    },
    {
        "name": "Development Engineer",
        "description": (
            "Responsible for defining the engineering development tasks needed to implement "
            "each user story only. Does not define features."
        ),
        "func": lambda x: development_engineer_support_function(x),
    },
]
routing_agent.agents = routes

# Which section of the final plan each team's output belongs to
ROLE_TO_SECTION = {
    "Product Manager": "User Stories",
    "Program Manager": "Product Features",
    "Development Engineer": "Engineering Tasks",
}

# ---------------------------------------------------------------------------
# Run the workflow
# ---------------------------------------------------------------------------
print("\n*** Workflow execution started ***\n")
# Workflow Prompt
# ****
workflow_prompt = "Produce a complete project plan for the Email Router product, including user stories, product features, and engineering tasks."
# ****
print(f"Task to complete in this workflow, workflow prompt = {workflow_prompt}")

print("\nDefining workflow steps from the workflow prompt")
workflow_steps = action_planning_agent.extract_steps_from_prompt(workflow_prompt)
print("Workflow steps:")
for number, step in enumerate(workflow_steps, start=1):
    print(f"  {number}. {step}")

completed_steps = []
for number, step in enumerate(workflow_steps, start=1):
    print(f"\n{'=' * 70}\nExecuting step {number}/{len(workflow_steps)}: {step}\n{'=' * 70}")
    last_routed_role["name"] = None
    try:
        # Route on the short step text only (no accumulated context)
        result = routing_agent.route(step)
    except Exception as error:  # e.g. API timeout or network error: log it and keep going
        print(f"[ERROR] Step {number} failed: {error}")
        continue

    role = last_routed_role["name"]
    completed_steps.append({
        "step": step,
        "role": role,
        "section": ROLE_TO_SECTION.get(role, "Other"),
        "result": result,
    })
    print(f"\nResult of step {number} (handled by {role}):\n{result}")

# ---------------------------------------------------------------------------
# Assemble the consolidated project plan
# ---------------------------------------------------------------------------
print("\n\n*** Consolidated Project Plan: Email Router ***\n")
for section in ("User Stories", "Product Features", "Engineering Tasks"):
    print(f"\n{'#' * 70}\n# {section}\n{'#' * 70}")
    section_items = [item for item in completed_steps if item["section"] == section]
    if not section_items:
        print("(No output was produced for this section.)")
        continue
    # Use the team's latest validated output: each later run was given the
    # earlier results as context, so it is the most complete and avoids
    # duplicate/conflicting entries (e.g. two different ER-001 tasks).
    latest = section_items[-1]
    print(f"\n[From step: {latest['step']}]\n{latest['result']}")

print("\n*** Workflow execution completed ***\n")
