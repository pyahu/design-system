import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import assert from "node:assert/strict";

export const manifests = Object.fromEntries(
  readdirSync("packages", { withFileTypes: true })
    .filter((x) => x.isDirectory())
    .map(({ name }) => {
      const pkg = JSON.parse(
        readFileSync("packages/" + name + "/package.json", "utf8"),
      );
      assert(pkg.private && pkg.name === "@pyahu/" + name);
      return [name, pkg];
    }),
);
export const version = manifests.react.version;
export function pack(dir) {
  mkdirSync(dir, { recursive: true });
  const artifacts = {};
  for (const pkg of Object.values(manifests)) {
    assert.equal(pkg.version, version);
    for (const [name, dep] of Object.entries(pkg.dependencies ?? {}))
      if (name.startsWith("@pyahu/")) assert.equal(dep, version);
    copyFileSync("LICENSE", join("packages", pkg.name.slice(7), "LICENSE"));
    const filename = execFileSync(
      "npm",
      ["pack", "--silent", "--pack-destination", dir, "-w", pkg.name],
      { encoding: "utf8" },
    )
      .trim()
      .split("\n")
      .at(-1);
    const sha256 = createHash("sha256")
      .update(readFileSync(join(dir, filename)))
      .digest("hex");
    artifacts[pkg.name] = { filename, sha256 };
  }
  writeFileSync(
    join(dir, "manifest.json"),
    JSON.stringify({ version, artifacts }, null, 2) + "\n",
  );
  return artifacts;
}
if (import.meta.main) pack(join("dist", "packages", version));
