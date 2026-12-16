import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import ts from "typescript";
import { manifests, version } from "./pack.mjs";
const out = "apps/lab/public";
mkdirSync(out, { recursive: true });
const entries = Object.entries(manifests).flatMap(([name, pkg]) =>
  Object.entries(pkg.exports).flatMap(([subpath, entry]) => {
    if (!entry.types) return [];
    const file = "packages/" + name + "/" + entry.types.slice(2);
    return [
      {
        name: pkg.name + subpath.slice(1),
        file,
        source: entry["pyahu-source"]
          ? "packages/" + name + "/" + entry["pyahu-source"].slice(2)
          : file.replace(".d.ts", ".js"),
      },
    ];
  }),
);
const program = ts.createProgram(
  entries.map((e) => e.file),
  {
    skipLibCheck: true,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
  },
);
const checker = program.getTypeChecker();
const modules = entries.map(({ name, file, source }) => {
  const symbol = checker.getSymbolAtLocation(program.getSourceFile(file));
  const names = checker
    .getExportsOfModule(symbol)
    .map((x) => x.getName())
    .sort();
  const example = file.split("/").pop().split(".")[0];
  const route =
    example === "portal"
      ? "#portal"
      : example === "table"
        ? "#console"
        : ["index", "server", "theme"].includes(example)
          ? "#components"
          : "#components/" + example;
  return { name, exports: names, source, demo: "/lab/" + route };
});
const catalog = {
  routes: [
    "/lab/#projects",
    "/lab/#portal",
    "/lab/#portal/orders",
    "/lab/#portal/billing",
    "/lab/#patterns",
    "/lab/#console",
    "/lab/#console/releases",
    "/lab/#console/resources",
    "/lab/#components",
    ...new Set(
      modules.filter((m) => m.demo.includes("#components/")).map((m) => m.demo),
    ),
  ],
  version,
  modules,
  styles: Object.values(manifests).flatMap((pkg) =>
    Object.keys(pkg.exports)
      .filter((x) => x.endsWith(".css"))
      .map((x) => pkg.name + x.slice(1)),
  ),
};
const content = JSON.stringify(catalog, null, 2) + "\n";
writeFileSync(out + "/catalog.json", content);
writeFileSync(
  out + "/llms.txt",
  [
    "# Pyahu Design System",
    "",
    "> React components, scoped CSS and theme tokens for web applications.",
    "",
    "## Guides",
    "- [Adoption and usage](/docs/)",
    "- [Next.js and Spring Boot](https://initializer.pyahu.io/guides/nextjs/)",
    "- [Reference portal](/lab/#portal)",
    "- [Application patterns](/lab/#patterns)",
    "- [Component catalog](/catalog.json)",
    "- [Coding agent skill](https://github.com/pyahu/design-system/tree/main/skills/pyahu-design-system)",
    "",
    "## Exports in " + version,
    ...modules.map(
      (m) => "- [" + m.name + "](" + m.demo + ") — " + m.exports.join(", "),
    ),
    "",
    "## CSS",
    ...catalog.styles.map((s) => "- " + s),
    "",
  ].join("\n"),
);
const tokens = "packages/tokens/dist/pyahu.tokens.json";
copyFileSync(tokens, out + "/pyahu.tokens.json");
copyFileSync("dist/pyahu.css", out + "/pyahu.css");
const sample = readFileSync("apps/lab/src/examples/index.tsx", "utf8");
for (const m of modules.filter((m) => m.demo.startsWith("/lab/#components/"))) {
  if (!sample.includes('"' + m.name + '"'))
    throw new Error("Missing UI Lab example for " + m.name);
}
