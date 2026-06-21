import React from "react";
import Home from "./Pages/Home";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Brain, Code2, FlaskConical, ArrowUpRight } from "lucide-react";

const focus = [
  {
    icon: Brain,
    title: "Applied AI / ML",
    desc: "LLM & RAG systems, AI agents, computer vision, and model optimization.",
    to: "/projects",
  },
  {
    icon: FlaskConical,
    title: "AI Research",
    desc: "Federated Learning, NLP, and privacy-preserving ML — published in IEEE Access.",
    to: "/research",
  },
  {
    icon: Code2,
    title: "Full-Stack Engineering",
    desc: "Production web apps with React, Next.js, Node.js, and FastAPI.",
    to: "/experience",
  },
];

const App: React.FC = () => {
  return (
    <>
      <Home />

      <section className="bg-cream px-4 pb-24 md:px-8">
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-10 text-3xl font-black md:text-4xl">
            <span className="heading-underline">What I do</span>
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {focus.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Link to={f.to} className="neo-card neo-card-hover group block h-full p-7">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center border-4 border-black bg-accent-soft">
                    <f.icon className="h-6 w-6" />
                  </div>
                  <h3 className="flex items-center gap-1 text-xl font-bold">
                    {f.title}
                    <ArrowUpRight className="h-4 w-4 opacity-0 transition-opacity group-hover:opacity-100" />
                  </h3>
                  <p className="mt-2 text-gray-600">{f.desc}</p>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default App;
