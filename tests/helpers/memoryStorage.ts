export class MemoryStorage implements Storage {
    private readonly data = new Map<string, string>();

    get length(): number {
        return this.data.size;
    }

    clear(): void {
        this.data.clear();
    }

    getItem(key: string): string | null {
        return this.data.get(String(key)) ?? null;
    }

    setItem(key: string, value: string): void {
        this.data.set(String(key), String(value));
    }

    removeItem(key: string): void {
        this.data.delete(String(key));
    }

    key(index: number): string | null {
        return Array.from(this.data.keys())[index] ?? null;
    }
}