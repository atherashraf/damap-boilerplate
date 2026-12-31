import { defineConfig, devices } from "@playwright/test";
import { existsSync } from "node:fs";
import { env, loadEnvFile } from "node:process";

// Local overrides take precedence over shared test defaults.
for (const file of [".env.test.local", ".env.test"]) {
    if (existsSync(file)) loadEnvFile(file);
}

export default defineConfig({
    testDir: "./tests/smoke",
    testMatch: "**/*.smoke.spec.ts",

    timeout: 180_000,
    expect: {
        timeout: 30_000,
    },

    fullyParallel: false,
    workers: 1,
    retries: 0,

    reporter: "list",
    outputDir: "node_modules/.cache/playwright-smoke",

    use: {
        baseURL: env.PLAYWRIGHT_BASE_URL || "http://localhost:5176",
        actionTimeout: 30_000,
        navigationTimeout: 30_000,

        // Opt in to debugging artifacts only for non-sensitive tests.
        trace: "off",
        screenshot: "off",
        video: "off",
    },

    projects: [
        {
            name: "chromium",
            use: { ...devices["Desktop Chrome"] },
        },
    ],
});
