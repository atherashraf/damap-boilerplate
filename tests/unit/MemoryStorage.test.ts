import {
    beforeEach,
    describe,
    expect,
    it,
} from "vitest";

import { MemoryStorage } from "../helpers/memoryStorage";

describe("MemoryStorage", () => {
    let storage: MemoryStorage;

    beforeEach(() => {
        storage = new MemoryStorage();
    });

    it("starts empty", () => {
        expect(storage.length).toBe(0);
        expect(storage.getItem("token")).toBeNull();
    });

    it("stores and retrieves values", () => {
        storage.setItem("token", "test-token");

        expect(storage.getItem("token")).toBe(
            "test-token",
        );

        expect(storage.length).toBe(1);
    });

    it("updates existing values", () => {
        storage.setItem("token", "old");
        storage.setItem("token", "new");

        expect(storage.getItem("token")).toBe("new");
        expect(storage.length).toBe(1);
    });

    it("removes and clears values", () => {
        storage.setItem("token", "test-token");

        storage.removeItem("token");

        expect(storage.getItem("token")).toBeNull();

        storage.setItem("user", "{}");
        storage.clear();

        expect(storage.length).toBe(0);
    });

    it("isolates storage instances", () => {
        const other = new MemoryStorage();

        storage.setItem("token", "test-token");

        expect(other.getItem("token")).toBeNull();
    });
});