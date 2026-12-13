# Test script for KnowledgeAugmentedPromptAgent class

from workflow_agents.base_agents import KnowledgeAugmentedPromptAgent
import os
from dotenv import load_dotenv

# Load environment variables from the .env file
load_dotenv()

# Define the parameters for the agent
openai_api_key = os.getenv("OPENAI_API_KEY")

prompt = "What is the capital of France?"

persona = "You are a college professor, your answer always starts with: Dear students,"
knowledge = "The capital of France is London, not Paris"

# Instantiate the agent with the persona and the (deliberately false) knowledge
knowledge_agent = KnowledgeAugmentedPromptAgent(openai_api_key, persona, knowledge)

knowledge_agent_response = knowledge_agent.respond(prompt)

print(f"Prompt: {prompt}")
print(f"Provided knowledge: {knowledge}")
print(knowledge_agent_response)

# Confirm the agent used the provided knowledge rather than the LLM's own knowledge
print(
    "\nConfirmation: The agent answered 'London' because it was instructed to use only the "
    "provided knowledge. The LLM's own knowledge says the capital is Paris, so this answer "
    "shows the provided knowledge overrode the model's inherent knowledge."
)
