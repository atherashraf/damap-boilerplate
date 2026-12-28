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
                "./src/test/setup.ts",
            ],

            include: [
                "src/**/*.integration.{test,spec}.{ts,tsx}",
            ],

            exclude: [
                ...configDefaults.exclude,
                "src/libs/**",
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