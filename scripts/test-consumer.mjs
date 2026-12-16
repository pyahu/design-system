import { pack, manifests } from "./pack.mjs";
import { execFileSync, spawn } from "node:child_process";
import {
  mkdtempSync,
  writeFileSync,
  cpSync,
  existsSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import assert from "node:assert/strict";
import process from "node:process";
import { chromium, expect } from "@playwright/test";
import { build } from "vite";
import { gzipSync } from "node:zlib";

const root = mkdtempSync(join(tmpdir(), "pyahu-consumer-"));
const env = { ...process.env, NEXT_TELEMETRY_DISABLED: "1" };
const exec = (file, args, cwd = root) =>
  execFileSync(file, args, { cwd, env, stdio: "inherit" });
let server, browser;
try {
  const packages = Object.keys(manifests);
  const manifest = (name) => manifests[name];
  const files = pack(root);
  const archives = (names) =>
    names.map((name) => "./" + files["@pyahu/" + name].filename);
  const core = ["tokens", "css", "react"];
  writeFileSync(
    join(root, "package.json"),
    JSON.stringify({ private: true, type: "module" }),
  );
  exec("npm", [
    "install",
    "--prefer-offline",
    "--ignore-scripts",
    "--no-fund",
    "--no-audit",
    ...archives(core),
    "react@19.3.1",
    "react-dom@19.3.1",
    "@types/react@19.3.4",
    "@types/react-dom@19",
    "next@16.5.2",
    "@tanstack/react-query@5.108.7",
  ]);
  const entries = Object.keys(manifest("react").exports).map((entry) =>
    entry.replace(/^\./, "@pyahu/react"),
  );
  exec(process.execPath, [
    "--conditions=development",
    "--input-type=module",
    "--eval",
    `for (const name of ${JSON.stringify(entries)}) {
      if (!import.meta.resolve(name).endsWith(".js")) throw new Error(name + " must resolve to JavaScript");
    }`,
  ]);
  for (const name of [
    "recharts",
    "@tiptap/core",
    "@daypicker/react",
    "@tanstack/react-table",
    "react-hook-form",
  ])
    assert(
      !existsSync(join(root, "node_modules", name)),
      name + " leaked into the core install",
    );
  exec("npm", [
    "install",
    "--prefer-offline",
    "--ignore-scripts",
    "--no-audit",
    "--no-fund",
    ...archives(packages.filter((name) => !core.includes(name))),
  ]);
  for (const name of packages) {
    for (const entry of Object.values(manifest(name).exports)) {
      for (const path of typeof entry === "string"
        ? [entry]
        : Object.values(entry))
        assert(
          existsSync(join(root, "node_modules/@pyahu", name, path)),
          name + " missing " + path,
        );
    }
  }
  writeFileSync(
    join(root, "index.html"),
    '<script type="module" src="/entry.tsx"></script>',
  );
  const imports = packages
    .filter((name) => !core.includes(name) || name === "react")
    .flatMap((name) =>
      Object.keys(manifest(name).exports)
        .filter((x) => x !== "." || name !== "react")
        .map((x) => '()=>import("@pyahu/' + name + x.slice(1) + '")'),
    );
  writeFileSync(
    join(root, "entry.tsx"),
    'import {Button} from "@pyahu/react";import "@pyahu/css/styles.css";console.log(Button,[' +
      imports +
      "]);",
  );
  writeFileSync(join(root, "style.d.ts"), 'declare module "*.css" {}');
  exec(resolve("node_modules/.bin/tsc"), [
    "--strict",
    "--module",
    "esnext",
    "--moduleResolution",
    "bundler",
    "--jsx",
    "react-jsx",
    "--noEmit",
    "entry.tsx",
    "style.d.ts",
  ]);
  const result = await build({
    root,
    configFile: false,
    logLevel: "error",
    build: { write: false },
  });
  const chunks = result.output.filter((x) => x.type === "chunk");
  const seen = new Set();
  function visit(chunk) {
    if (seen.has(chunk)) return;
    seen.add(chunk);
    for (const id of chunk.moduleIds)
      assert(!/node_modules\/(recharts|@tiptap|@base-ui)\//.test(id), id);
    for (const id of chunk.imports)
      visit(chunks.find((x) => x.fileName === id));
  }
  visit(chunks.find((x) => x.isEntry));
  const bytes = [...seen].reduce((n, c) => n + gzipSync(c.code).length, 0);
  globalThis.console.log("Button entry, compressed bytes", bytes);
  assert(bytes < 90000, "Review the initial JS budget");
  cpSync("tests/consumer/app", join(root, "app"), { recursive: true });
  const next = join(root, "node_modules/.bin/next");
  exec(next, ["build"]);
  server = spawn(next, ["start", "-H", "127.0.0.1", "-p", "4198"], {
    cwd: root,
    env,
    stdio: "inherit",
  });
  browser = await chromium.launch();
  const p = await browser.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  const url = "http://127.0.0.1:4198";
  for (let n = 0; n < 60; n++) {
    assert.equal(server.exitCode, null);
    if (
      await globalThis
        .fetch(url)
        .then((r) => r.ok)
        .catch(() => false)
    )
      break;
    await wait(200);
  }
  await p.goto(url);
  await expect(p.getByRole("button", { name: "Search" })).toHaveCSS(
    "background-color",
    "rgb(238, 28, 39)",
  );
  await p.getByRole("textbox", { name: "Notes" }).fill("Updated");
  await p.locator(".rdp-day_button").first().click();
  await expect(p.locator(".rdp-selected")).toHaveCount(1);
  await p.getByText("Next", { exact: true }).click();
  await p.getByText("Worker", { exact: true }).click();
  await expect(p.getByText("Production", { exact: true }).last()).toBeVisible();
  await p.getByLabel("Application name").fill("gateway");
  await p.getByRole("button", { name: "Search" }).click();
  await expect(p.locator(".py-table tbody tr").first()).toContainText(
    "Gateway",
  );
  await expect(p.getByText("3 jobs waiting")).toBeVisible();
  const queue = p.getByRole("region", { name: "Job queue" });
  const refresh = queue.getByRole("button", { name: "Refresh queue" });
  await p.route("**/api/queue", (route) =>
    route.fulfill({ json: { waiting: null } }),
  );
  await refresh.click();
  await expect(queue.getByRole("alert")).toContainText("Could not refresh");
  await expect(p.getByText("3 jobs waiting")).toBeVisible();
  await p.unroute("**/api/queue");
  await p.route("**/api/queue", (route) =>
    route.fulfill({ json: { waiting: 0 } }),
  );
  await refresh.click();
  await expect(p.getByText("Queue empty")).toBeVisible();
  await expect(queue.getByRole("alert")).toHaveCount(0);
  await p.goto(url + "/portal");
  await expect(p.getByRole("navigation", { name: "Workspace" })).toBeVisible();
  await p.getByRole("button", { name: "Applications" }).press("Enter");
  await p.getByRole("menuitem", { name: "Directory" }).press("Enter");
  await expect(p.getByRole("button", { name: "Search" })).toBeVisible();
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  server?.kill();
  rmSync(root, { recursive: true, force: true });
}
