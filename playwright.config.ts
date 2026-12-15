import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4173";
export default defineConfig({
  testDir: "./tests",
  snapshotPathTemplate: "{testDir}/visual/{arg}{ext}",
  use: { baseURL, trace: "retain-on-failure" },
  webServer: {
    command:
      "npm run preview -w @pyahu/lab -- --host 127.0.0.1 --port 4173 --strictPort",
    url: baseURL,
  },
});
