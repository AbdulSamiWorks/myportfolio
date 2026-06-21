import React from "react";
import ServicesGrid from "../Components/ServiceGrid/ServiceGrid";
import Seo from "../Components/Seo/Seo";

const Services: React.FC = () => {
  return (
    <>
      <Seo
        title="Services"
        description="How Abdul Sami can help — AI/ML engineering, LLM & RAG systems, applied research, and full-stack web development."
        path="/services"
      />
      <ServicesGrid />
    </>
  );
};

export default Services;
