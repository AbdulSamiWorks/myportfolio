import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import { App, fetchOtherPages } from "./App.tsx";

const root = document.getElementById("root")!;
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

// A built page already holds its HTML and only has to come alive. `npm run dev` starts empty.
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);

const whenQuiet = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 1500));
window.addEventListener("load", () => whenQuiet(fetchOtherPages), { once: true });
