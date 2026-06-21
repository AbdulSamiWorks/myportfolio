import { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";
import OutletCom from "./OutletCom.tsx";
import App from "./App.tsx";

// Code-split routes so the initial bundle stays small.
const About = lazy(() => import("./Pages/About.tsx"));
const Services = lazy(() => import("./Pages/Services.tsx"));
const Projects = lazy(() => import("./Pages/Projects.tsx"));
const Research = lazy(() => import("./Pages/Research.tsx"));
const Experience = lazy(() => import("./Pages/Experience.tsx"));
const Events = lazy(() => import("./Pages/Events.tsx"));
const Skills = lazy(() => import("./Pages/Skills.tsx"));
const Contact = lazy(() => import("./Pages/Contact.tsx"));
const Linktree = lazy(() => import("./Pages/Linktree.tsx"));
const Certifications = lazy(() => import("./Pages/Certifications.tsx"));
const Blogs = lazy(() => import("./Components/Blogs/Blogs.tsx"));
const NotFound = lazy(() => import("./Pages/NotFound.tsx"));

const Loader = () => (
  <div className="flex min-h-screen items-center justify-center bg-cream">
    <div className="h-10 w-10 animate-spin rounded-full border-4 border-black border-t-transparent" />
  </div>
);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <Suspense fallback={<Loader />}>
        <Routes>
          <Route path="/" element={<OutletCom />}>
            <Route index element={<App />} />
            <Route path="about" element={<About />} />
            <Route path="services" element={<Services />} />
            <Route path="skills" element={<Skills />} />
            <Route path="projects" element={<Projects />} />
            <Route path="research" element={<Research />} />
            <Route path="experience" element={<Experience />} />
            <Route path="events" element={<Events />} />
            <Route path="certificationsAndCourses" element={<Certifications />} />
            <Route path="blogs" element={<Blogs />} />
            <Route path="contact" element={<Contact />} />
            <Route path="linktree" element={<Linktree />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
      <Analytics />
    </BrowserRouter>
  </StrictMode>
);
