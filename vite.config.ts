import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            "@": fileURLToPath(new URL("./src", import.meta.url)),
            "@damap": fileURLToPath(new URL("./src/libs/damap", import.meta.url)),
        },
        dedupe: ["react", "react-dom", "react-router-dom"],
    },
});
