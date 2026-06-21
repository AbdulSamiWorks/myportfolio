import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import projects, { ProjectItem } from "./projects";
import { BsArrowUpRight } from "react-icons/bs";
import { IoLogoGithub } from "react-icons/io5";
import { Search, X } from "lucide-react";

const CATEGORIES = ["All", "AI / ML", "Research", "Web", "Systems"] as const;

/** Branded placeholder shown when a project has no screenshot yet. */
const Placeholder: React.FC<{ title: string }> = ({ title }) => (
  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-accent-soft to-cream">
    <span className="px-4 text-center text-lg font-black uppercase tracking-tight text-black/70">
      {title}
    </span>
  </div>
);

const Project: React.FC = () => {
  const [activeCat, setActiveCat] = useState<(typeof CATEGORIES)[number]>("All");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<ProjectItem | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesCat = activeCat === "All" || p.category === activeCat;
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [activeCat, query]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
  };
  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 110 } },
  };

  return (
    <div className="font-codefont w-full bg-cream px-6 md:px-16">
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-4xl font-black md:text-5xl">
          <span className="heading-underline">Selected Work</span>
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-gray-700">
          A mix of applied AI research, production web apps, and systems projects.
          Filter by focus area or search by tech.
        </p>
      </div>

      {/* Controls */}
      <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCat(cat)}
              className={`border-2 border-black px-4 py-1.5 text-sm font-bold transition-all ${
                activeCat === cat
                  ? "bg-black text-white"
                  : "bg-white hover:-translate-y-0.5 hover:shadow-neo"
              }`}
              aria-pressed={activeCat === cat}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects…"
            className="w-full border-2 border-black bg-white py-2 pl-9 pr-3 text-sm font-medium focus:outline-none"
            aria-label="Search projects"
          />
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <p className="py-16 text-center font-semibold text-gray-600">
          No projects match “{query}”.
        </p>
      ) : (
        <motion.div
          key={activeCat + query}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filtered.map((item) => (
            <motion.article
              key={item.id}
              variants={itemVariants}
              className="neo-card neo-card-hover flex flex-col"
            >
              <div className="h-48 overflow-hidden border-b-4 border-black bg-gray-100">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                  />
                ) : (
                  <Placeholder title={item.title} />
                )}
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="mb-2 flex items-center gap-2">
                  <span className="border-2 border-black bg-sun px-2 py-0.5 text-xs font-black uppercase">
                    {item.category}
                  </span>
                  {item.featured && (
                    <span className="text-xs font-bold text-accent">★ Featured</span>
                  )}
                </div>
                <h2 className="text-xl font-bold">{item.title}</h2>
                <p className="mt-2 line-clamp-3 flex-1 text-sm text-gray-600">
                  {item.description}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {item.tags.slice(0, 3).map((t) => (
                    <span key={t} className="bg-black/5 px-2 py-0.5 text-xs font-medium">
                      {t}
                    </span>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between border-t-2 border-black/10 pt-4">
                  <button
                    onClick={() => setSelected(item)}
                    className="text-sm font-bold underline-offset-2 hover:underline"
                  >
                    View details
                  </button>
                  <div className="flex gap-2">
                    {item.url && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${item.title}`}
                        className="rounded-full bg-black p-2 text-white transition-transform hover:scale-110"
                      >
                        <BsArrowUpRight />
                      </a>
                    )}
                    {item.repo && (
                      <a
                        href={item.repo}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${item.title} source code`}
                        className="rounded-full bg-black p-2 text-white transition-transform hover:scale-110"
                      >
                        <IoLogoGithub />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </motion.div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
          >
            <motion.div
              className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto border-4 border-black bg-white shadow-neo-xl"
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center border-2 border-black bg-white hover:bg-black hover:text-white"
                onClick={() => setSelected(null)}
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="h-64 w-full overflow-hidden border-b-4 border-black">
                {selected.image ? (
                  <img
                    src={selected.image}
                    alt={selected.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Placeholder title={selected.title} />
                )}
              </div>

              <div className="p-8">
                <span className="border-2 border-black bg-sun px-2 py-0.5 text-xs font-black uppercase">
                  {selected.category}
                </span>
                <h2 className="mt-3 text-3xl font-black">{selected.title}</h2>
                <p className="mt-4 leading-relaxed text-gray-800">
                  {selected.description}
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {selected.tags.map((t) => (
                    <span key={t} className="neo-chip">
                      {t}
                    </span>
                  ))}
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  {selected.url ? (
                    <a
                      href={selected.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="neo-btn"
                    >
                      Visit project <BsArrowUpRight />
                    </a>
                  ) : (
                    <span className="border-4 border-dashed border-black/40 px-6 py-3 font-bold text-black/50">
                      Private / research project
                    </span>
                  )}
                  {selected.repo && (
                    <a
                      href={selected.repo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="neo-btn-outline"
                    >
                      Source <IoLogoGithub />
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Project;
