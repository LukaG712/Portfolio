import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RunwayApp } from "./RunwayApp";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RunwayApp />
  </StrictMode>
);
