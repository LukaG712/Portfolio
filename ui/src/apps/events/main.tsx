import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { EventsApp } from "./EventsApp";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <EventsApp />
  </StrictMode>
);
