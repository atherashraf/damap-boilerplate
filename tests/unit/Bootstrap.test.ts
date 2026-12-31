import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const read = (relativePath: string) =>
    readFileSync(
        new URL(relativePath, import.meta.url),
        "utf8",
    );

describe("Application bootstrap contract", () => {
    it("loads the DAMap bootstrap before mounting React", () => {
        const source = read("../../src/main.tsx");

        const bootstrap = source.indexOf(
            'import "./app/AppBootstrap"',
        );

        const render = source.indexOf(
            "ReactDOM.createRoot",
        );

        expect(bootstrap).toBeGreaterThanOrEqual(0);
        expect(render).toBeGreaterThan(bootstrap);
    });

    it("uses the local DAMap package path", () => {
        const manifest = JSON.parse(
            read("../../package.json"),
        ) as {
            dependencies: Record<string, string>;
        };

        expect(manifest.dependencies.damap).toBe(
            "file:src/libs/damap",
        );
    });
});