import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { PulseApp } from "./PulseApp";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PulseApp />
  </StrictMode>
);
