import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  resolve: { dedupe: ["react", "react-dom"] },
  // Discover lazy views on cold starts before the first navigation.
  optimizeDeps: {
    entries: ["index.html", "src/examples/*.tsx", "src/project-editor.tsx"],
  },
});
