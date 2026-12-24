import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { CardDemo } from "./CardDemo";
import "./index.css";

function App() {
  const [message, setMessage] = useState("");
  return (
    <main className="mx-auto max-w-180 px-6 py-12 font-sans">
      <h1 className="mb-6 text-section font-semibold text-ink">Suggestion card</h1>
      <CardDemo announce={setMessage} />
      <p role="status" className="sr-only">
        {message}
      </p>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
