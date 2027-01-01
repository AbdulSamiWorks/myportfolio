import { lazy } from "react";
import { Route, Routes } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";
import { Shell } from "./Shell.tsx";

/** Each page is its own file, so a visitor only downloads what they open. */
const LOAD = {
  Home: () => import("./routes/Home.tsx"),
  Work: () => import("./routes/Work.tsx"),
  Research: () => import("./routes/Research.tsx"),
  Certificates: () => import("./routes/Certificates.tsx"),
  About: () => import("./routes/About.tsx"),
  Contact: () => import("./routes/Contact.tsx"),
  Links: () => import("./routes/Links.tsx"),
  NotFound: () => import("./routes/NotFound.tsx"),
};

const Home = lazy(LOAD.Home);
const Work = lazy(LOAD.Work);
const Research = lazy(LOAD.Research);
const Certificates = lazy(LOAD.Certificates);
const About = lazy(LOAD.About);
const Contact = lazy(LOAD.Contact);
const Links = lazy(LOAD.Links);
const NotFound = lazy(LOAD.NotFound);

/** The same tree in the browser and in the build, which writes each page out as HTML. */
export function App() {
  return (
    <>
      <Routes>
        <Route element={<Shell />}>
          <Route index element={<Home />} />
          <Route path="projects" element={<Work />} />
          <Route path="research" element={<Research />} />
          <Route path="certificationsAndCourses" element={<Certificates />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="linktree" element={<Links />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      <Analytics />
    </>
  );
}

/** Fetches the other pages while the visitor reads this one, so the next click is instant. */
export function fetchOtherPages(): void {
  for (const load of Object.values(LOAD)) void load().catch(() => {});
}
