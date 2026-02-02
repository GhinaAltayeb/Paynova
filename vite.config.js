import { defineConfig } from "vite";
import path from "path";
import tailwindcss from "@tailwindcss/vite";
import basicSsl from "@vitejs/plugin-basic-ssl";

import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), basicSsl()],
  // base: process.env.VITE_BASE_PATH || "/Paynova-Smart-bank-system",
  server: {
    https: true, // 👈 Enables HTTPS
    port: 5173, // optional,
    host: true,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  base: "/Paynova/",
});
