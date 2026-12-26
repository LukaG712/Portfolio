import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { TraceApp } from "./TraceApp";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <TraceApp />
  </StrictMode>
);
