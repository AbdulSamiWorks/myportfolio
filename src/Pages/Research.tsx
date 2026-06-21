import React from "react";
import { motion } from "framer-motion";
import { ExternalLink, FileText, FlaskConical, Quote } from "lucide-react";
import Seo from "../Components/Seo/Seo";

const publications = [
  {
    title:
      "Privacy-Preserving Sarcasm Detection using Attention-Enhanced BiLSTM under Federated Learning",
    venue: "IEEE Access",
    year: "2024",
    status: "Published",
    abstract:
      "A federated, privacy-preserving NLP approach to sarcasm detection. An attention-enhanced BiLSTM is trained across decentralized clients without sharing raw data, achieving 98%+ accuracy while preserving user privacy. The work compares BiLSTM, GRU, and LSTM architectures and analyzes the privacy–performance trade-offs of federated training.",
    link: "https://ieeexplore.ieee.org/abstract/document/10810407",
    tags: ["NLP", "Federated Learning", "BiLSTM", "Attention", "Privacy"],
  },
  {
    title:
      "Decentralized Federated Learning for Ocular Disease Diagnosis",
    venue: "Undergraduate Thesis / Applied Research",
    year: "2024–2025",
    status: "Project",
    abstract:
      "A decentralized federated-learning framework for ocular-disease classification on the ODIR-5K dataset, reaching 99.1% accuracy. Implements Swin Transformer, EfficientNet-B0, MobileNetV2, and CNN-with-Attention models, with precision-weighted secure aggregation across a mesh topology and a privacy-focused web platform for clinicians.",
    link: "https://fyp.abdulsami.xyz/",
    tags: ["Federated Learning", "Computer Vision", "Healthcare AI", "Swin Transformer"],
  },
];

const areas = [
  "Federated & Decentralized Learning",
  "Privacy-Preserving Machine Learning",
  "Natural Language Processing",
  "Medical Image Analysis",
  "Secure Aggregation",
  "Model Evaluation & Optimization",
];

const Research: React.FC = () => {
  return (
    <div className="font-codefont w-full bg-cream px-4 pb-24 pt-28 md:px-8 md:pt-36">
      <Seo
        title="Research & Publications"
        description="Abdul Sami's research in Federated Learning, NLP, and privacy-preserving AI — including a peer-reviewed IEEE Access publication."
        path="/research"
      />
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-12">
          <span className="neo-chip bg-accent-soft">
            <FlaskConical className="h-4 w-4" /> Research
          </span>
          <h1 className="mt-4 text-4xl font-black md:text-5xl">
            Research &{" "}
            <span className="relative inline-block">
              Publications
              <span className="absolute -bottom-1 left-0 -z-10 h-3 w-full bg-sun" />
            </span>
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-gray-700">
            I work on privacy-preserving and decentralized machine learning —
            building systems that learn from data without compromising it.
          </p>
        </div>

        {/* Publications */}
        <div className="space-y-8">
          {publications.map((p, i) => (
            <motion.article
              key={p.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="neo-card p-7 md:p-9"
            >
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <span className="border-2 border-black bg-black px-3 py-1 text-xs font-black uppercase text-white">
                  {p.status}
                </span>
                <span className="flex items-center gap-1.5 text-sm font-bold">
                  <FileText className="h-4 w-4" /> {p.venue} · {p.year}
                </span>
              </div>

              <h2 className="text-2xl font-black leading-snug">{p.title}</h2>

              <div className="mt-4 flex gap-3 border-l-4 border-accent pl-4">
                <Quote className="h-5 w-5 flex-shrink-0 text-accent" />
                <p className="text-gray-700">{p.abstract}</p>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {p.tags.map((t) => (
                  <span key={t} className="neo-chip">
                    {t}
                  </span>
                ))}
              </div>

              <a
                href={p.link}
                target="_blank"
                rel="noopener noreferrer"
                className="neo-btn mt-6"
              >
                {p.status === "Published" ? "View on IEEE Xplore" : "View project"}
                <ExternalLink className="h-4 w-4" />
              </a>
            </motion.article>
          ))}
        </div>

        {/* Research areas */}
        <div className="mt-16">
          <h2 className="mb-6 text-2xl font-black">
            <span className="heading-underline">Research Interests</span>
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {areas.map((a) => (
              <div key={a} className="neo-card neo-card-hover bg-white p-5 font-bold">
                {a}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Research;
