// Self-contained starter styles. Only ship the tokens and selectors used by the public template.
import { createHash } from "node:crypto";
import process from "node:process";
import postcss from "postcss";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { format } from "prettier";
const read = (path) =>
  postcss.parse(readFileSync("packages/" + path + ".css", "utf8"));
const css = postcss.root();
for (const name of [
  "tokens/brand",
  "tokens/tokens",
  "css/application",
  "css/styles",
]) {
  const sheet = read(name);
  sheet.walkComments((c) => c.remove());
  sheet.walkAtRules("import", (rule) => rule.remove());
  if (name === "tokens/tokens") {
    // Respect the OS on first paint, including when JavaScript is unavailable.
    for (const mode of ["light", "dark"]) {
      const rule = sheet.nodes.find(
        (n) => n.selector === '[data-py-theme="' + mode + '"]',
      );
      const auto = rule.clone({ selector: '[data-py-theme="auto"]' });
      if (mode === "light") sheet.append(auto);
      else
        sheet.append(
          postcss
            .atRule({ name: "media", params: "(prefers-color-scheme: dark)" })
            .append(auto),
        );
    }
  }
  if (name.startsWith("css/")) {
    sheet.walkRules((rule) => {
      const selectors = rule.selectors.filter((s) =>
        /^\.py-(card|button|badge|canvas)(?:\b|--)/.test(s),
      );
      if (!selectors.length) rule.remove();
      else rule.selectors = selectors;
    });
    sheet.walkAtRules((rule) => {
      if (!rule.nodes?.length) rule.remove();
    });
  }
  css.append(sheet.nodes.slice());
}
const output = await format(
  "/* Pyahu Design System · Generated starter styles. Place application overrides in globals.css. */\n" +
    css.toString(),
  { parser: "css" },
);
assert(!output.includes("@import") && !output.includes("url("));
for (const selector of [
  ".py-button--primary",
  ".py-card",
  ".py-badge--positive",
  ".py-canvas",
])
  assert(output.includes(selector));
mkdirSync("dist", { recursive: true });
const hash = createHash("sha256").update(output).digest("hex");
const file = "/* SHA-256 " + hash + " */\n" + output;
writeFileSync("dist/pyahu.css", file);
if (process.argv[2] === "--check") {
  const target =
    process.argv[3] ??
    "../initializer/templates/nextjs/frontends/web/src/app/pyahu.css";
  assert(
    readFileSync(target, "utf8") === file,
    "Starter differs from " + target,
  );
  globalThis.console.log("Starter matches SHA-256", hash);
}
