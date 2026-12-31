import { MemoryStorage } from "./memoryStorage";

// ============================================================
// Browser Compatibility for Node Environment
// ============================================================

if (typeof globalThis.window === "undefined") {
    const localStorage = new MemoryStorage();
    const sessionStorage = new MemoryStorage();

    const windowEvents = new EventTarget();

    Object.defineProperty(globalThis, "localStorage", {
        value: localStorage,
        configurable: true,
        writable: true,
    });

    Object.defineProperty(globalThis, "sessionStorage", {
        value: sessionStorage,
        configurable: true,
        writable: true,
    });

    Object.defineProperty(globalThis, "window", {
        value: {
            localStorage,
            sessionStorage,

            addEventListener:
                windowEvents.addEventListener.bind(windowEvents),

            removeEventListener:
                windowEvents.removeEventListener.bind(windowEvents),

            dispatchEvent:
                windowEvents.dispatchEvent.bind(windowEvents),

            setTimeout: globalThis.setTimeout,
            clearTimeout: globalThis.clearTimeout,

            setInterval: globalThis.setInterval,
            clearInterval: globalThis.clearInterval,

            location: new URL("http://localhost:5173/"),
        },
        configurable: true,
        writable: true,
    });
}

// ============================================================
// Backend Configuration
// ============================================================

const rawBackendUrl =
    import.meta.env.VITE_TEST_BACKEND_URL?.trim();

if (!rawBackendUrl) {
    throw new Error(
        "VITE_TEST_BACKEND_URL is not configured. " +
        "Copy .env.test.example to .env.test.local.",
    );
}

const backend = new URL(rawBackendUrl);

if (
    !["http:", "https:"].includes(backend.protocol) ||
    backend.username ||
    backend.password ||
    backend.search ||
    backend.hash
) {
    throw new Error("Invalid test backend URL.");
}

const backendUrl = backend.href.replace(/\/+$/, "");

const rawEndpoint =
    import.meta.env.VITE_TEST_API_ENDPOINT?.trim() ?? "/api";

const normalizedEndpoint =
    rawEndpoint.replace(/^\/+|\/+$/g, "");

const endpoint =
    normalizedEndpoint ? `/${normalizedEndpoint}` : "";

// ============================================================
// Initialize DAMap
// ============================================================

// Import after browser compatibility has been established.
const { initDamap } = await import("@damap/config");

initDamap({
    appUrl: backendUrl,
    mapUrl: backendUrl,

    appPort: undefined,
    mapPort: undefined,

    endpoint,

    appName: "DAMap Integration Tests",

    authentication: {
        mode: "server",
    },

    mapExtent: [
        6800000,
        2700000,
        8600000,
        4500000,
    ],
});