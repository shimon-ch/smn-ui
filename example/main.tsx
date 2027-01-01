import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Example } from "./page.tsx";

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <StrictMode>
      <Example worst={new URLSearchParams(location.search).has("worst")} />
    </StrictMode>,
  );
}
