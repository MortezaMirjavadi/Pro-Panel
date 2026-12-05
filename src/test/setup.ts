import "@testing-library/jest-dom/vitest";

/**
 * Node 22+ ships an experimental global `localStorage` that is unavailable
 * unless `--localstorage-file` is passed. It can shadow jsdom's implementation
 * and cause zustand's persist middleware to receive `undefined`. Provide a
 * small in-memory fallback so persisted stores work in unit tests.
 */
function ensureLocalStorage() {
  const existing =
    typeof globalThis !== "undefined"
      ? Object.getOwnPropertyDescriptor(globalThis, "localStorage")
      : undefined;
  // Accessing the Node experimental global emits a warning, so only probe it
  // when jsdom did not install its own implementation.
  if (existing && typeof existing.get === "function") {
    try {
      if (existing.get.call(globalThis)) return;
    } catch {
      // fall through to the polyfill
    }
  }

  const data = new Map<string, string>();
  const storage: Storage = {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (key: string) => (data.has(key) ? data.get(key)! : null),
    key: (index: number) => Array.from(data.keys())[index] ?? null,
    removeItem: (key: string) => {
      data.delete(key);
    },
    setItem: (key: string, value: string) => {
      data.set(key, String(value));
    },
  };

  Object.defineProperty(globalThis, "localStorage", {
    value: storage,
    configurable: true,
    writable: false,
  });
  if (typeof window !== "undefined") {
    Object.defineProperty(window, "localStorage", {
      value: storage,
      configurable: true,
      writable: false,
    });
  }
}

ensureLocalStorage();
