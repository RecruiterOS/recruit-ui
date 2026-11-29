/**
 * Recruit UI for a page with no build step (a page Claude hosts, a CodePen):
 * one ES module with React, the kit and its styles inside.
 *
 *   <script type="module">
 *     import { React, createRoot, CandidateReviewCard } from "https://cdn.jsdelivr.net/npm/@recruiteros/recruit-ui@<version>/dist/browser/recruit-ui.js";
 *   </script>
 *
 * The styles are added to the page when the module loads, once.
 */
import css from "./styles.generated.css";
import * as React from "react";
import { createRoot } from "react-dom/client";

if (typeof document !== "undefined" && !document.querySelector("style[data-recruit-ui]")) {
  const style = document.createElement("style");
  style.setAttribute("data-recruit-ui", "");
  style.textContent = css;
  document.head.appendChild(style);
}

export { React, createRoot };
export * from "../src/index";
