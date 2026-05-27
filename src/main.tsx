import React from "react";
import ReactDOM from "react-dom/client";
import { initSentry } from "./lib/TelemetryService";
import App from "./App";
import "./styles/globals.css";

// Initialize error tracking before anything else
initSentry();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
