import type { Side } from "../content/sides.ts";

export interface Sample {
  label: string;
  post: string;
}

/**
 * Made-up posts to try. They ask for things he can't show too, because a test
 * that can only be passed proves nothing.
 */
export const SAMPLES: Record<Side, Sample[]> = {
  software: [
    {
      label: "AI",
      post: `AI Engineer
You'll build LLM features our customers rely on. We need:
• Strong Python, and FastAPI or Flask
• RAG with a vector database, and LangChain or similar
• Someone who evaluates model output instead of trusting it
• Docker and AWS
Nice to have: PyTorch, self-hosted models, Kubernetes.`,
    },
    {
      label: "Full-stack",
      post: `Full-Stack Engineer
You'll build features our customers use every day. We need:
• React and TypeScript, Node.js and REST APIs
• SQL, and automated testing
• Authentication done properly
• An eye for latency and caching
Nice to have: Shopify apps, GraphQL, Kafka.`,
    },
    {
      label: "ML",
      post: `Machine Learning Engineer
You'll train models and keep them healthy. We need:
• PyTorch or TensorFlow, pandas and scikit-learn
• Deep learning for computer vision or NLP
• MLOps and CI/CD
• Solid statistics
Nice to have: publications, federated learning, Spark.`,
    },
  ],
  research: [
    {
      label: "PhD",
      post: `PhD position: private machine learning for hospitals
You'll study how hospitals can train one model without sharing patient data. We look for:
• A degree in computer science
• Deep learning in PyTorch, and computer vision
• Federated learning or differential privacy
• Statistics, and good scientific writing
Publications are a plus.`,
    },
    {
      label: "Assistant",
      post: `Research Assistant, language models
You'll help us find out when language models can be trusted. We look for:
• Python, NLP and transformers
• LLM evaluation, and RAG
• Experience with literature reviews
• Statistics in R
Nice to have: speech recognition.`,
    },
    {
      label: "Health AI",
      post: `Research Engineer, machine learning for health
You'll turn our studies into working tools. We look for:
• Deep learning with PyTorch on medical imaging
• Model deployment and MLOps
• Care for privacy
• Peer-reviewed papers
Nice to have: time series, HIPAA.`,
    },
  ],
};
