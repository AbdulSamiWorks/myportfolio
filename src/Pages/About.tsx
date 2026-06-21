import React from "react";
import { motion } from "framer-motion";
import { Code2, ArrowRight, GraduationCap, MapPin, Mail } from "lucide-react";
import { FaDownload } from "react-icons/fa6";
import { Link } from "react-router-dom";
import Seo from "../Components/Seo/Seo";
import { SITE } from "../lib/site";

const highlights = [
  "Federated & Decentralized Learning",
  "NLP & Large Language Models",
  "RAG pipelines & AI agents",
  "Computer Vision for healthcare",
  "Full-stack (MERN / Next.js)",
  "Privacy-preserving ML",
];

const About: React.FC = () => {
  return (
    <div className="font-codefont w-full bg-cream px-4 pb-24 pt-28 md:px-8 md:pt-36">
      <Seo
        title="About"
        description="Abdul Sami — Computer Science graduate, IEEE Access–published AI researcher, and full-stack developer based in Islamabad, Pakistan."
        path="/about"
      />
      <div className="mx-auto max-w-7xl">
        {/* Intro */}
        <div className="grid items-start gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          {/* Portrait + facts */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="lg:sticky lg:top-32"
          >
            <div className="relative mx-auto max-w-sm">
              <div className="absolute inset-0 translate-x-3 translate-y-3 border-4 border-black bg-accent-soft" />
              <div className="relative overflow-hidden border-4 border-black bg-white">
                <img
                  src={SITE.avatar}
                  alt={`${SITE.name}, ${SITE.role}`}
                  className="aspect-square w-full object-cover"
                  width={400}
                  height={400}
                />
              </div>
            </div>

            <div className="mt-6 space-y-2 border-4 border-black bg-white p-5 text-sm font-semibold">
              <p className="flex items-center gap-2">
                <GraduationCap className="h-4 w-4" /> {SITE.university}
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4" /> {SITE.location}
              </p>
              <a
                href={`mailto:${SITE.email}`}
                className="flex items-center gap-2 hover:underline"
              >
                <Mail className="h-4 w-4" /> {SITE.email}
              </a>
            </div>
          </motion.div>

          {/* Narrative */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="space-y-6"
          >
            <span className="neo-chip bg-accent-soft">
              <Code2 className="h-4 w-4" /> {SITE.role}
            </span>

            <h1 className="text-4xl font-black leading-tight md:text-5xl">
              Bridging AI research and{" "}
              <span className="relative inline-block">
                real-world engineering
                <span className="absolute -bottom-1 left-0 -z-10 h-3 w-full bg-sun" />
              </span>
            </h1>

            <p className="text-lg text-gray-700">
              Hi, I'm Abdul Sami — a Computer Science graduate, AI researcher, and
              full-stack developer. I specialize in Federated Learning, NLP, and
              RAG/LLM systems, combining peer-reviewed research with practical,
              shippable engineering.
            </p>
            <p className="text-lg text-gray-700">
              My work spans a published IEEE Access paper, a decentralized
              federated-learning platform for ocular-disease diagnosis (99.1%
              accuracy), bilingual legal AI assistants, and production-grade web
              applications. I care about systems that are private by design,
              measurable, and genuinely useful.
            </p>
            <p className="text-lg text-gray-700">
              Since 2023 I've built secure e-commerce platforms, deployed
              LLM-powered chatbots, and engineered document-grounded AI
              assistants — constantly experimenting with Transformers,
              privacy-preserving models, and modern web tooling.
            </p>

            {/* Focus areas */}
            <div>
              <h2 className="mb-3 text-sm font-black uppercase tracking-wider text-gray-500">
                Focus areas
              </h2>
              <div className="flex flex-wrap gap-2">
                {highlights.map((h) => (
                  <span key={h} className="neo-chip">
                    {h}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-4 pt-2">
              <Link to="/projects" className="neo-btn-accent">
                See my work <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={SITE.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="neo-btn-outline"
              >
                Résumé <FaDownload className="h-4 w-4" />
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default About;
