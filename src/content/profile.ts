/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  PROFILE CONTENT: the only file you need to edit to personalize the site.
 *
 *  Every value wrapped in [square brackets] is a PLACEHOLDER. Replace it with
 *  your real information, or delete the entry. Run `npm run check:content`
 *  to list any placeholders that remain before you deploy.
 *
 *  Rule of thumb: only publish claims you can back up in an interview.
 *  Prefer concrete, verifiable outcomes ("cut inference cost 38%") over
 *  adjectives ("passionate", "cutting-edge").
 * ─────────────────────────────────────────────────────────────────────────────
 */

export type Link = { label: string; href: string };

export type Project = {
  slug: string;
  title: string;
  /** One line that tells a recruiter why this matters. */
  tagline: string;
  category: string;
  problem: string;
  methodology: string[];
  technologies: string[];
  outcomes: string[];
  /** Optional headline metric shown on the card, e.g. { value: "38%", label: "lower latency" } */
  metric?: { value: string; label: string };
  links: { repo?: string; demo?: string; paper?: string };
  /** Optional screenshot in /public/images, e.g. "/images/project-1.png" (1600×1000 recommended). */
  image?: string;
  /** Describes what the screenshot shows, for screen readers. */
  imageAlt?: string;
  featured?: boolean;
  /** When it was completed, e.g. "Nov 2026". */
  date?: string;
  /** Short context line, e.g. "Master's project · Udacity × Woolf". */
  context?: string;
  /** Show in the compact "Data analysis & statistics" list instead of the main AI grid. */
  compact?: boolean;
};

export type Experience = {
  role: string;
  company: string;
  location: string;
  start: string;
  end: string;
  summary: string;
  highlights: string[];
  stack: string[];
};

export type Education = {
  degree: string;
  school: string;
  start?: string;
  end?: string;
  details?: string;
};

export type Credential = {
  name: string;
  issuer: string;
  date?: string;
  href?: string;
  /** Which column the certificate is listed in when there are no achievements. */
  track: "AI & data" | "IT & cloud";
};

export type Achievement = { title: string; context: string; date: string; href?: string };

export const profile = {
  // ── Identity ──────────────────────────────────────────────────────────────
  name: "Pascal Egbenda",
  /** Short form used in the navbar logo and monogram. */
  initials: "PE",
  title: "AI Practitioner · LLM Apps, RAG & Agents",
  location: "Shoreview, MN",
  /** Set to an image in /public/images (square, ≥ 800px) or leave null to show a monogram. */
  photo: "/images/pascal-egbenda.jpg" as string | null,
  availability: "Open to AI roles",

  // ── Hero ──────────────────────────────────────────────────────────────────
  hero: {
    eyebrow: "AI Practitioner · Master's in AI (in progress) · 10 years in IT",
    /** Keep it to one sentence about the outcome you create, not the tools you use. */
    headline: "Practical AI, built with an IT professional's discipline.",
    intro:
      "After ten years running IT in healthcare, government and industry, I'm completing a master's in Artificial Intelligence (Udacity × Woolf). I've built 22 evaluated projects, from a RAG assistant over NASA mission records to an agent that checks and revises its own travel plans. I'm looking for an AI role.",
    /** Three hand-picked results for the hero, each linking to its case study. */
    highlights: [
      { slug: "nasa-mission-rag", value: "0.52 → 0.78", label: "answers grounded in their sources (faithfulness)" },
      { slug: "transformer-semantic-retrieval", value: "0.67 → 0.90", label: "search ranking vs keyword search (MRR)" },
      { slug: "cifar10-image-classifier", value: "70% → 91.6%", label: "image accuracy vs the vendor's model" },
    ],
  },

  // ── About ─────────────────────────────────────────────────────────────────
  about: {
    paragraphs: [
      "I've worked in IT since 2016. In Sierra Leone I led service desks and support teams at Socfin Agricultural Company, the Sierra Leone Ports Authority, the Directorate of Science, Technology & Innovation and the National Communications Authority, the country's telecom regulator. Since January 2025 I've supported healthcare staff as an IT Support Technician at Acadia Healthcare in St. Paul, MN. Over those years my work grew from keeping systems running to deploying and testing new ones across various sites.",
      "My transition into Artificial Intelligence is not a career departure but a strategic evolution. Drawing on my background in information technology, cloud computing, cybersecurity, and digital transformation, I am focused on building intelligent, secure, and human-centered solutions that address real-world challenges.",
      "My mission is to bridge technology, human needs, and organizational transformation through responsible AI — moving beyond managing technology to creating intelligent systems that empower people, drive innovation, and deliver meaningful, lasting impact.",
      "To make the move properly, I'm completing a master's in AI and finished six Udacity Nanodegrees in 2026. What I add to an AI team is production habits: measuring results honestly, testing before release, documenting clearly and explaining trade-offs to people who aren't technical.",
    ],
    /** Three short differentiators. Each should be provable from your projects or experience. */
    principles: [
      { title: "Production-minded", body: "IT taught me that a system is only useful when it runs reliably for real users. I apply the same standard to AI: my projects are measured with tests and evaluations, from 45 passing tests on OmniTrainer to automated eval checks on my agents." },
      { title: "Honest about results", body: "I report baselines and weak spots, not just the best number. On the NASA project, faithfulness rose from 0.52 to 0.78, and I noted that BLEU and ROUGE fell." },
      { title: "Explains it plainly", body: "Years of supporting non-technical users taught me to explain systems in plain language, which is how every case study here is written." },
    ],
    /** Milestones in your professional journey, oldest first. */
    journey: [
      { year: "2007", text: "Earned a B.Eng. (Hons) in Electrical and Electronic Engineering from Fourah Bay College, University of Sierra Leone" },
      { year: "2012", text: "Completed an M.Sc. in Information Technology with First Class at the University of Madras" },
      { year: "2016", text: "Became IT Service Team Lead at Socfin Agricultural Company, supporting 300+ users across multiple sites" },
      { year: "2018", text: "Led application deployment and testing across various remote offices for the Directorate of Science, Technology & Innovation" },
      { year: "2021", text: "Led IT service desk operations at the National Communications Authority and cut service disruptions by 25%" },
      { year: "2025", text: "Joined Acadia Healthcare in St. Paul, MN as an IT Support Technician" },
      { year: "2026", text: "Completed six Udacity Nanodegrees in AI and data, including Agentic AI, and earned CompTIA A+ and Security+" },
      { year: "Now", text: "Pursuing a master's in AI with Udacity and Woolf and moving into an AI role" },
    ],
  },

  // ── Expertise ─────────────────────────────────────────────────────────────
  /** Your AI specializations, based on your Udacity skills record. Keep 3–6, ordered by strength. */
  specializations: [
    {
      title: "Machine Learning & Deep Learning",
      description:
        "Building models end to end in PyTorch and scikit-learn: CNNs and transfer learning, transformer-based semantic search, and generative models (GANs and diffusion), each with honest evaluation.",
      keywords: ["PyTorch", "Transformers", "GANs & diffusion"],
    },
    {
      title: "Agentic AI & Agent Ops",
      description:
        "Designing multi-agent systems and keeping them honest: automated agent evaluation, and observability through tracing of LLM calls.",
      keywords: ["Multi-agent systems", "Agent evaluation", "Tracing"],
    },
    {
      title: "Multimodal & LLM Applications",
      description:
        "Building LLM applications that hold up in practice: RAG grounded in real documents, multimodal moderation, structured outputs, and fine-tuning with LoRA and reinforcement learning.",
      keywords: ["RAG", "Multimodal AI", "LoRA & GRPO"],
    },
    {
      title: "Responsible AI & Governance",
      description:
        "Assessing models for bias and fairness, running AI risk assessments, and documenting models with model cards.",
      keywords: ["Bias mitigation", "Fairness", "Model cards"],
    },
  ],

  /**
   * Grouped technical skills. Every item below comes from your Udacity skills record
   * (all rated "Strong"). Add programming languages and IT tools you use under the placeholder group.
   */
  skillsNote: "The agentic, LLM, multimodal and responsible AI skills, and the first three data skills, were rated Strong in my Udacity master's project assessments. Everything else is used in the projects below.",
  skills: [
    { group: "Agentic AI", items: ["AI agents", "Multi-agent systems", "Evaluating AI agents", "Automated agent evaluation"] },
    { group: "LLM & LLM Ops", items: ["LLM chatbot development", "LLM structured outputs", "RAG", "Vector databases (ChromaDB)", "RAGAS evaluation", "PEFT / LoRA", "GRPO fine-tuning", "Prompt engineering", "Agent observability & tracing", "Arize Phoenix"] },
    { group: "Multimodal AI", items: ["Multimodal AI implementation", "Multimodal data processing", "User input handling"] },
    { group: "Responsible AI", items: ["Bias detection", "Model bias mitigation", "Model fairness assessment", "AI risk assessment", "Ethical risk management", "AI model cards"] },
    { group: "Data & Visualization", items: ["Data analysis", "Data visualization integrity", "Chart selection", "Data wrangling", "Data storytelling", "SQLite"] },
    { group: "Statistics", items: ["Hypothesis testing", "A/B testing", "Linear & logistic regression", "Confidence intervals", "Probability & Bayes' theorem", "Descriptive statistics"] },
    { group: "Deep learning", items: ["CNNs", "Transfer learning", "Transformers & semantic search", "GANs", "Diffusion models", "MLPs", "TorchScript export"] },
    { group: "Machine learning", items: ["Supervised learning", "Model tuning (GridSearchCV)", "PCA", "k-means clustering", "Feature engineering", "Information retrieval metrics"] },
    { group: "Languages & libraries", items: ["Python", "PyTorch", "scikit-learn", "sentence-transformers", "pandas", "NumPy", "statsmodels", "Matplotlib", "seaborn", "Pydantic AI", "FastAPI", "Gradio", "Streamlit", "pytest"] },
    { group: "IT tools", items: ["ServiceNow ITSM", "Azure AD (Entra ID)", "Microsoft 365", "Windows support & imaging", "Service desk operations"] },
  ],

  // ── Projects ──────────────────────────────────────────────────────────────
  // AgentsVille and AI Ethics come from your master's skills record (approach steps from the skills
  // Udacity credited). Every other project is written from your submitted notebooks, code and reports.
  // Projects with `compact: true` appear in the smaller "Data analysis & statistics" list.
  projects: [
    {
      slug: "nasa-mission-rag",
      title: "NASA Mission Intelligence Chat",
      tagline: "A RAG chat system grounded in Apollo 11, Apollo 13 and Challenger mission records",
      category: "RAG & LLM Apps",
      context: "Nanodegree project · Generative AI",
      date: "Oct 2026",
      problem:
        "NASA's mission archives (flight plans, transcripts, technical reports) are huge and hard to search. The goal: let people ask questions in plain language and get answers that cite the source documents, without the model making things up.",
      methodology: [
        "Built an embedding pipeline: 12 source files split into 17,928 overlapping chunks (500 characters, 100 overlap), embedded with text-embedding-3-small in batches with retry handling, and stored in ChromaDB with mission and source metadata.",
        "Wrote a retrieval client with optional mission filtering and de-duplication, formatting passages as numbered sources so gpt-4o-mini can cite each one by its number.",
        "Added a RAGAS evaluator (response relevancy, faithfulness, context precision, plus BLEU and ROUGE) on an 8-question test set that includes out-of-scope questions, and a Streamlit chat app that shows scores per answer.",
        "Fixed weak retrieval with query expansion (searching with the question plus a hypothetical answer passage) and a stricter grounding prompt that makes the model label background knowledge.",
      ],
      technologies: ["Python", "OpenAI API", "ChromaDB", "RAGAS", "Streamlit", "Embeddings"],
      outcomes: [
        "Faithfulness rose from 0.52 to 0.78, context precision from 0.60 to 0.80 and response relevancy from 0.67 to 0.76.",
        "Reported honestly that BLEU and ROUGE fell slightly: better-grounded answers didn't match the reference wording more closely.",
        "Debugged a RAGAS 0.4.3 import incompatibility and API rate limiting during indexing.",
      ],
      metric: { value: "0.78", label: "faithfulness (baseline 0.52)" },
      links: { repo: "https://github.com/Pascal831/egbenda-portfolio/tree/main/projects/nasa-mission-rag" },
      featured: true,
      image: "/images/projects/nasa-mission-rag.jpg",
      imageAlt: "The NASA mission chat app answering who flew on Apollo 13, citing its source, with live RAGAS scores in the sidebar",
    },
    {
      slug: "omnitrainer",
      title: "OmniTrainer",
      tagline: "A multimodal customer service trainer with AI moderation on every message",
      category: "Multimodal AI",
      context: "Nanodegree project · Generative AI",
      date: "Oct 2026",
      problem:
        "Customer service trainees need realistic practice, and every message, image, video or audio clip they send must be checked for PII and unprofessional content before it reaches the AI.",
      methodology: [
        "Built an AI customer (Gemini via Pydantic AI) that plays a frustrated buyer and calms down only if the trainee stays polite and professional.",
        "Built four moderation agents (text, image, video, audio) that return validated Pydantic results flagging PII, unfriendly or unprofessional tone, disturbing or low-quality media, plus a rationale and an audio transcription.",
        "Served the moderators through a FastAPI backend with a Gradio chat front end that blocks flagged content before it is sent.",
        "Added observability by tracing LLM calls and media with OpenTelemetry and Arize Phoenix, and wrote automated evaluations per modality.",
      ],
      technologies: ["Python", "Pydantic AI", "Gemini", "FastAPI", "Gradio", "Arize Phoenix", "OpenTelemetry", "pytest"],
      outcomes: [
        "All 45 unit tests passed, covering every agent, the result schemas and the Gradio app (including blocking flagged content).",
        "The text moderation evaluation passed 100% of its assertions, correctly flagging PII in one case and an unfriendly, unprofessional reply in another.",
      ],
      links: { repo: "https://github.com/Pascal831/egbenda-portfolio/tree/main/projects/omnitrainer" },
    },
    {
      slug: "teaching-llm-to-count",
      title: "Teaching an LLM to Count",
      tagline: "Reinforcement learning (GRPO) with LoRA to teach a 3B model step-by-step reasoning",
      category: "LLM Fine-Tuning",
      context: "Nanodegree project · Generative AI",
      date: "Sep 2026",
      problem:
        "LLMs are surprisingly bad at questions like \"How many r's are in strawberry?\" because they don't see individual letters. The task: teach Qwen 2.5 3B Instruct to spell the word out and count step by step.",
      methodology: [
        "Tried prompt engineering first, then built a letter-counting dataset.",
        "Designed five reward functions (numbering, spelling, counting, output format and correct answer) to shape the model's reasoning.",
        "Fine-tuned with GRPO and LoRA adapters (rank 64) using Unsloth and TRL on a single T4 GPU, starting with short runs before a 100-step run.",
        "Diagnosed a noisy first run and doubled gradient accumulation to stabilize training, then checked the model hadn't forgotten basic facts.",
      ],
      technologies: ["Python", "Unsloth", "TRL (GRPO)", "LoRA / PEFT", "Qwen 2.5 3B", "PyTorch"],
      outcomes: [
        "During training, the correct-answer rate rose from about 64% in the first 20 steps to about 90% in the last 20.",
        "Doubling gradient accumulation halved step-to-step reward variance (standard deviation 0.48 to 0.24) without using more GPU memory.",
      ],
      metric: { value: "~90%", label: "correct answers in training (from ~64%)" },
      links: { repo: "https://github.com/Pascal831/egbenda-portfolio/tree/main/projects/teaching-llm-to-count" },
    },
    {
      slug: "paper-company-sales-team",
      title: "Multi-Agent Sales Team for a Paper Company",
      tagline: "Capstone: five agents that check stock, reorder from suppliers, quote, sell and reply to customers",
      category: "Agentic AI",
      date: "Dec 2026",
      context: "Nanodegree capstone · Agentic AI",
      problem:
        "Beaver's Choice, a paper supplier, answers every customer request by hand: checking stock, reordering from suppliers, pricing the order and recording the sale. The goal was a team of at most five agents that does this end to end, keeps the books exact, never promises a delivery it can't make, and explains every declined item to the customer.",
      methodology: [
        "Designed five agents with no overlapping duties on smolagents and gpt-4o-mini: an Orchestrator that delegates in a fixed order, Inventory, Quoting and Sales agents, and a Business Advisor that reviews the business after the last request.",
        "Let the LLMs decide which step to run and explain the outcome, while the tools hold the business rules (catalog mapping, stock, supplier lead times, discounts, transactions). Early tests showed the model mistyped item names and miscounted totals, so prices, stock and cash are computed in code.",
        "Shared structured order data between agents through a per-request \"blackboard\" instead of re-typed numbers, and made the sale and restock tools idempotent, with a fallback that completes any step an agent skips so the database stays consistent.",
        "Encoded the rules: bulk discounts of 5%, 10% and 15% from 500, 1,000 and 5,000 units; restocks only if the supplier arrives before the customer's deadline and cash stays above a $5,000 reserve.",
      ],
      technologies: ["Python", "smolagents", "OpenAI API", "Multi-agent orchestration", "Tool calling", "SQLite / SQLAlchemy", "pandas"],
      outcomes: [
        "Processed all 20 sample requests: 17 changed the cash balance, 3 orders were fully filled, 14 partly filled and 3 declined, each declined item with a specific reason.",
        "Recorded $12,756 in sales; total assets rose from $50,000 to $53,648, and every quoted total matched the cash change in the results file.",
        "Declined orders that a restock couldn't meet in time (a 7-day restock against a 3-day deadline) instead of promising a late delivery, and the Business Advisor recommended more A4 stock and a wider range from the run's own data.",
      ],
      metric: { value: "17 / 20", label: "customer requests turned into sales" },
      links: { repo: "https://github.com/Pascal831/egbenda-portfolio/tree/main/projects/paper-company-sales-team" },
    },
    {
      slug: "udaplay-research-agent",
      title: "UdaPlay: AI Research Agent for Video Games",
      tagline: "An agent that answers from its own game database, checks whether that's enough, and searches the web when it isn't",
      category: "Agentic AI",
      date: "Dec 2026",
      context: "Nanodegree project · Agentic AI",
      problem:
        "A research assistant for the video game industry has to answer questions about release dates, platforms and publishers accurately. A local knowledge base is fast and trustworthy but limited, and the web covers everything but is noisy. The goal was an agent that uses its own data first, recognizes when that data can't answer the question, and only then searches the web, citing its source either way.",
      methodology: [
        "Built the offline RAG layer: indexed 15 game records (name, platform, genre, publisher, year, description) into a persistent ChromaDB collection with OpenAI embeddings, folding every field into the indexed text so searches by publisher or genre also match.",
        "Wrote three tools: retrieve_game for semantic search, evaluate_retrieval, an LLM-as-judge that returns a structured Pydantic verdict (useful, reason, confidence), and game_web_search on the Tavily API with source URLs.",
        "Built a tool-calling agent on gpt-4o-mini with per-session conversation state, instructed to always retrieve and evaluate before searching the web, and to rewrite follow-ups like \"Who published it?\" into standalone queries.",
        "Returned a structured answer for every question (answer, sources, confidence, tools used), and rebuilt the same process as an explicit state machine whose branch after evaluation is decided in code, so the fallback is guaranteed.",
      ],
      technologies: ["Python", "OpenAI API", "ChromaDB", "RAG", "Tool calling", "LLM-as-judge evaluation", "Tavily web search", "Pydantic", "State machines"],
      outcomes: [
        "All five test questions took the right path: the three covered by the database (including a follow-up that only makes sense with conversation history) were answered from it, and the two it couldn't answer fell back to the web.",
        "The judge correctly rejected near misses, such as other PlayStation 5 games returned for a Mortal Kombat X question, instead of letting the agent answer from the wrong records.",
        "Answers from the local database cost about 3,000 tokens; the web fallback about 5,500, so checking local data first keeps most questions cheaper.",
      ],
      metric: { value: "5 / 5", label: "test questions routed to the right source" },
      links: { repo: "https://github.com/Pascal831/egbenda-portfolio/tree/main/projects/udaplay-research-agent" },
    },
    {
      slug: "agentic-project-management",
      title: "AI-Powered Agentic Workflow for Project Management",
      tagline: "A team of AI agents that turns a product spec into user stories, features and engineering tasks",
      category: "Agentic AI",
      date: "Dec 2026",
      context: "Nanodegree project · Agentic AI",
      problem:
        "Turning a product spec into a development plan is slow, repetitive work for a technical project manager: write the user stories, group them into features, then break them into engineering tasks. The goal was a reusable library of AI agents, and a general-purpose workflow built from it, that produces that plan for any product, piloted on an Email Router that triages customer support email.",
      methodology: [
        "Built a library of seven reusable agent classes in Python on the OpenAI API: direct prompting, persona prompting, knowledge-augmented prompting, RAG over embedded text chunks, an evaluation agent, an embedding-based routing agent and an action-planning agent, each tested with its own script and recorded output.",
        "Assembled them into a workflow: the action-planning agent breaks the project manager's request into steps, and the routing agent sends each step to the closest-matching team (Product Manager, Program Manager or Development Engineer) by embedding similarity.",
        "Gave every team a worker agent and an evaluator agent with strict format criteria; the evaluator rejects weak answers and writes correction instructions, for up to ten rounds per step.",
        "Passed each team's approved output forward as context, so features are built from the real user stories and tasks reference them, then assembled the results into one consolidated plan.",
      ],
      technologies: ["Python", "OpenAI API", "Multi-agent systems", "Embeddings", "RAG", "LLM-as-judge evaluation", "Prompt engineering"],
      outcomes: [
        "The workflow ran all six planned steps, and every team's output was approved by its evaluator, five of them on the first round.",
        "Produced a consolidated plan for the Email Router: 8 user stories, 5 product features and 12 engineering tasks with acceptance criteria, effort estimates and dependencies.",
        "Rewrote the routing descriptions after finding that embedding similarity ignores negation (\"does not write stories\" still matches \"stories\"), so each team's description leans only on its own key term.",
      ],
      metric: { value: "8 · 5 · 12", label: "stories, features and tasks generated" },
      links: { repo: "https://github.com/Pascal831/egbenda-portfolio/tree/main/projects/agentic-project-management" },
    },
    {
      slug: "agentsville-trip-planner",
      title: "AgentsVille Trip Planner",
      tagline: "An agent that plans a trip, checks its own work, and revises it from feedback",
      category: "Agentic AI",
      date: "Nov 2026",
      context: "Nanodegree project · Agentic AI",
      problem:
        "Two travelers with different interests, a $130 budget and three days in AgentsVille. A single LLM prompt can write a plausible itinerary, but it will happily invent events, miscount costs or book an outdoor show in the rain. The goal was an assistant whose plan is grounded in real event and weather data, and that can prove it meets every constraint.",
      methodology: [
        "Captured the trip request as a validated Pydantic model (travelers, interests, dates, budget), and pulled weather and event listings for each day from the course's simulated APIs.",
        "Built a planning agent with role-based prompting and chain-of-thought that returns a structured TravelPlan (days, activities, weather, total cost) instead of free text.",
        "Wrote seven evaluation functions: dates match the request, the total cost is correct and within budget, every event exists in the real listings, each traveler's interests are covered, activities suit the weather, and traveler feedback is applied.",
        "Built a ReAct revision agent (think, act, observe) with tools for arithmetic, looking up events by date, running the evals and returning a final answer, so it revises the plan until the checks pass and the traveler's request for at least two activities a day is met.",
      ],
      technologies: ["Python", "OpenAI API", "Pydantic", "ReAct", "Chain-of-thought", "Tool calling", "Agent evaluation"],
      outcomes: [
        "The revised itinerary passed all seven evaluation checks, including the budget, weather and traveler-feedback checks.",
        "The agent grounds every activity in the event listings and uses a calculator tool for costs, instead of trusting the model's arithmetic.",
        "Ends with a short narrated summary of the trip, generated with text-to-speech.",
      ],
      metric: { value: "7/7", label: "evaluation checks passed" },
      links: { repo: "https://github.com/Pascal831/egbenda-portfolio/tree/main/projects/agentsville-trip-planner" },
      featured: true,
    },
    {
      slug: "ai-ethics-budget-prediction",
      title: "AI Ethics for Personalized Budget Prediction",
      tagline: "A fairness and risk review of a personal budgeting model",
      category: "Responsible AI",
      date: "Oct 2026",
      context: "Master's project · Udacity × Woolf",
      problem: "A model that predicts personal budgets can quietly treat some groups of users worse than others. Before a model like this is used, someone has to check it for bias, weigh its risks and document its limits.",
      methodology: [
        "Analyzed the data and model to detect bias, and assessed the model's fairness.",
        "Applied bias mitigation and ran an AI risk assessment with an ethical risk management plan.",
        "Documented the model in a model card and presented findings with carefully chosen, honest charts.",
      ],
      technologies: ["Bias detection", "Fairness assessment", "Model cards", "Data visualization", "AI risk assessment"],
      outcomes: ["Delivered a full responsible-AI review: bias analysis, mitigation, an AI risk assessment with an ethical risk management plan, and a model card.", "Practised presenting fairness findings honestly, with charts chosen not to overstate or hide differences between groups."],
      links: {},
    },
    {
      slug: "transformer-semantic-retrieval",
      title: "Transformer-Based Q&A Retrieval",
      tagline: "Comparing keyword, Word2Vec and transformer search as the retrieval layer of a RAG system",
      category: "NLP & Retrieval",
      context: "Nanodegree project · Deep Learning",
      problem:
        "Question-answering and RAG systems are only as good as the documents they retrieve. The task: build and compare three retrieval approaches on 2,000 Natural Questions queries over a 2,440-document corpus (BEIR), and show where each one breaks.",
      methodology: [
        "Built three retrievers as tested Python modules: BM25 keyword search, Word2Vec static embeddings, and transformer embeddings (all-MiniLM-L6-v2) ranked by cosine similarity.",
        "Wrote an evaluator for standard IR metrics (Recall@k, Precision@5, MRR) and unit tests for every retriever and the evaluator.",
        "Tuned Word2Vec with a randomized search over vector size, window, minimum count, skip-gram versus CBOW, and epochs.",
        "Built a Streamlit demo that compares the retrievers side by side and generates answers with an OpenAI model (RAG).",
      ],
      technologies: ["Python", "sentence-transformers", "rank-bm25", "gensim", "Streamlit", "OpenAI API", "pytest"],
      outcomes: [
        "Transformer retrieval reached an MRR of 0.904 and Recall@5 of 0.930, against BM25's 0.674 and 0.727.",
        "Tuning lifted Word2Vec's MRR from 0.02 to 0.62, showing how sensitive static embeddings are to configuration on a small corpus.",
      ],
      metric: { value: "0.90", label: "MRR (keyword search: 0.67)" },
      links: { repo: "https://github.com/Pascal831/egbenda-portfolio/tree/main/projects/transformer-semantic-retrieval" },
    },
    {
      slug: "handwritten-captcha-generator",
      title: "Synthetic Handwriting for CAPTCHAs",
      tagline: "A conditional GAN and a diffusion model, compared head to head",
      category: "Generative AI",
      context: "Nanodegree project · Deep Learning",
      problem:
        "A CAPTCHA system needs an endless supply of handwritten digits that are clearly the digit requested. The task: build and compare two conditional generative models trained on MNIST and recommend one.",
      methodology: [
        "Diagnosed the starter cGAN's total per-class mode collapse (every sample of a digit identical; FID 231.56), and showed numerically why a minibatch standard-deviation layer did not fix it.",
        "Rebuilt the cGAN with a DCGAN-style convolutional generator and discriminator, added a mode-seeking loss (Mao et al., 2019) and one-sided label smoothing.",
        "Trained a conditional diffusion model with a U-Net (residual blocks, timestep embeddings) and a linear noise schedule.",
        "Evaluated on 1,000 samples per model: FID, intra-class diversity, a label-agreement test using a classifier trained on real digits, and a train-on-synthetic, test-on-real classifier.",
      ],
      technologies: ["Python", "PyTorch", "GANs", "Diffusion models", "torch-fidelity (FID)", "MNIST"],
      outcomes: [
        "The rebuilt cGAN cut FID from 231.56 to 32.82 and raised intra-class diversity from 2.25 to 17.79 (real MNIST: 16.97).",
        "Recommended the cGAN: 98.4% of its digits match the requested label (diffusion: 75.4%), a classifier trained on its output scored 93.9% on real digits (diffusion: 89.3%), and it needs 1 network evaluation per image instead of 200.",
      ],
      metric: { value: "98.4%", label: "of digits match the requested label" },
      links: { repo: "https://github.com/Pascal831/egbenda-portfolio/tree/main/projects/handwritten-captcha-generator" },
    },
    {
      slug: "diabetes-risk-prediction",
      title: "Diabetes Risk Prediction",
      tagline: "A PyTorch neural network to help prioritize patients for diabetes testing",
      category: "Deep Learning",
      context: "Nanodegree project · Deep Learning",
      problem:
        "Healthcare providers need to decide who gets a diagnostic test. Using a balanced subset of the CDC Diabetes Health Indicators data (50,000 patients, 21 features), the task was to predict diabetes risk, where missing a diabetic patient costs far more than an extra test.",
      methodology: [
        "Explored the data, then split it 60/20/20 into training, validation and test sets and standardized the features.",
        "Built a multilayer perceptron in PyTorch (21 → 64 → 32 → 1, 3,521 parameters) with a custom training loop and loss curves to diagnose overfitting.",
        "Chose recall as the key metric, and used the ROC curve to find thresholds for 80%, 85% and 90% recall.",
        "Ran tracked experiments on dropout, learning rate and architecture, with a same-length control run so each comparison was fair.",
      ],
      technologies: ["Python", "PyTorch", "scikit-learn", "pandas", "Matplotlib"],
      outcomes: [
        "Dropout (0.5) raised recall from 74.0% to 80.4% and ROC-AUC from 0.796 to 0.825, cutting missed diabetic patients on the test set from 1,299 to 979.",
        "Framed the model as a pre-screening tool, and flagged that income and education correlate with the outcome as a fairness risk if it allocates scarce testing.",
      ],
      metric: { value: "80.4%", label: "recall (baseline: 74.0%)" },
      links: { repo: "https://github.com/Pascal831/egbenda-portfolio/tree/main/projects/diabetes-risk-prediction" },
    },
    {
      slug: "landmark-classification",
      title: "Landmark Classification & Tagging",
      tagline: "Recognizing 50 world landmarks so photos without GPS data can still be tagged",
      category: "Deep Learning",
      context: "Nanodegree project · Deep Learning",
      problem:
        "Photo services use location to suggest tags and organize photos, but many uploads have no location data. The task: infer the location by recognizing which of 50 landmarks a photo shows, and package the model in an app.",
      methodology: [
        "Built a data pipeline with augmentation, and a CNN from scratch (convolutional blocks with batch normalization, dropout), trained for 80 epochs with Adam and ReduceLROnPlateau.",
        "Applied transfer learning: froze an ImageNet-pretrained ResNet18 and trained a new 50-class head, since about 5,000 training images is too few to learn visual features from scratch.",
        "Exported the model with TorchScript and built a small app that takes an uploaded photo and shows the top-5 predicted landmarks with confidence scores.",
        "Validated the code with the project's pytest suite.",
      ],
      technologies: ["Python", "PyTorch", "torchvision", "ResNet18", "TorchScript", "pytest"],
      outcomes: [
        "The CNN from scratch reached 69% test accuracy (868 of 1,250 images); transfer learning reached 71% (894 of 1,250).",
        "In the app, wrong top-1 answers usually still had the right landmark in the top 5, with alternatives from the same visual category.",
      ],
      metric: { value: "71%", label: "test accuracy across 50 landmarks" },
      links: { repo: "https://github.com/Pascal831/egbenda-portfolio/tree/main/projects/landmark-classification" },
    },
    {
      slug: "cifar10-image-classifier",
      title: "CIFAR-10 Image Classifier",
      tagline: "A PyTorch CNN that answers a build-or-buy question for an image recognition system",
      category: "Deep Learning",
      context: "Nanodegree project · Introduction to Machine Learning with PyTorch",
      problem:
        "A company had to decide whether to buy a vendor's image classifier, which claimed 70% accuracy, or build its own. The task: design a neural network for the CIFAR-10 benchmark (10 object classes) and make a recommendation from the results.",
      methodology: [
        "Built a VGG-style convolutional network in PyTorch: three convolutional blocks (64 → 128 → 256 channels) with batch normalization, then global average pooling and dropout, for about 1.15 million parameters.",
        "Used data augmentation (random crops with 4-pixel padding and horizontal flips) and a 45,000 / 5,000 train-validation split, keeping the test set untouched for the final evaluation.",
        "Trained for 30 epochs with SGD (Nesterov momentum, weight decay 5e-4) and a cosine-annealing learning rate, restoring the best validation weights before testing.",
        "Measured per-class accuracy to see which classes the model confuses, then wrote a build-versus-buy recommendation.",
      ],
      technologies: ["Python", "PyTorch", "torchvision", "CNNs", "NumPy", "Matplotlib"],
      outcomes: [
        "91.62% accuracy on the 10,000-image test set, against the vendor's 70%: classification errors fell from 30% to 8.38%.",
        "Validation (92.14%) and test (91.62%) accuracy were within half a point, showing the model generalizes well.",
        "Recommended building in-house, noting that weaker classes (cat 83.7%, bird 87.1%) and real-world conditions would need further work before production.",
      ],
      metric: { value: "91.6%", label: "test accuracy (vendor: 70%)" },
      links: { repo: "https://github.com/Pascal831/egbenda-portfolio/tree/main/projects/cifar10-image-classifier" },
    },
    {
      slug: "identify-customer-segments",
      title: "Identify Customer Segments",
      tagline: "Unsupervised learning to find who a mail-order company's customers really are",
      category: "Unsupervised Learning",
      context: "Nanodegree project · Introduction to Machine Learning with PyTorch",
      problem:
        "A German mail-order company wanted to know which parts of the population make up its core customer base, so it could target marketing where returns are highest. The data was real demographic data from Bertelsmann Arvato: 891,221 people and 85 features, plus 191,652 customers.",
      methodology: [
        "Assessed and cleaned the data: converted coded unknowns to missing values, dropped 6 columns above 20% missing, set aside rows with heavy missingness, re-encoded categorical features and engineered new features from mixed-type columns.",
        "Packaged the cleaning in a reusable function, then imputed (most frequent value) and standardized the features.",
        "Reduced 64 features to 30 principal components with PCA, keeping 87.96% of the variance, and interpreted what the top components represent.",
        "Clustered the population into 12 segments with k-means, then mapped the customers onto the same segments using the already-fitted models.",
      ],
      technologies: ["Python", "pandas", "scikit-learn", "PCA", "k-means", "Matplotlib"],
      outcomes: [
        "Found a core segment that is 6.4% of the population but 22.9% of customers (3.6× overrepresented): older, more affluent, settled suburban homeowners.",
        "Identified segments where the company is heavily underrepresented (one at 9.2% of the population but 0.7% of customers), showing where marketing spend is least likely to pay off.",
      ],
      metric: { value: "3.6×", label: "how over-represented the core customer group is" },
      links: { repo: "https://github.com/Pascal831/egbenda-portfolio/tree/main/projects/identify-customer-segments" },
    },
    {
      slug: "finding-donors-charityml",
      title: "Finding Donors for CharityML",
      tagline: "Supervised learning to help a charity target likely donors",
      category: "Supervised Learning",
      context: "Nanodegree project · Introduction to Machine Learning with PyTorch",
      problem:
        "A charity wanted to focus its outreach on people likely to donate. Using 1994 U.S. Census data (45,222 records), the goal was to predict whether a person earns more than $50,000 a year, with an emphasis on precision so outreach isn't wasted.",
      methodology: [
        "Prepared the data: log-transformed skewed features, scaled numerical features with MinMaxScaler and one-hot encoded categories, giving 103 features.",
        "Compared Gaussian Naive Bayes, Logistic Regression and AdaBoost against a naive baseline, using the F₀.₅ score to weight precision.",
        "Tuned AdaBoost with GridSearchCV, then examined feature importance and tested a model trained on only the top 5 features.",
        "Explained the chosen model and its trade-offs in plain language for a non-technical audience.",
      ],
      technologies: ["Python", "scikit-learn", "pandas", "NumPy", "AdaBoost", "GridSearchCV"],
      outcomes: [
        "Tuned AdaBoost reached 86.63% accuracy and an F₀.₅ score of 0.7425, against a naive baseline of 0.2917.",
        "The top 5 features carried about 54% of the model's importance; a 5-feature model kept an F₀.₅ of 0.6973, a useful option if compute is constrained.",
      ],
      metric: { value: "0.29 → 0.74", label: "donor-targeting score (F0.5)" },
      links: { repo: "https://github.com/Pascal831/egbenda-portfolio/tree/main/projects/finding-donors-charityml" },
    },
    {
      slug: "ab-test-analysis",
      title: "A/B Test: New Landing Page",
      tagline: "Deciding whether to ship a new page from a 69,889-visit experiment",
      category: "Statistics",
      context: "Nanodegree project · Statistics for Data Analysis",
      compact: true,
      problem:
        "A company ran an A/B test of a new landing page across the U.S., U.K. and Canada and needed a ship-or-don't recommendation it could trust.",
      methodology: [
        "Checked the experiment setup: 35,211 treatment and 34,678 control visits, randomized at first visit.",
        "Measured the lift with a 500-iteration simulation under the null hypothesis and a 95% confidence interval.",
        "Confirmed the result with a logistic regression controlling for country, and checked each market separately.",
      ],
      technologies: ["Python", "pandas", "statsmodels", "Hypothesis testing", "Logistic regression"],
      outcomes: [
        "Conversion rose from 10.53% to 15.53% (+5.01 points, 95% CI +4.5 to +5.5), consistent in all three markets.",
        "Recommended shipping, with conditions: confirm test duration (the data had no timestamps), monitor by market for 2–4 weeks, and watch retention and revenue.",
      ],
      metric: { value: "+5.0 pts", label: "conversion lift" },
      links: { repo: "https://github.com/Pascal831/egbenda-portfolio/tree/main/projects/ab-test-analysis" },
    },
    {
      slug: "salary-regression",
      title: "Salary Modeling with Linear Regression",
      tagline: "What experience, education and job title are each worth in pay",
      category: "Statistics",
      context: "Nanodegree project · Statistics for Data Analysis",
      compact: true,
      problem: "Explain what drives salary in a dataset of 375 employees, and put a dollar value with a confidence interval on each factor.",
      methodology: [
        "Cleaned the data (2 fully blank rows dropped; a likely data-entry error flagged rather than silently removed) and explored each feature against salary.",
        "Fit an OLS model with statsmodels, removed three non-significant job-title flags, and checked multicollinearity (all VIFs below 2.5).",
        "Checked residuals for normality and heteroscedasticity and documented the limits of the model.",
      ],
      technologies: ["Python", "pandas", "statsmodels", "OLS regression"],
      outcomes: [
        "The reduced model explains 91.4% of salary variation, with a typical prediction miss of about $14,200.",
        "Each year of experience is worth about $5,104 (95% CI $4,756–$5,453); a PhD adds about $23,081 over a bachelor's.",
      ],
      metric: { value: "R² 0.91", label: "variance explained" },
      links: { repo: "https://github.com/Pascal831/egbenda-portfolio/tree/main/projects/salary-regression" },
    },
    {
      slug: "energy-emissions-wrangling",
      title: "Clean Electricity vs. CO₂ Emissions",
      tagline: "Wrangling two Our World in Data sources to test a climate-policy assumption",
      category: "Data Analysis",
      context: "Nanodegree project · Data Analyst",
      compact: true,
      problem:
        "Do countries that generate more electricity from low-carbon sources emit less CO₂ per person, once energy use is taken into account? And how far has the world's electricity mix really shifted since 2000?",
      methodology: [
        "Gathered two datasets two ways (manual download and a programmatic HTTP request): 23,377 energy rows and 50,411 emissions rows.",
        "Documented and fixed 4 quality and 3 tidiness issues: partial recent years, mismatched entities, aggregates mixed with countries, and source columns that were really values (reshaped with melt).",
        "Merged into one tidy country-year table (201 countries) and stored raw and cleaned versions in CSV and SQLite.",
      ],
      technologies: ["Python", "pandas", "requests", "SQLite", "Matplotlib", "seaborn"],
      outcomes: [
        "Across countries the link is weak (r ≈ −0.19); within each country over time it roughly doubles (r ≈ −0.36). How much energy a population uses matters more than how it is generated.",
        "Wind and solar rose to about 13% of world generation since 2000, but the fossil share fell only about 4 points.",
      ],
      metric: { value: "201", label: "countries in the cleaned dataset" },
      links: { repo: "https://github.com/Pascal831/egbenda-portfolio/tree/main/projects/energy-emissions-wrangling" },
    },
    {
      slug: "bike-share-findings",
      title: "Bike-Share Rider Patterns",
      tagline: "How subscribers and casual riders use Ford GoBike, told as a data story",
      category: "Data Analysis",
      context: "Nanodegree project · Data Analyst",
      compact: true,
      problem: "Explore 183,412 Ford GoBike trips from February 2019 and explain how annual subscribers and casual customers use the system differently.",
      methodology: [
        "Cleaned 680 records with implausible durations or ages (0.37%).",
        "Explored the data with univariate, bivariate and multivariate charts, using a log scale for skewed trip durations and normalizing hourly activity within each rider type.",
        "Turned the findings into an explanatory slide presentation.",
      ],
      technologies: ["Python", "pandas", "Matplotlib", "seaborn", "Data storytelling"],
      outcomes: [
        "The system runs on commuters: weekday peaks at 8 AM and 5 PM, and subscribers make 89.3% of trips.",
        "Casual riders' trips are about 60% longer at the median (13.0 vs 8.2 minutes), but they share the commute peaks: a difference of degree, not kind.",
      ],
      metric: { value: "183k", label: "trips analyzed" },
      links: { repo: "https://github.com/Pascal831/egbenda-portfolio/tree/main/projects/bike-share-findings" },
    },
    {
      slug: "tmdb-movie-revenue",
      title: "What Drives Movie Revenue?",
      tagline: "Exploring budget, genre, runtime and ratings across 10,866 films",
      category: "Data Analysis",
      context: "Nanodegree project · Data Analyst",
      compact: true,
      problem: "Using TMDb data on 10,866 films (1960–2015), find which factors are associated with inflation-adjusted box office revenue.",
      methodology: [
        "Cleaned the data: treated zero budgets, revenues and runtimes as missing, removed a duplicate, and kept the inflation-adjusted financial columns.",
        "Explored revenue's skewed distribution on a log scale and analyzed budget, genre, runtime and ratings against revenue.",
        "Documented the limits, including that only 36% of films have both budget and revenue recorded.",
      ],
      technologies: ["Python", "pandas", "NumPy", "Matplotlib"],
      outcomes: [
        "Budget has a moderate association with revenue (r = 0.57), but bigger budgets widen the range of outcomes rather than guarantee a return.",
        "Animation, Adventure and Fantasy lead on revenue; audience rating has only a weak association with it.",
      ],
      metric: { value: "r = 0.57", label: "budget–revenue correlation" },
      links: { repo: "https://github.com/Pascal831/egbenda-portfolio/tree/main/projects/tmdb-movie-revenue" },
    },
    {
      slug: "basketball-probabilities",
      title: "Basketball Scoring Probabilities",
      tagline: "Binomial and Bayesian probability on 1,434 NBA shot attempts",
      category: "Statistics",
      context: "Nanodegree project · Statistics for Data Analysis",
      compact: true,
      problem: "Use one player's 2022–23 season shot log to answer probability questions about future and past shots, and test whether the binomial model's assumptions hold.",
      methodology: [
        "Calculated relative-frequency probabilities for makes, misses and shot types.",
        "Applied the binomial distribution to streak questions, and conditional probability and Bayes' theorem to what a made shot reveals.",
        "Assessed the assumptions of constant probability and independent shots against how games are really played.",
      ],
      technologies: ["Python", "Probability", "Binomial distribution", "Bayes' theorem"],
      outcomes: [
        "Twos convert better (57.72% vs 41.86%), but threes score more per attempt (1.26 vs 1.15 points).",
        "Given a made basket, Bayes' theorem moves the chance it was a three from 54.81% to 46.80%.",
      ],
      metric: { value: "1,434", label: "shots modeled" },
      links: { repo: "https://github.com/Pascal831/egbenda-portfolio/tree/main/projects/basketball-probabilities" },
    },
    {
      slug: "sleep-health-statistics",
      title: "Sleep Health & Lifestyle Statistics",
      tagline: "Descriptive statistics on 374 respondents, explained plainly",
      category: "Statistics",
      context: "Nanodegree project · Statistics for Data Analysis",
      compact: true,
      problem: "Describe a sleep health and lifestyle dataset (374 respondents, 13 variables) and explain what its center, spread, shape and outliers say.",
      methodology: [
        "Classified variable types (continuous, discrete, ordinal, nominal).",
        "Computed measures of center and spread, including variance, standard deviation and IQR, and examined distribution shape.",
        "Identified outliers with the 1.5 × IQR rule and judged them in context.",
      ],
      technologies: ["Python", "pandas", "Descriptive statistics"],
      outcomes: [
        "Showed why the IQR (2,400 steps) is a more honest summary of daily steps than the 7,000-step range.",
        "Flagged 15 heart-rate outliers as artifacts of a narrow IQR, not clinically unusual readings.",
      ],
      metric: { value: "374", label: "respondents profiled" },
      links: { repo: "https://github.com/Pascal831/egbenda-portfolio/tree/main/projects/sleep-health-statistics" },
    },
  ] satisfies Project[] as Project[],

  // ── Experience & education ───────────────────────────────────────────────
  experience: [
    {
      role: "IT Support Technician (Field Service Operations)",
      company: "Acadia Healthcare",
      location: "St. Paul, MN",
      start: "Jan 2025",
      end: "Present",
      summary: "First-level support for healthcare staff, by ticket, phone, chat and email, across Windows desktops, laptops and peripherals.",
      highlights: [
        "Resolve a wide range of hardware, software and operational issues while prioritizing a high-volume service queue.",
        "Manage user access, MFA and identity in Azure AD (Entra ID), and explain technical steps in plain language to non-technical staff.",
        "Document and track incidents in ServiceNow to resolve them within SLA, and keep the team knowledge base current with resolutions and job aids.",
        "Help test and deploy new applications.",
      ],
      stack: ["ServiceNow", "Azure AD (Entra ID)", "Microsoft 365", "Windows"],
    },
    {
      role: "IT Service Operations Lead",
      company: "National Communications Authority",
      location: "Sierra Leone",
      start: "2021",
      end: "2024",
      summary: "Led IT service desk operations for Sierra Leone's telecoms regulator (the national equivalent of the FCC).",
      highlights: [
        "Reduced service disruptions by 25% through root cause analysis.",
        "Tracked and documented service issues to resolve them in line with agency KPIs, escalating unresolved issues to higher-level teams.",
        "Communicated technical findings in plain language to non-technical government stakeholders.",
      ],
      stack: [],
    },
    {
      role: "IT Deployment & Support Lead",
      company: "Directorate of Science, Technology & Innovation",
      location: "Sierra Leone",
      start: "2018",
      end: "2020",
      summary: "National technology agency under the Ministry of Communication, Technology & Innovation.",
      highlights: [
        "Supported application deployment and acceptance testing across various remote office locations.",
        "Ran integration testing for new systems and documented results for IT leadership.",
        "Created job aids and knowledge base articles to support end users during system rollouts.",
      ],
      stack: [],
    },
    {
      role: "Help Desk Team Lead",
      company: "Sierra Leone Ports Authority",
      location: "Sierra Leone",
      start: "2018",
      end: "2018",
      summary: "Tier 2/3 support for more than 500 users.",
      highlights: [
        "Supported the Office 365 migration and user onboarding.",
        "Trained end users on new applications and maintained SOP documentation for the service desk.",
      ],
      stack: ["Office 365"],
    },
    {
      role: "IT Service Team Lead",
      company: "Socfin Agricultural Company",
      location: "Sierra Leone",
      start: "2016",
      end: "2018",
      summary: "Directed IT support operations for 300+ users across multiple sites.",
      highlights: ["Reduced mean time to repair (MTTR) through SOP documentation and structured troubleshooting workflows."],
      stack: [],
    },
  ] satisfies Experience[] as Experience[],

  education: [
    {
      degree: "Master's degree in Artificial Intelligence (in progress)",
      school: "Udacity × Woolf",
    },
    {
      degree: "M.Sc. in Information Technology (First Class)",
      school: "University of Madras, Chennai, India",
      end: "2012",
      details: "Studied through the Pan-African e-Network Project.",
    },
    {
      degree: "B.Eng. (Hons) in Electrical and Electronic Engineering",
      school: "Fourah Bay College, University of Sierra Leone",
      end: "2007",
    },
  ] satisfies Education[] as Education[],

  // ── Credentials ───────────────────────────────────────────────────────────
  certifications: [
    {
      name: "Agentic AI Nanodegree",
      issuer: "Udacity",
      date: "Dec 2026",
      href: "https://www.udacity.com/certificate/e/6c3306e6-eb4e-11f1-b56b-b37211962875",
      track: "AI & data",
    },
    {
      name: "Ethics in AI (AI Master's Program)",
      issuer: "Udacity",
      date: "Nov 2026",
      href: "https://www.udacity.com/certificate/e/599affee-c8ed-11f1-8c36-a33a1f798167",
      track: "AI & data",
    },
    {
      name: "Statistics for Data Analysis Nanodegree",
      issuer: "Udacity",
      date: "Nov 2026",
      href: "https://www.udacity.com/certificate/e/f2f71e36-a2ee-11f1-adab-237ec599f186",
      track: "AI & data",
    },
    {
      name: "Generative AI Nanodegree",
      issuer: "Udacity",
      date: "Oct 2026",
      href: "https://www.udacity.com/certificate/e/af56ea5a-b5cf-11f1-8448-6b112815674e",
      track: "AI & data",
    },
    {
      name: "Deep Learning Nanodegree",
      issuer: "Udacity",
      date: "Sep 2026",
      href: "https://www.udacity.com/certificate/e/a8b07064-a14c-11f1-83d8-8b5889776f6a",
      track: "AI & data",
    },
    {
      name: "Introduction to Machine Learning with PyTorch Nanodegree",
      issuer: "Udacity",
      date: "Sep 2026",
      href: "https://www.udacity.com/certificate/e/7ebe4f1c-99ca-11f1-83c2-1fadfc8cc9bb",
      track: "AI & data",
    },
    {
      name: "Data Analyst Nanodegree",
      issuer: "Udacity",
      date: "Aug 2026",
      href: "https://www.udacity.com/certificate/e/aebce4f4-9ce9-11f1-b3d5-fb01f598fe8e",
      track: "AI & data",
    },
    { name: "CompTIA A+", issuer: "CompTIA", date: "Feb 2026", track: "IT & cloud" },
    { name: "CompTIA Security+", issuer: "CompTIA", date: "Jan 2026", track: "IT & cloud" },
    { name: "Microsoft Cybersecurity Analyst", issuer: "Microsoft", track: "IT & cloud" },
    { name: "ServiceNow Fundamentals", issuer: "ServiceNow", track: "IT & cloud" },
    { name: "Certified Wireless Technology Specialist (CWTS)", issuer: "CWNP", track: "IT & cloud" },
    {
      name: "AWS Cloud Architect Nanodegree",
      issuer: "Udacity",
      date: "Jun 2020",
      href: "https://confirm.udacity.com/GHCHDAFH",
      track: "IT & cloud",
    },
    {
      name: "Cloud DevOps Engineer Nanodegree",
      issuer: "Udacity",
      date: "Jun 2020",
      href: "https://confirm.udacity.com/FWGGUUHG",
      track: "IT & cloud",
    },
  ] satisfies Credential[] as Credential[],

  achievements: [
  ] satisfies Achievement[] as Achievement[],

  // ── Résumé & contact ──────────────────────────────────────────────────────
  /** Replace /public/resume.pdf with your own file (keep the same name or update this path). */
  resume: { href: "/resume.pdf", updated: "December 2026" },

  contact: {
    email: "pegbenda1@gmail.com",
    github: "https://github.com/Pascal831",
    /** Optional: calendar booking link (Cal.com, Calendly). Leave empty to hide. */
    calendar: "",
    pitch: "I'm looking for AI roles where an IT background and formal AI training both count. If that sounds like your team, I'd like to hear from you.",
  },

  // ── SEO ───────────────────────────────────────────────────────────────────
  seo: {
    title: "Pascal Egbenda — AI Practitioner: LLM Apps, RAG & Agents",
    description:
      "AI practitioner with 10 years in IT. Master's in AI (Udacity × Woolf). 22 evaluated projects in RAG, agents, LLM fine-tuning and deep learning, with code.",
  },
};

/** Projects shown on the home page, in order. */
export const featuredSlugs = ["nasa-mission-rag", "agentsville-trip-planner", "transformer-semantic-retrieval"];

/** Filter groups for the AI projects on /work (compact data projects are listed separately). */
export const projectGroups: Record<string, string[]> = {
  "LLM apps & agents": ["nasa-mission-rag", "omnitrainer", "teaching-llm-to-count", "paper-company-sales-team", "udaplay-research-agent", "agentic-project-management", "agentsville-trip-planner", "transformer-semantic-retrieval"],
  "Deep learning & vision": ["handwritten-captcha-generator", "diabetes-risk-prediction", "landmark-classification", "cifar10-image-classifier"],
  "Classic ML": ["identify-customer-segments", "finding-donors-charityml"],
  "Responsible AI": ["ai-ethics-budget-prediction"],
};

/** The date the site's content last changed; used in the sitemap. Bump it when you edit content. */
export const contentUpdated = "2026-12-16";

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.pascalegbenda.com").replace(/\/$/, "");

/** True when a string is still an unfilled [placeholder] or an empty value. */
export function isPlaceholder(value?: string | null): boolean {
  return !value || /\[[^\]]+\]/.test(value);
}
