import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./theme.css";

// Entrada del APK: sin SDK del Space ni servidor. El guardado es local
// (ver api.ts) y todo el juego viaja empaquetado en assets.
const rootEl = document.getElementById("root");
if (!rootEl) {
  throw new Error("missing root element");
}

createRoot(rootEl).render(
  <StrictMode>
    <div className="h-full w-full">
      <App />
    </div>
  </StrictMode>,
);
