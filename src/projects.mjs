const ai = "Artificial Intelligence",
  ml = "Machine Learning",
  gen = "Generative AI",
  data = "Data Science",
  web = "Web Applications";
export const filters = ["All", ai, ml, gen, data, web];
export const projects = [
  {
    id: "healixai",
    screen: "/img/web/healixai-screen.webp",
    screenAlt: "HealixAI landing page with links to the symptom assessment",
    title: "HealixAI",
    category: "Healthcare AI",
    status: "Educational prototype",
    featured: true,
    groups: [ai, ml, gen, web],
    study: "healixai",
    alt: "Silver DNA helix wrapping around the HealixAI emblem",
    summary:
      "I built a symptom assessment prototype that combines machine learning with conversational AI to explain health information in everyday language.",
    problem:
      "People describe symptoms in many ways, while a classifier expects a fixed vocabulary. A second challenge is evaluating the model when similar examples may appear in both training and test data.",
    solution:
      "I match user descriptions to known symptoms, encode them as features and run a support vector classifier. A Gemini assistant handles follow-up questions. The output is for education only and cannot diagnose a condition or replace medical care.",
    features: [
      "Natural language symptom matching and symptom-based assessment",
      "Educational explanations and severity information",
      "Conversational follow-up with Gemini and LangChain",
    ],
    research:
      "My NTPC 2026 presentation examined leakage-aware evaluation and feature-space analysis for symptom-based classification. The research focused on evaluation methods and made no claim of clinical validation.",
    tech: [
      "Python",
      "Flask",
      "Scikit-learn",
      "Support Vector Classification",
      "Gemini API",
      "LangChain",
      "Pandas",
    ],
    repo: "https://github.com/zahedshaikh-ai/HealixAI",
    live: "https://healixai.onrender.com/",
  },
  {
    id: "resq",
    title: "ResQ AI",
    category: "Disaster Response AI",
    status: "Prototype",
    groups: [ai, gen, web],
    image: "/img/web/resq.svg",
    alt: "Location beacon above a layered terrain map",
    summary:
      "I’m exploring how a map, incident reports and an AI assistant could help people understand local disaster information.",
    problem:
      "Incident updates, local conditions and preparedness information often appear in separate places, making it hard to see how they relate.",
    solution:
      "The Flask prototype brings together a Leaflet map, incident records and a Gemini chat route. The aim is to explore location-based preparedness guidance. It is an experimental interface with no emergency dispatch service.",
    features: [
      "Map interface and weather endpoint",
      "Incident reporting, search and status history in the prototype API",
      "Experimental AI assistance for disaster information",
    ],
    tech: ["Python", "Flask", "Gemini API", "Leaflet", "SQLite", "Pydantic"],
    repo: "https://github.com/zahedshaikh-ai/ResQ-AI",
  },
  {
    id: "zaelix",
    title: "Zaelix AI",
    category: "Agentic AI",
    status: "Concept",
    groups: [ai],
    image: "/img/web/zaelix.svg",
    alt: "Connected message nodes orbiting a central assistant",
    summary:
      "I’m exploring how an AI assistant could organise communication and automate routine follow-up tasks.",
    problem:
      "Keeping track of messages and deciding what needs a response can interrupt focused work.",
    solution:
      "I’m investigating how an agent could break a communication task into steps and leave the final decision with the user.",
    features: [
      "Organising incoming messages",
      "Planning multi-step tasks",
      "Keeping users in control of communication",
    ],
  },
  {
    id: "resume",
    screen: "/img/web/resume-screen.webp",
    screenAlt: "Job description and résumé upload fields",
    title: "AI Resume Ranking System",
    category: "Natural Language Processing",
    study: "resume-screener",
    groups: [ai, ml, web],
    alt: "Illustration of a stack of résumés and a ranking panel",
    summary:
      "I built a web app that compares multiple résumés with a job description and ranks them by textual relevance.",
    problem:
      "Comparing a batch of documents against the same description takes time, especially when the documents use different formats.",
    solution:
      "I extract the text from each upload and combine TF-IDF cosine similarity with BM25 to rank matches. The ranking measures wording overlap. A reviewer still needs to assess each person’s qualifications.",
    features: [
      "Multiple PDF, DOCX and plain text uploads",
      "Ranked results for one job description",
      "In-browser document previews",
    ],
    tech: [
      "Python",
      "Flask",
      "Scikit-learn",
      "TF-IDF",
      "Cosine Similarity",
      "BM25",
    ],
    repo: "https://github.com/zahedshaikh-ai/ai-resume-ranking",
    live: "https://ai-resume-ranking-gapy.onrender.com/",
  },
  {
    id: "fraud",
    screen: "/img/web/fraud-screen.webp",
    screenAlt: "FraudGuard message analysis form",
    title: "Fraud Message Detection System",
    category: "Machine Learning",
    study: "fraud-detection",
    groups: [ai, ml, web],
    alt: "Message analysis interface surrounded by message cards",
    summary:
      "I trained a text classifier to flag potentially fraudulent messages based on patterns in their wording.",
    problem:
      "Suspicious messages can resemble ordinary notifications. Reading a message alone may leave people uncertain about what to check.",
    solution:
      "I use TF-IDF to represent the text and logistic regression to classify it. Flask exposes the pipeline through a web form and a JSON endpoint. A label is a signal for review and cannot establish that a message is safe.",
    features: [
      "Single-message text analysis",
      "Reusable text classification pipeline",
      "Web interface and JSON response",
    ],
    tech: [
      "Python",
      "Flask",
      "Scikit-learn",
      "Natural Language Processing",
      "TF-IDF",
      "Logistic Regression",
    ],
    repo: "https://github.com/zahedshaikh-ai/Fraud-Detection-System",
    live: "https://fraud-detection-system-cmfk.onrender.com/",
  },
  {
    id: "customer",
    screen: "/img/web/customer-screen.webp",
    screenAlt:
      "Streamlit dashboard with feature selection, cluster count and a sample customer data preview",
    demoLabel: "Streamlit demo ↗",
    note: "The Streamlit demo may sleep between visits. Use its wake-up button and allow time for the app to load.",
    title: "Customer Segmentation",
    category: "Data Science",
    study: "customer-segmentation",
    groups: [ml, data, web],
    alt: "Customer segmentation dashboard showing a cluster plot",
    summary:
      "I built a Streamlit app that groups customers by spending patterns and demographic characteristics using K-Means clustering.",
    problem:
      "A single average can obscure groups of customers with different purchasing patterns. The groups also depend on which attributes an analyst chooses.",
    solution:
      "I let users select numeric features and adjust the cluster count, then plot the resulting groups so they can compare different choices.",
    features: [
      "Sample customer data or CSV upload",
      "Interactive feature selection and cluster count",
      "Scatter plot and CSV export of labelled groups",
    ],
    tech: [
      "Python",
      "Streamlit",
      "Pandas",
      "Scikit-learn",
      "K-Means Clustering",
    ],
    repo: "https://github.com/zahedshaikh-ai/Customer-Segmentation-with-K-Means",
    live: "https://segmentai.streamlit.app/",
  },
];
