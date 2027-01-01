import { StrictMode, lazy } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";
import "./index.css";
import { Shell } from "./Shell.tsx";
import Home from "./routes/Home.tsx";

const Work = lazy(() => import("./routes/Work.tsx"));
const Research = lazy(() => import("./routes/Research.tsx"));
const Certificates = lazy(() => import("./routes/Certificates.tsx"));
const About = lazy(() => import("./routes/About.tsx"));
const Contact = lazy(() => import("./routes/Contact.tsx"));
const Links = lazy(() => import("./routes/Links.tsx"));
const NotFound = lazy(() => import("./routes/NotFound.tsx"));

/** Addresses from the old site. vercel.json has the same list for new visits. */
const MOVED: Record<string, string> = {
  skills: "/about#skills",
  experience: "/about#experience",
  events: "/about#hackathons",
  blogs: "/about#writing",
  services: "/projects",
  work: "/projects",
  certificates: "/certificationsAndCourses",
};

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<Shell />}>
          <Route index element={<Home />} />
          <Route path="projects" element={<Work />} />
          <Route path="research" element={<Research />} />
          <Route path="certificationsAndCourses" element={<Certificates />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="linktree" element={<Links />} />
          {Object.entries(MOVED).map(([from, to]) => (
            <Route key={from} path={from} element={<Navigate to={to} replace />} />
          ))}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      <Analytics />
    </BrowserRouter>
  </StrictMode>,
);
