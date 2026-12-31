import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
    plugins: [react()],

    server: {
        port: 5176,
        strictPort: true,
    },

    resolve: {
        alias: {
            // Application source
            "@": fileURLToPath(
                new URL("./src", import.meta.url)
            ),

            // Official DAMap framework (Git submodule)
            "@damap": fileURLToPath(
                new URL("./src/libs/damap", import.meta.url)
            ),

            // Proposed DAMap framework enhancements
            "@damap_update": fileURLToPath(
                new URL("./src/libs/damap_update", import.meta.url)
            ),
        },

        dedupe: [
            "react",
            "react-dom",
            "react-router-dom",
        ],
    },
});