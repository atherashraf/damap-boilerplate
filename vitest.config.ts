import {
    configDefaults,
    defineConfig,
    mergeConfig,
} from "vitest/config";

import viteConfig from "./vite.config.ts";

export default mergeConfig(
    viteConfig,
    defineConfig({
        test: {
            globals: true,
            environment: "node",

            include: [
                "tests/unit/**/*.{test,spec}.{ts,tsx}",
                "tests/components/**/*.{test,spec}.{ts,tsx}",
            ],

            exclude: [
                ...configDefaults.exclude,
                "src/libs/**",
                "tests/**/*.integration.{test,spec}.{ts,tsx}",
                "tests/**/*.smoke.{test,spec}.{ts,tsx}",
            ],

            server: {
                deps: {
                    inline: ["geostyler-legend", "ol"],
                },
            },

            testTimeout: 15000,

            clearMocks: true,
            restoreMocks: true,
        },
    }),
);