import React from "react";
import Project from "../Components/Project/Project";
import Seo from "../Components/Seo/Seo";

const Projects: React.FC = () => {
  return (
    <div className="pb-24 pt-28 md:pt-32">
      <Seo
        title="Projects"
        description="Selected work by Abdul Sami — applied AI/ML research, RAG/LLM apps, full-stack web platforms, and systems projects."
        path="/projects"
      />
      <Project />
    </div>
  );
};

export default Projects;
