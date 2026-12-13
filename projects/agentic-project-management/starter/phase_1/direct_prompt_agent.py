# Test script for DirectPromptAgent class

from workflow_agents.base_agents import DirectPromptAgent
import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Load the OpenAI API key from the environment variables
openai_api_key = os.getenv("OPENAI_API_KEY")

prompt = "What is the Capital of France?"

# Instantiate the DirectPromptAgent and send it the prompt
direct_agent = DirectPromptAgent(openai_api_key)
direct_agent_response = direct_agent.respond(prompt)

# Print the response from the agent
print(f"Prompt: {prompt}")
print(direct_agent_response)

# Explain the knowledge source used by the agent
print(
    "\nKnowledge source: The DirectPromptAgent has no persona, system prompt or provided "
    "knowledge. The prompt goes straight to the gpt-4.1-mini model, so the answer comes "
    "entirely from the general knowledge the LLM learned during training."
)
