import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// `netlify dev` runs Vite and the function together, so /api/chat works locally.
export default defineConfig({
  plugins: [react()],
});
