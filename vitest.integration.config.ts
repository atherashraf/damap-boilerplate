import {
    configDefaults,
    defineConfig,
    mergeConfig,
} from "vitest/config";

import viteConfig from "./vite.config";

export default mergeConfig(
    viteConfig,
    defineConfig({
        test: {
            globals: true,
            environment: "node",

            setupFiles: [
                "./tests/helpers/setup.ts",
            ],

            include: [
                "tests/integration/**/*.{test,spec}.{ts,tsx}",
            ],

            exclude: [
                ...configDefaults.exclude,
                "src/libs/**",
                "tests/**/*.smoke.{test,spec}.{ts,tsx}",
            ],

            server: {
                deps: {
                    inline: ["geostyler-legend", "ol"],
                },
            },

            isolate: true,

            fileParallelism: false,
            maxWorkers: 1,

            testTimeout: 60000,
            hookTimeout: 60000,

            reporters: ["verbose"],

            clearMocks: true,
            restoreMocks: true,
        },
    }),
);