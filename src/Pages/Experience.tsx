import React from "react";
import ExperienceComponent from "../Components/Experience/Experience";
import Seo from "../Components/Seo/Seo";

const Experience: React.FC = () => {
  return (
    <div className="pt-28">
      <Seo
        title="Experience"
        description="Abdul Sami's professional journey across AI engineering, federated-learning research, and full-stack development."
        path="/experience"
      />
      <ExperienceComponent />
    </div>
  );
};

export default Experience;
