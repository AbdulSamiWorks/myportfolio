import { Database } from "lucide-react";
import type { IconType } from "react-icons";
import { FaAws } from "react-icons/fa6";
import { GrMysql } from "react-icons/gr";
import {
  SiDocker,
  SiExpress,
  SiFastapi,
  SiFlask,
  SiGit,
  SiGooglecloud,
  SiHuggingface,
  SiJavascript,
  SiLangchain,
  SiLinux,
  SiMongodb,
  SiNextdotjs,
  SiNodedotjs,
  SiOllama,
  SiPostgresql,
  SiPython,
  SiPytorch,
  SiReact,
  SiTailwindcss,
  SiTensorflow,
  SiTypescript,
  SiVuedotjs,
} from "react-icons/si";

const LOGOS: Record<string, IconType | typeof Database> = {
  AWS: FaAws,
  Docker: SiDocker,
  Express: SiExpress,
  FastAPI: SiFastapi,
  Flask: SiFlask,
  GCP: SiGooglecloud,
  Git: SiGit,
  "Hugging Face": SiHuggingface,
  JavaScript: SiJavascript,
  LangChain: SiLangchain,
  Linux: SiLinux,
  MongoDB: SiMongodb,
  MySQL: GrMysql,
  "Next.js": SiNextdotjs,
  "Node.js": SiNodedotjs,
  Ollama: SiOllama,
  PostgreSQL: SiPostgresql,
  PyTorch: SiPytorch,
  Python: SiPython,
  Qdrant: Database,
  React: SiReact,
  "Tailwind CSS": SiTailwindcss,
  TensorFlow: SiTensorflow,
  TypeScript: SiTypescript,
  "Vue.js": SiVuedotjs,
};

/** A tool's name, with its logo when it has one, so a list can be read at a glance. */
export function Tool({ name }: { name: string }) {
  const Logo = LOGOS[name];
  return (
    <>
      {Logo && <Logo size={17} aria-hidden className="shrink-0 text-accent" />}
      {name}
    </>
  );
}
