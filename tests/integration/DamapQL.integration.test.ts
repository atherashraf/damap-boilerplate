import { describe, expect, it } from "vitest";

import {
    getDamapConfig,
    isLocalAuthMode,
} from "@damap/config";

describe("DAMapQL Integration", () => {
    it("initializes DAMap in server mode", () => {
        const config = getDamapConfig();

        expect(config.authentication.mode).toBe("server");

        expect(isLocalAuthMode()).toBe(false);

        expect(config.appUrl).toMatch(/^https?:\/\//);

        expect(config.mapUrl).toBe(config.appUrl);
    });

    it("connects to DAMapQL", async () => {
        const { appUrl, endpoint } = getDamapConfig();

        const pingPath = (
            import.meta.env.VITE_TEST_PING_PATH?.trim()
            || "/ping"
        ).replace(/^\/+/, "");

        const url =
            `${appUrl}${endpoint ?? ""}/${pingPath}`;

        const response = await fetch(url, {
            method: "GET",
            redirect: "error",
            signal: AbortSignal.timeout(15000),
        });

        expect(
            response.ok,
            `GET ${url}: HTTP ${response.status}`,
        ).toBe(true);

        // Ensure Nginx is not returning the React index.html.
        expect(
            response.headers.get("content-type") ?? "",
        ).not.toMatch(/text\/html/i);
    });
});