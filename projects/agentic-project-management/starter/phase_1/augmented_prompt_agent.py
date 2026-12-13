# Test script for AugmentedPromptAgent class

from workflow_agents.base_agents import AugmentedPromptAgent
import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Retrieve OpenAI API key from environment variables
openai_api_key = os.getenv("OPENAI_API_KEY")

prompt = "What is the capital of France?"
persona = "You are a college professor; your answers always start with: 'Dear students,'"

# Instantiate the agent with the API key and persona
augmented_agent = AugmentedPromptAgent(openai_api_key, persona)

# Send the prompt to the agent
augmented_agent_response = augmented_agent.respond(prompt)

# Print the agent's response
print(f"Prompt: {prompt}")
print(augmented_agent_response)

# Discussion:
# - Knowledge used: The agent was not given any specific knowledge, so the fact itself
#   (Paris is the capital of France) comes from the general knowledge the gpt-4.1-mini
#   model learned during training.
# - Effect of the persona: The system prompt told the model to act as a college professor
#   whose answers start with "Dear students," and to forget previous context. This changed
#   the style and tone of the answer (a teaching voice, opening with "Dear students,"),
#   but not the facts in it.
print(
    "\nKnowledge source: general knowledge from the gpt-4.1-mini model (no knowledge was provided)."
    "\nPersona impact: the system prompt made the answer start with 'Dear students,' and use a "
    "professor's teaching tone; the persona shapes style, not the underlying facts."
)
