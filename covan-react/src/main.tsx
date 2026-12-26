import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./portal.css";
import "./theme-google-education.css";
import App from "./App";
import { Toaster } from "@/components/motion/animated-toast-stack";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
    <Toaster position="top-center" />
  </StrictMode>,
);
