import React from "react";
import ContactForm from "../Components/Contact/ContactForm";
import Seo from "../Components/Seo/Seo";

const Contact: React.FC = () => {
  return (
    <div className="font-codefont min-h-[80vh] w-full bg-cream px-4 pb-24 pt-28 md:px-8 md:pt-36">
      <Seo
        title="Contact"
        description="Get in touch with Abdul Sami — AI researcher and full-stack developer. Available for AI/ML, research, and full-stack collaborations."
        path="/contact"
      />
      <div className="mx-auto max-w-6xl">
        <ContactForm />
      </div>
    </div>
  );
};

export default Contact;
