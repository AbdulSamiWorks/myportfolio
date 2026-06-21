import React from "react";
import { motion } from "framer-motion";
import { Code2, ArrowRight, Sparkles, FileText } from "lucide-react";
import { FaDownload } from "react-icons/fa6";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { Link } from "react-router-dom";
import Achievements from "../Components/Achievements/Achievements";
import Seo from "../Components/Seo/Seo";
import { SITE, SOCIALS, METRICS } from "../lib/site";

const MARQUEE = [
  "Federated Learning",
  "NLP",
  "RAG",
  "LLMs",
  "PyTorch",
  "React",
  "Next.js",
  "FastAPI",
  "Computer Vision",
  "Vector DBs",
  "TypeScript",
  "MLOps",
];

const Home: React.FC = () => {
  const container = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
  };
  const item = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 90 } },
  };

  return (
    <div className="font-codefont w-full bg-cream">
      <Seo title={SITE.name} description={SITE.tagline} path="/" />

      {/* Hero */}
      <section className="px-4 pt-28 md:px-8 md:pt-36">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <motion.div variants={container} initial="hidden" animate="visible" className="space-y-7">
            <motion.div variants={item}>
              <span className="neo-chip bg-accent-soft">
                <Code2 className="h-4 w-4" /> {SITE.role}
              </span>
            </motion.div>

            <motion.h1 variants={item} className="text-4xl font-black leading-[1.05] md:text-6xl">
              I build{" "}
              <span className="relative inline-block">
                intelligent AI systems
                <span className="absolute -bottom-1 left-0 -z-10 h-3 w-full bg-sun" />
              </span>{" "}
              & modern web platforms.
            </motion.h1>

            <motion.p variants={item} className="max-w-xl text-lg text-gray-700">
              {SITE.tagline}
            </motion.p>

            <motion.div variants={item} className="flex flex-wrap items-center gap-4">
              <Link to="/projects" className="neo-btn-accent">
                View my work <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={SITE.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="neo-btn-outline"
              >
                Résumé <FaDownload className="h-4 w-4" />
              </a>
              <div className="flex gap-2">
                <a
                  href={SOCIALS.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  className="flex h-11 w-11 items-center justify-center border-4 border-black bg-white transition-all hover:-translate-y-0.5 hover:shadow-neo"
                >
                  <FaGithub />
                </a>
                <a
                  href={SOCIALS.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="flex h-11 w-11 items-center justify-center border-4 border-black bg-white transition-all hover:-translate-y-0.5 hover:shadow-neo"
                >
                  <FaLinkedin />
                </a>
              </div>
            </motion.div>
          </motion.div>

          {/* Portrait */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative mx-auto w-full max-w-sm"
          >
            <div className="absolute inset-0 translate-x-3 translate-y-3 border-4 border-black bg-sun" />
            <div className="relative overflow-hidden border-4 border-black bg-white">
              <img
                src={SITE.avatar}
                alt={`${SITE.name}, ${SITE.role}`}
                className="aspect-square w-full object-cover"
                width={400}
                height={400}
              />
            </div>
            <div className="absolute -right-3 -top-3 flex h-12 w-12 items-center justify-center rounded-full border-4 border-black bg-accent-soft">
              <Sparkles className="h-5 w-5" />
            </div>
          </motion.div>
        </div>

        {/* Metrics */}
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mx-auto mt-16 grid max-w-7xl grid-cols-2 gap-4 md:grid-cols-4"
        >
          {METRICS.map((m) => (
            <motion.div
              key={m.label}
              variants={item}
              className="neo-card neo-card-hover p-5 text-center"
            >
              <div className="text-3xl font-black md:text-4xl">{m.value}</div>
              <div className="mt-1 text-sm font-bold text-gray-600">{m.label}</div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Tech marquee */}
      <div className="mt-16 overflow-hidden border-y-4 border-black bg-black py-3">
        <div className="flex w-max animate-marquee gap-8 whitespace-nowrap">
          {[...MARQUEE, ...MARQUEE].map((t, i) => (
            <span key={i} className="text-lg font-black uppercase tracking-wide text-sun">
              {t} <span className="text-white">/</span>
            </span>
          ))}
        </div>
      </div>

      {/* Featured publication */}
      <section className="px-4 py-20 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto max-w-7xl"
        >
          <div className="neo-card flex flex-col items-start gap-6 bg-accent-soft p-8 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center border-4 border-black bg-white">
                <FileText className="h-6 w-6" />
              </div>
              <div>
                <span className="text-xs font-black uppercase tracking-wider text-accent">
                  Published Research
                </span>
                <h2 className="mt-1 text-2xl font-black">IEEE Access (2024)</h2>
                <p className="mt-1 max-w-xl text-gray-700">
                  Privacy-preserving sarcasm detection with an attention-enhanced
                  BiLSTM under Federated Learning — 98%+ accuracy.
                </p>
              </div>
            </div>
            <Link to="/research" className="neo-btn flex-shrink-0">
              Read the research <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Achievements */}
      <section className="px-4 pb-24 md:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10">
            <h2 className="text-3xl font-black md:text-4xl">
              <span className="heading-underline">Achievements & Impact</span>
            </h2>
            <p className="mt-4 max-w-2xl text-lg text-gray-700">
              A snapshot of notable accomplishments, awards, and recognition from
              my research and engineering journey.
            </p>
          </div>

          <Achievements />

          <div className="mt-12 text-center">
            <Link to="/about" className="neo-btn">
              More about me <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
