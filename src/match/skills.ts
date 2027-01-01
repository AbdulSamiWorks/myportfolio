import type { PlaceId } from "./places.ts";

export interface Skill {
  id: string;
  name: string;
  /** How job posts write it: the inside of a regular expression, in any case. */
  words?: string;
  /** The same, but the capitals matter: "React" is a skill, "react quickly" is not. */
  exact?: string;
  /** Where it can be checked, each with a detail worth showing. Without this it is a gap. */
  proof?: Partial<Record<PlaceId, string>>;
}

/** After a language with a very short name there has to be a list, so "R&D" and "Go to" don't count. */
const IN_A_LIST = "(?=\\s*(?:[,/);.]|or\\b|and\\b|programming|developer|engineer|$))";

/**
 * Longer phrases that only look like a skill. They take their words out of the
 * text before the real skills are counted.
 */
export const NOT_SKILLS = {
  words: "american express|master(?:'s|’s|s)? (?:thesis|student)",
  exact: "React (?:quickly|fast|swiftly|well|to (?:changes?|changing|new|feedback|customers?|markets?|events?|incidents?|our|your|the))",
};

/**
 * What a job post can ask for. Every detail here is also on the site, in the code
 * or on a certificate. To add a skill, add a line; to claim one, give it proof.
 */
export const SKILLS: Skill[] = [
  // ---- AI
  { id: "llm", name: "LLMs", words: "large language models?|language models?|generative ai|gen ?ai|llms?", proof: { "text-to-design": "", "pak-law-ai": "GPT-4o mini", smaller: "GPT-4" } },
  { id: "rag", name: "RAG", words: "retrieval[- ]augmented(?: generation)?", exact: "RAG", proof: { "pak-law-ai": "", smaller: "" } },
  { id: "vector", name: "Vector databases", words: "vector ?(?:databases?|dbs?|stores?|search)|pinecone|qdrant|chroma(?:db)?|faiss|weaviate|milvus|pgvector", proof: { "pak-law-ai": "Qdrant" } },
  { id: "embeddings", name: "Embeddings", words: "embeddings?|semantic search", proof: { "pak-law-ai": "" } },
  { id: "langchain", name: "LangChain", words: "langchain", proof: { "pak-law-ai": "", smaller: "" } },
  { id: "evaluation", name: "Model evaluation", words: "evals?|(?:model|llm|ai|rag|agent) evaluations?|evaluat(?:e|es|ing|ion of)[, ]+(?:\\w+[, ]+){0,4}(?:models?|outputs?|llms?|answers?|quality)|benchmark(?:s|ing)?", proof: { "pak-law-ai": "750+ questions", "eye-disease": "3 models", sarcasm: "3 models" } },
  { id: "self-hosted", name: "Self-hosted models", words: "self[- ]host(?:ed|ing)?(?: (?:llms?|ai|ml))?(?: models?)?|open[- ](?:source|weights?) (?:llms?|models?)|ollama|llama ?\\d?|mistral", proof: { "text-to-design": "", "pak-law-ai": "Ollama" } },
  { id: "openai", name: "OpenAI models", words: "openai(?: apis?)?|chatgpt|gpt(?:-?\\d\\w*)?", proof: { "pak-law-ai": "GPT-4o mini", smaller: "GPT-4" } },
  { id: "prompts", name: "Prompt design", words: "prompt(?:ing| engineering| design| writing)|prompts", proof: { "text-to-design": "", "pak-law-ai": "" } },
  { id: "grounded", name: "Grounded answers", words: "hallucinat\\w+|guardrails?|grounding|grounded(?: answers?)?", proof: { "pak-law-ai": "names the section" } },
  { id: "images", name: "Image generation", words: "image generation|text[- ]to[- ]image|(?:stable )?diffusion(?: models?)?", proof: { "text-to-design": "in layers" } },
  { id: "chatbots", name: "Chatbots", words: "chat ?bots?|conversational (?:ai|agents?|systems?|interfaces?)|virtual assistants?|ai assistants?", proof: { "pak-law-ai": "English and Urdu", smaller: "" } },
  { id: "documents", name: "Document AI", words: "document(?:[- ]based)? (?:ai|q&a|understanding|intelligence|processing|analysis)", proof: { smaller: "DocumentGPT", "pak-law-ai": "reads acts from PDF" } },
  { id: "deployment", name: "Model deployment", words: "model (?:deployment|serving)|deploy(?:ing)? (?:\\w+ )?models?|models? (?:in|into|to) production", proof: { "text-to-design": "self-hosted" } },
  { id: "agents", name: "AI agents", words: "(?:ai|llm|autonomous) agents?|agentic(?: ai| workflows?| systems?)?|multi[- ]agents?(?: systems?)?|langgraph|crewai|autogen|agent (?:frameworks?|orchestration|architectures?|protocols?|workflows?)", proof: { courses: "LangGraph, CrewAI" } },
  { id: "fine-tuning", name: "Fine-tuning", words: "fine[- ]?tun(?:e|ed|ing)|qlora|lora|peft", proof: { courses: "two IBM courses" } },
  { id: "multimodal", name: "Multimodal AI", words: "multi[- ]?modal(?: ai| models?)?", proof: { courses: "IBM" } },
  { id: "automation", name: "Workflow automation", words: "n8n|make\\.com|workflow automation", proof: { courses: "n8n, Make.com" } },
  { id: "hugging-face", name: "Hugging Face", words: "hugging ?face", proof: { resume: "" } },

  // ---- Machine learning and data
  { id: "ml", name: "Machine learning", words: "machine[- ]learning", exact: "ML", proof: { "eye-disease": "", sarcasm: "" } },
  { id: "deep-learning", name: "Deep learning", words: "deep[- ]learning|neural net(?:work)?s?|cnns?|rnns?|lstms?", proof: { "eye-disease": "Swin Transformer", sarcasm: "BiLSTM" } },
  { id: "pytorch", name: "PyTorch", words: "pytorch|torch", proof: { "eye-disease": "" } },
  { id: "vision", name: "Computer vision", words: "computer vision|image (?:classification|recognition|analysis)", proof: { "eye-disease": "eye scans" } },
  { id: "medical", name: "Medical AI", words: "medical (?:imaging|images?|ai|data|devices?|records?)|clinical (?:data|ai|trials?|decisions?)|health ?care (?:ai|data|domain|industry|startups?|products?|technology|platforms?|apps?|software)|patient data|radiology", proof: { "eye-disease": "ODIR-5K eye scans" } },
  { id: "nlp", name: "NLP", words: "natural language(?: processing| understanding)?|text classification|sentiment analysis|nlp", proof: { sarcasm: "sarcasm in text", "pak-law-ai": "English and Urdu" } },
  { id: "transformers", name: "Transformers", words: "transformers?(?: models?| architectures?)?", proof: { "eye-disease": "Swin Transformer" } },
  { id: "federated", name: "Federated learning", words: "federated (?:learning|training|ai|models?|data|analytics|approach\\w*|setting\\w*|averaging|optimi[sz]ation)|decentrali[sz]ed (?:learning|training)", proof: { "eye-disease": "5 clients", sarcasm: "" } },
  { id: "privacy", name: "Privacy", words: "privacy(?:[- ]preserving)?|data protection|sensitive data", proof: { "eye-disease": "scans never move", sarcasm: "messages never move" } },
  { id: "scikit", name: "scikit-learn", words: "scikit[- ]learn|sklearn", proof: { "eye-disease": "" } },
  { id: "pandas", name: "pandas and NumPy", words: "pandas|numpy", proof: { "eye-disease": "" } },
  { id: "tensorflow", name: "TensorFlow", words: "tensorflow|keras", proof: { courses: "DeepLearning.AI" } },
  { id: "mlops", name: "MLOps", words: "mlops|mlflow|sagemaker|ml pipelines?", proof: { courses: "4 courses, Duke" } },
  { id: "statistics", name: "Statistics", words: "statistics|statistical(?: \\w+)?|hypothesis testing|regression(?: analysis)?", proof: { courses: "Johns Hopkins" } },
  { id: "r", name: "R", exact: `R${IN_A_LIST}`, proof: { courses: "Johns Hopkins" } },
  { id: "data-science", name: "Data science", words: "data[- ](?:science|scientist|analysis|analytics)", proof: { courses: "5 courses" } },
  { id: "data-preparation", name: "Data preparation", words: "data (?:preparation|cleaning|wrangling|pre-?processing)", proof: { courses: "Johns Hopkins" } },

  // ---- Backend
  { id: "python", name: "Python", words: "python", proof: { "pak-law-ai": "", "text-to-design": "", "eye-disease": "", smaller: "" } },
  { id: "node", name: "Node.js", words: "node\\.?js", exact: "Node", proof: { uforia: "", "exam-room": "" } },
  { id: "express", name: "Express", words: "express\\.?js", exact: `Express${IN_A_LIST}`, proof: { "exam-room": "" } },
  { id: "apis", name: "REST APIs", words: "rest(?:ful)? apis?|api (?:design|development|integrations?)", exact: "RESTful|REST|APIs", proof: { "exam-room": "79 endpoints", uforia: "" } },
  { id: "sql", name: "SQL", words: "sqlite|relational databases?|relational(?= (?:and|or) )|sql", proof: { uforia: "", "exam-room": "SQLite" } },
  { id: "mongodb", name: "MongoDB", words: "mongo(?:db)?|nosql(?: databases?)?", proof: { smaller: "online shop" } },
  { id: "testing", name: "Automated testing", words: "(?:unit|automated|integration|end[- ]to[- ]end|e2e) test(?:s|ing)?|test[- ]driven(?: development)?|regression test(?:s|ing)?|pytest|vitest|testing|writ(?:e|ing) tests", exact: "TDD|Jest", proof: { "exam-room": "450+ tests", site: "" } },
  { id: "login", name: "Secure login", words: "authentication|authori[sz]ation|access control|passkeys?", proof: { "exam-room": "PIN and fingerprint" } },
  { id: "security", name: "Web security", words: "(?:web|app|application|api) security|secure coding|owasp|rate limit(?:s|ing)", proof: { "exam-room": "rate limits" } },
  { id: "performance", name: "Performance", words: "(?:web|app|application|page|site|system|high)[- ]performance|performance (?:optimi[sz]ation|tuning|engineering|and (?:caching|scale|scalability))|(?:low[- ])?latency|scalab(?:le|ility)|high[- ](?:traffic|availability)|caching|load balanc(?:ers?|ing)", proof: { uforia: "caching, load balancing" } },
  { id: "cost", name: "Running cost", words: "(?:inference|running|compute) costs?|cost (?:optimi[sz]ation|control|reduction|efficiency)|cost[- ]effective(?:ness)?", proof: { "text-to-design": "no paid API" } },
  { id: "design", name: "System design", words: "systems? design|software architecture", proof: { "exam-room": "" } },
  { id: "offline", name: "Offline-first apps", words: "offline(?:[- ]first)?|progressive web apps?|pwas?|service workers?", proof: { "exam-room": "no lost answers" } },
  { id: "fastapi", name: "FastAPI", words: "fastapi", proof: { resume: "" } },
  { id: "flask", name: "Flask", words: "flask", proof: { resume: "" } },
  { id: "postgres", name: "PostgreSQL", words: "postgres(?:ql)?", proof: { resume: "" } },
  { id: "mysql", name: "MySQL", words: "mysql", proof: { resume: "" } },

  // ---- Frontend
  { id: "react", name: "React", words: "react\\.?js", exact: "React(?! Native)", proof: { uforia: "", "exam-room": "", site: "" } },
  { id: "typescript", name: "TypeScript", words: "typescript", proof: { "exam-room": "strict", site: "" } },
  { id: "javascript", name: "JavaScript", words: "javascript|es6\\+?", exact: "JS", proof: { uforia: "", site: "" } },
  { id: "vue", name: "Vue.js", words: "vue\\.?js|vue ?3", exact: "Vue", proof: { uforia: "canvas editors" } },
  { id: "css", name: "HTML and CSS", words: "html5?(?: ?(?:/|,|and|&) ?css3?)?|css3?|s[ac]ss", proof: { site: "" } },
  { id: "tailwind", name: "Tailwind CSS", words: "tailwind(?: ?css)?", proof: { site: "" } },
  { id: "redux", name: "Redux", words: "redux(?: toolkit)?", proof: { smaller: "online shop" } },
  { id: "canvas", name: "Canvas and graphics", words: "(?:html5? )?canvas|data visuali[sz]ations?|svg", proof: { uforia: "design editors", site: "the live demos" } },
  { id: "mobile-web", name: "Mobile web", words: "responsive(?: (?:web )?design)?|mobile[- ]first|mobile web", proof: { "exam-room": "made for phones", site: "" } },
  { id: "accessibility", name: "Accessibility", words: "accessibility|wcag|a11y", proof: { site: "100 in Lighthouse" } },
  { id: "next", name: "Next.js", words: "next\\.?js", proof: { resume: "" } },

  // ---- Shipping
  { id: "shopify", name: "Shopify apps", words: "shopify(?: apps?| plus)?", proof: { uforia: "KIXXL, Syncerize" } },
  { id: "commerce", name: "E-commerce", words: "e-?commerce|online (?:shops?|stores?)", proof: { uforia: "", smaller: "online shop" } },
  { id: "cicd", name: "CI/CD", words: "ci ?/ ?cd|continuous (?:integration|delivery|deployment)|github actions", proof: { site: "tested on every push", "exam-room": "live on every push" } },
  { id: "git", name: "Git", words: "git(?:hub|lab)?|version control", proof: { "exam-room": "", site: "" } },
  { id: "aws", name: "AWS", words: "aws|amazon web services", exact: "EC2|S3|ECS|EKS|SQS|SNS|Lambda|DynamoDB|EventBridge|Fargate", proof: { courses: "Amazon's own course" } },
  { id: "azure", name: "Azure", words: "azure(?: ml)?", proof: { courses: "Azure ML, Duke" } },
  { id: "cloud", name: "Cloud platforms", words: "cloud (?:platforms?|computing|infrastructure|services|providers?|deployments?|environments?)|cloud[- ]native", proof: { courses: "IBM and Amazon" } },
  { id: "serverless", name: "Serverless", words: "serverless(?: functions?)?", proof: { site: "the weather on this page" } },
  { id: "docker", name: "Docker", words: "docker|containeri[sz](?:ed|ation)|containers", proof: { resume: "" } },
  { id: "gcp", name: "Google Cloud", words: "gcp|google cloud(?: platform)?", proof: { resume: "" } },
  { id: "linux", name: "Linux", words: "linux|unix|shell scripting", exact: "Bash", proof: { resume: "" } },

  // ---- Fields he has built for
  { id: "legal", name: "Legal AI", words: "legal ?tech|legal (?:ai|domain|documents?|research|industry|questions?)|law firms?", proof: { "pak-law-ai": "Pakistani law" } },
  { id: "education", name: "Education apps", words: "ed-?tech|education(?:al)? (?:technology|apps?|platforms?|software|products?)|e-?learning", proof: { "exam-room": "class tests" } },
  { id: "urdu", name: "Urdu", words: "urdu|multi-?lingual", proof: { "pak-law-ai": "English and Urdu" } },

  // ---- Research and studies
  { id: "papers", name: "Published papers", words: "publications?|published (?:papers?|research|work)|peer[- ]reviewed|research papers?", proof: { "eye-disease": "first author", sarcasm: "first author" } },
  { id: "writing", name: "Scientific writing", words: "(?:scientific|academic|research) writing", proof: { "eye-disease": "first author", sarcasm: "first author" } },
  { id: "degree", name: "Computer science degree", words: "bachelor(?:'s|’s|s)?(?: (?:or|and/or|/) master(?:'s|’s|s)?)?(?: degree)?(?: in computer science)?|(?:degree|background) in (?:computer science|a related field)|computer science(?: degree)?", exact: "BSc?", proof: { degree: "" } },
  { id: "maths", name: "Linear algebra and probability", words: "linear algebra|probability(?: theory)?|mathematical foundations?", proof: { degree: "" } },
  { id: "distributed", name: "Distributed computing", words: "distributed (?:systems?|computing)|parallel computing", proof: { degree: "" } },
  { id: "reviews", name: "Systematic reviews", words: "systematic (?:literature )?reviews?|literature reviews?|meta-?analys[ei]s", proof: { courses: "Johns Hopkins" } },
  { id: "methods", name: "Research methods", words: "research method(?:s|ology|ologies)|experimental design|qualitative (?:research|methods)", proof: { courses: "Queen Mary" } },
  { id: "algorithms", name: "Algorithms", words: "data structures?(?: (?:and|&) algorithms?)?|algorithms?", proof: { courses: "Java and C++" } },
  { id: "cpp", name: "C++", words: "c\\+\\+", proof: { courses: "3 courses" } },
  { id: "java", name: "Java", words: "java", proof: { courses: "2 courses" } },
  { id: "agile", name: "Agile", words: "agile|scrum|kanban", proof: { courses: "Minnesota" } },

  // ---- Not on this site. Named, so nobody has to guess.
  { id: "kubernetes", name: "Kubernetes", words: "kubernetes|k8s|helm" },
  { id: "terraform", name: "Terraform", words: "terraform|infrastructure[- ]as[- ]code|ansible|pulumi" },
  { id: "jenkins", name: "Jenkins", words: "jenkins|argo ?cd" },
  { id: "kafka", name: "Kafka", words: "kafka|event[- ]driven(?: \\w+)?" },
  { id: "queues", name: "Message queues", words: "rabbitmq|message queues?" },
  { id: "redis", name: "Redis", words: "redis|memcached" },
  { id: "elasticsearch", name: "Elasticsearch", words: "elastic ?search|opensearch" },
  { id: "graphql", name: "GraphQL", words: "graphql" },
  { id: "microservices", name: "Microservices", words: "micro-?services?|grpc" },
  { id: "go", name: "Go", words: "golang", exact: "Go(?=\\s*(?:[,/);]|or\\b|programming|developer|engineer|services?))" },
  { id: "rust", name: "Rust", exact: "Rust" },
  { id: "ruby", name: "Ruby", words: "ruby(?: on rails)?", exact: "Rails" },
  { id: "php", name: "PHP", words: "php|laravel" },
  { id: "dotnet", name: "C# and .NET", words: "c#|(?:asp)?\\.net(?: core)?" },
  { id: "scala", name: "Scala", exact: "Scala" },
  { id: "kotlin", name: "Kotlin", words: "kotlin" },
  { id: "swift", name: "Swift", words: "swiftui", exact: `Swift${IN_A_LIST}` },
  { id: "django", name: "Django", words: "django" },
  { id: "spring", name: "Spring", words: "spring ?(?:boot|mvc|framework)" },
  { id: "angular", name: "Angular", words: "angular(?:js)?" },
  { id: "svelte", name: "Svelte", words: "svelte(?:kit)?" },
  { id: "react-native", name: "React Native", words: "react native" },
  { id: "flutter", name: "Flutter", words: "flutter|dart" },
  { id: "phone-apps", name: "iOS and Android apps", words: "(?:ios|android)(?: (?:and|&|/) (?:ios|android))? (?:apps?|development|developer|engineer)" },
  { id: "spark", name: "Spark", words: "pyspark|apache spark|hadoop", exact: `Spark${IN_A_LIST}` },
  { id: "pipelines", name: "Data pipelines", words: "data pipelines?|etl|elt|airflow|dbt|dagster" },
  { id: "warehouse", name: "Data warehouses", words: "data warehous(?:e|es|ing)|snowflake|databricks|bigquery|redshift" },
  { id: "power-bi", name: "Power BI", words: "power ?bi" },
  { id: "tableau", name: "Tableau", words: "tableau|looker" },
  { id: "jax", name: "JAX", exact: "JAX" },
  { id: "gpu", name: "GPU programming", words: "cuda|gpu (?:programming|kernels?|optimi[sz]ation)|tensorrt" },
  { id: "serving", name: "vLLM", words: "vllm|triton(?: inference server)?|ray serve" },
  { id: "llamaindex", name: "LlamaIndex", words: "llama ?index" },
  { id: "mcp", name: "MCP", words: "model context protocol", exact: "MCPs?" },
  { id: "rl", name: "Reinforcement learning", words: "reinforcement learning|rlhf" },
  { id: "explainable", name: "Explainable AI", words: "explainab(?:le|ility)(?: ai| machine learning)?|interpretab(?:le|ility)", exact: "XAI" },
  { id: "segmentation", name: "Image segmentation", words: "(?:medical |image )?segmentation" },
  { id: "recommenders", name: "Recommender systems", words: "recommend(?:er|ation) (?:systems?|engines?)" },
  { id: "forecasting", name: "Time series", words: "time[- ]series|forecasting" },
  { id: "speech", name: "Speech", words: "speech (?:recognition|synthesis|processing)|text[- ]to[- ]speech|speech[- ]to[- ]text" },
  { id: "robotics", name: "Robotics", words: "robotics", exact: "ROS2?" },
  { id: "graphs", name: "Knowledge graphs", words: "knowledge graphs?|neo4j|graph databases?" },
  { id: "differential-privacy", name: "Differential privacy", words: "differential privacy|homomorphic encryption" },
  { id: "hipaa", name: "HIPAA", words: "hipaa" },
  { id: "gdpr", name: "GDPR", words: "gdpr" },
  { id: "soc", name: "SOC 2", words: "soc ?2" },
  { id: "monitoring", name: "Monitoring tools", words: "observability(?: and monitoring)?|monitoring (?:tools?|tooling|systems?)|prometheus|grafana|datadog|sentry|opentelemetry" },
  { id: "ab-tests", name: "A/B testing", words: "a/b[- ]?(?:tests?|testing)" },
  { id: "lead", name: "Leading a team", words: "(?:team|technical) leadership|people management|(?:lead|manage|managing|leading) (?:a )?(?:team|engineers)|mentor(?:ing)?(?: \\w+)?" },
  { id: "masters", name: "A master's degree", words: "master(?:'s|’s|s)? (?:degree|level)(?: in (?:computer science|data science|\\w+ engineering|\\w+))?|msc? (?:in|degree)(?: computer science)?" },
  { id: "figma", name: "Figma", words: "figma" },
  { id: "wordpress", name: "WordPress", words: "wordpress" },
  { id: "salesforce", name: "Salesforce", words: "salesforce" },
  { id: "blockchain", name: "Blockchain", words: "blockchain|solidity|web3|smart contracts?" },
  { id: "games", name: "Game engines", words: "unity ?3d|unreal(?: engine)?", exact: `Unity${IN_A_LIST}` },
  { id: "embedded", name: "Embedded systems", words: "embedded (?:systems?|software|linux)|firmware" },
];
