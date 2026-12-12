import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The browser always calls `/api/...` on its own origin; in dev and preview Vite
// forwards it to the Node API (server/api.mjs). In production the API lives on
// the same domain or you set VITE_API_URL at build time.
const target = process.env.API_URL || "http://127.0.0.1:8787";
const apiProxy = {
  "/api": { target, changeOrigin: true },
  // Operator videolari (Telegram’dan tushgan kliplar) API diskidan beriladi.
  "/media": { target, changeOrigin: true },
};

export default defineConfig({
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    allowedHosts: true,
    port: 5173,
    proxy: apiProxy,
  },
  preview: {
    host: "0.0.0.0",
    allowedHosts: true,
    proxy: apiProxy,
  },
});
