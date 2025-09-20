import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"), // Keep your alias
    },
  },
  server: {
    proxy: {
      // Proxy all /api requests to your backend
      "/api": {
        target: "http://localhost:5000", // Backend URL
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
