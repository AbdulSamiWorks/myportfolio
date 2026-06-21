import React from "react";
import CertificationsAndCourses from "../Components/Certifications_&_Courses/Certifications_&_Courses.tsx";
import Seo from "../Components/Seo/Seo";

const Certifications: React.FC = () => {
  return (
    <div className="pt-28">
      <Seo
        title="Certifications & Courses"
        description="Verified certifications and courses completed by Abdul Sami across AI/ML, LLMs, MLOps, web development, and research methods."
        path="/certificationsAndCourses"
      />
      <CertificationsAndCourses />
    </div>
  );
};

export default Certifications;
