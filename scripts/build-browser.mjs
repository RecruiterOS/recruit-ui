/**
 * dist/browser/recruit-ui.js: Recruit UI for a page with no build step, such
 * as a page Claude hosts, which can load scripts only from a public CDN and
 * stylesheets from nowhere. One ES module holding React, the kit, the
 * components and their compiled styles. See browser/entry.ts.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, statSync } from "node:fs";
import { build } from "esbuild";

const css = "browser/styles.generated.css";
execFileSync("npx", ["@tailwindcss/cli", "-i", "browser/styles.css", "-o", css, "--minify"], { stdio: "inherit" });
mkdirSync("dist/browser", { recursive: true });
await build({
  entryPoints: ["browser/entry.ts"],
  outfile: "dist/browser/recruit-ui.js",
  bundle: true,
  format: "esm",
  platform: "browser",
  target: "es2020",
  minify: true,
  jsx: "automatic",
  loader: { ".css": "text" },
  define: { "process.env.NODE_ENV": '"production"' },
  legalComments: "linked",
});
const kb = Math.round(statSync("dist/browser/recruit-ui.js").size / 1024);
console.log(`Wrote dist/browser/recruit-ui.js (${kb} KB)`);
