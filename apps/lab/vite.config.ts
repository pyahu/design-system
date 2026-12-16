import { defineConfig, defaultClientConditions } from "vite";
import react from "@vitejs/plugin-react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { marked } from "marked";

const header = `<a class="skip" href="#content">Skip to content</a>
<header><div class="wrap bar">
<a class="logo" href="/" aria-label="Pyahu Design System"><img width="98" height="31" alt="Pyahu" src="/logo.svg"/><span>Design</span></a>
<nav aria-label="Main"><a href="/docs/">Docs</a><a href="/lab/#components">Components</a><a href="/lab/#patterns">Patterns</a><a href="https://github.com/pyahu/design-system">GitHub <span aria-hidden="true">↗</span></a></nav>
<button id="mode" class="py-button py-button--ghost" aria-label="Switch to light theme" hidden></button></div></header>`;
const footer = `<footer class="wrap bar"><a href="https://pyahu.io">Pyahu</a><a href="https://pyahu.io/docs">Platform docs</a><a href="/catalog.json">Catalog JSON</a><a href="/llms.txt">llms.txt</a><a href="https://github.com/pyahu/design-system/tree/main/skills/pyahu-design-system">Agent skill</a></footer>`;
function guide() {
  const markdown = readFileSync(resolve("../../docs/guide.md"), "utf8");
  const sections: string[] = [];
  const article = marked
    .parse(markdown, { async: false })
    .replace(/<h2>(.*?)<\/h2>/g, (_, label: string) => {
      const id = label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      sections.push(`<a href="#${id}">${label}</a>`);
      return `<h2 id="${id}">${label}</h2>`;
    });
  return (
    '<nav aria-label="On this page">' +
    sections.join("") +
    "</nav><article>" +
    article +
    "</article>"
  );
}
function moduleLinks() {
  const {
    modules,
  }: { modules: { name: string; source: string; demo: string }[] } = JSON.parse(
    readFileSync(resolve("public/catalog.json"), "utf8"),
  );
  return modules
    .map(({ name, source, demo }) => {
      const id = demo.split("#")[1];
      const anchor = id.startsWith("components/") ? ` id="${id}"` : "";
      return `<li${anchor}><a href="https://github.com/pyahu/design-system/blob/main/${source}">${name}</a></li>`;
    })
    .join("");
}
export default defineConfig({
  plugins: [
    react(),
    {
      name: "pyahu-workspace-sources",
      apply: "serve",
      config: () => ({
        resolve: { conditions: ["pyahu-source", ...defaultClientConditions] },
      }),
    },
    {
      name: "pyahu-guides",
      transformIndexHtml(html) {
        return html
          .replace("<!-- HEADER -->", header)
          .replace("<!-- FOOTER -->", footer)
          .replace("<!-- MODULES -->", moduleLinks)
          .replace("<!-- GUIDE -->", guide);
      },
    },
  ],
  resolve: { dedupe: ["react", "react-dom"] },
  build: {
    rollupOptions: {
      input: {
        home: resolve("index.html"),
        lab: resolve("lab/index.html"),
        docs: resolve("docs/index.html"),
      },
    },
  },
  optimizeDeps: {
    entries: [
      "index.html",
      "lab/index.html",
      "docs/index.html",
      "src/examples/*.tsx",
      "src/project-editor.tsx",
    ],
  },
});
