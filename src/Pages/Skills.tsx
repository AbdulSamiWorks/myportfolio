import React from "react";
import SkillsComponent from "../Components/Skills/Skills";
import Seo from "../Components/Seo/Seo";

const Skills: React.FC = () => {
  return (
    <>
      <Seo
        title="Skills"
        description="Abdul Sami's technical toolkit — AI engineering, LLM/RAG stack, backend systems, frontend, databases & cloud, and research methods."
        path="/skills"
      />
      <SkillsComponent />
    </>
  );
};

export default Skills;
