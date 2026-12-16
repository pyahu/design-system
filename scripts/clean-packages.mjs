// Exclude stale entry points when a source moves to a different package.
import { readdirSync, rmSync } from "node:fs";
for (const item of readdirSync("packages", { withFileTypes: true })) {
  if (!item.isDirectory() || item.name === "tokens") continue;
  const dir = "packages/" + item.name;
  rmSync(dir + "/dist", { recursive: true, force: true });
  rmSync(dir + "/tsconfig.tsbuildinfo", { force: true });
}
