import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { Brain, Bot, Code2, Workflow, Database, FlaskConical, ArrowRight } from "lucide-react";
import { motion, useInView } from "framer-motion";
import { METRICS } from "../../lib/site";

const services = [
  {
    icon: Brain,
    title: "AI / ML Engineering",
    description:
      "Designing and training deep-learning models — computer vision, NLP, and model optimization with PyTorch and TensorFlow.",
  },
  {
    icon: Bot,
    title: "LLM & RAG Systems",
    description:
      "Production RAG pipelines, AI agents, and LLM apps using LangChain, vector databases, and prompt orchestration.",
  },
  {
    icon: FlaskConical,
    title: "Applied Research",
    description:
      "Federated and privacy-preserving ML, experiment design, evaluation, and writing up results for publication.",
  },
  {
    icon: Code2,
    title: "Full-Stack Web Apps",
    description:
      "End-to-end web applications with React, Next.js, Node.js, and FastAPI — from UI to API to deployment.",
  },
  {
    icon: Workflow,
    title: "API Design & Integration",
    description:
      "RESTful APIs, third-party integrations, and serving ML models behind clean, well-documented endpoints.",
  },
  {
    icon: Database,
    title: "Data & Cloud",
    description:
      "Postgres/Supabase/MongoDB data layers, Dockerized services, and deployment on Vercel, AWS, and GCP.",
  },
];

const ServicesGrid: React.FC = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.1 });

  const container = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
  };
  const item = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 100 } },
  };

  return (
    <div className="font-codefont w-full bg-cream px-6 pb-24 pt-28 md:px-16 md:pt-32">
      <motion.div ref={ref} initial="hidden" animate={isInView ? "visible" : "hidden"} variants={container} className="mx-auto max-w-7xl">
        {/* Header */}
        <motion.div variants={item} className="mb-12">
          <h2 className="text-4xl font-black md:text-5xl">
            <span className="heading-underline">How I can help</span>
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-gray-700">
            From research prototypes to shipped products — here's where I add value.
          </p>
        </motion.div>

        <div className="grid gap-12 md:grid-cols-[200px_1fr]">
          {/* Stats */}
          <div className="space-y-6">
            {METRICS.slice(0, 2).map((m) => (
              <motion.div key={m.label} variants={item} className="neo-card neo-card-hover p-5">
                <div className="text-4xl font-black">{m.value}</div>
                <div className="font-bold text-gray-600">{m.label}</div>
              </motion.div>
            ))}
          </div>

          {/* Services */}
          <motion.div variants={container} className="grid gap-6 md:grid-cols-2">
            {services.map((s) => (
              <motion.div key={s.title} variants={item} className="neo-card neo-card-hover p-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border-4 border-black bg-accent-soft">
                  <s.icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold">{s.title}</h3>
                <p className="mt-2 text-gray-600">{s.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* CTA */}
        <motion.div variants={item} className="neo-card mt-20 bg-accent-soft p-8 text-center md:p-10">
          <h3 className="text-2xl font-black md:text-3xl">Have a project in mind?</h3>
          <p className="mx-auto mt-3 max-w-2xl text-lg text-gray-700">
            Let's talk about how I can contribute to your team or product.
          </p>
          <Link to="/contact" className="neo-btn mt-6">
            Get in touch <ArrowRight className="h-5 w-5" />
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default ServicesGrid;
