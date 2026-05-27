import { describe, it, expect, beforeEach, vi } from "vitest";
import { useWindowStore } from "../useWindowStore";

// Mock TelemetryService to avoid side effects in tests
vi.mock("../../lib/TelemetryService", () => ({
  trackEvent: vi.fn(),
  captureError: vi.fn(),
  initSentry: vi.fn(),
}));

/**
 * Reset the store to a clean state before each test.
 * Zustand stores are singletons, so we must manually reset.
 */
function resetStore() {
  useWindowStore.setState({
    windows: {},
    topZIndex: 10,
    activeWindowId: null,
    isPaletteOpen: false,
    showDesktop: false,
    theme: "midnight",
    wallpaper: "",
    pinnedApps: [],
    unsavedWindows: {},
  });
}

describe("useWindowStore", () => {
  beforeEach(() => {
    resetStore();
    vi.clearAllMocks();
  });

  // ── openWindow ──────────────────────────────────────────────────────

  describe("openWindow", () => {
    it("creates a new window with correct defaults", () => {
      const { openWindow } = useWindowStore.getState();

      openWindow({ id: "dash", title: "Dashboard", componentName: "dash" });

      const { windows, activeWindowId, topZIndex } = useWindowStore.getState();
      expect(windows["dash"]).toBeDefined();
      expect(windows["dash"].title).toBe("Dashboard");
      expect(windows["dash"].isMinimized).toBe(false);
      expect(windows["dash"].isMaximized).toBe(false);
      expect(activeWindowId).toBe("dash");
      expect(topZIndex).toBe(11);
    });

    it("focuses an existing window instead of duplicating", () => {
      const { openWindow, minimizeWindow } = useWindowStore.getState();

      openWindow({ id: "dash", title: "Dashboard", componentName: "dash" });
      minimizeWindow("dash");

      // Re-open the same window
      openWindow({ id: "dash", title: "Dashboard", componentName: "dash" });

      const { windows, activeWindowId } = useWindowStore.getState();
      expect(Object.keys(windows)).toHaveLength(1);
      expect(windows["dash"].isMinimized).toBe(false);
      expect(activeWindowId).toBe("dash");
    });

    it("assigns cascading positions for multiple windows", () => {
      const { openWindow } = useWindowStore.getState();

      openWindow({ id: "w1", title: "W1", componentName: "w1" });
      openWindow({ id: "w2", title: "W2", componentName: "w2" });

      const { windows } = useWindowStore.getState();
      expect(windows["w1"].position).not.toEqual(windows["w2"].position);
    });

    it("clears dirty state when opening a new window", () => {
      const { markWindowDirty, openWindow } = useWindowStore.getState();

      markWindowDirty("dash");
      expect(useWindowStore.getState().unsavedWindows["dash"]).toBe(true);

      openWindow({ id: "dash", title: "Dashboard", componentName: "dash" });
      expect(useWindowStore.getState().unsavedWindows["dash"]).toBeUndefined();
    });
  });

  // ── focusWindow ─────────────────────────────────────────────────────

  describe("focusWindow", () => {
    it("sets activeWindowId and bumps zIndex", () => {
      const { openWindow, focusWindow } = useWindowStore.getState();

      openWindow({ id: "w1", title: "W1", componentName: "w1" });
      openWindow({ id: "w2", title: "W2", componentName: "w2" });

      const zIndexAfterOpen = useWindowStore.getState().topZIndex;
      focusWindow("w1");

      const { activeWindowId, windows, topZIndex } = useWindowStore.getState();
      expect(activeWindowId).toBe("w1");
      expect(windows["w1"].zIndex).toBe(zIndexAfterOpen + 1);
      expect(topZIndex).toBe(zIndexAfterOpen + 1);
    });

    it("does nothing for non-existent window", () => {
      const { focusWindow } = useWindowStore.getState();
      focusWindow("ghost");
      expect(useWindowStore.getState().activeWindowId).toBeNull();
    });
  });

  // ── minimizeWindow ──────────────────────────────────────────────────

  describe("minimizeWindow", () => {
    it("sets isMinimized and clears activeWindowId if it was active", () => {
      const { openWindow, minimizeWindow } = useWindowStore.getState();

      openWindow({ id: "w1", title: "W1", componentName: "w1" });
      minimizeWindow("w1");

      const { windows, activeWindowId } = useWindowStore.getState();
      expect(windows["w1"].isMinimized).toBe(true);
      expect(activeWindowId).toBeNull();
    });

    it("switches active to next top window if other windows exist", () => {
      const { openWindow, minimizeWindow } = useWindowStore.getState();

      openWindow({ id: "w1", title: "W1", componentName: "w1" });
      openWindow({ id: "w2", title: "W2", componentName: "w2" });
      minimizeWindow("w2"); // w2 was active

      expect(useWindowStore.getState().activeWindowId).toBe("w1");
    });
  });

  // ── closeWindow ─────────────────────────────────────────────────────

  describe("closeWindow", () => {
    it("removes the window and updates activeWindowId", () => {
      const { openWindow, closeWindow } = useWindowStore.getState();

      openWindow({ id: "w1", title: "W1", componentName: "w1" });
      openWindow({ id: "w2", title: "W2", componentName: "w2" });
      closeWindow("w2");

      const { windows, activeWindowId } = useWindowStore.getState();
      expect(windows["w2"]).toBeUndefined();
      expect(activeWindowId).toBe("w1");
    });

    it("sets activeWindowId to null when last window is closed", () => {
      const { openWindow, closeWindow } = useWindowStore.getState();

      openWindow({ id: "w1", title: "W1", componentName: "w1" });
      closeWindow("w1");

      expect(useWindowStore.getState().activeWindowId).toBeNull();
      expect(Object.keys(useWindowStore.getState().windows)).toHaveLength(0);
    });

    it("cleans up unsavedWindows entry on close", () => {
      vi.stubGlobal("confirm", vi.fn(() => true));

      const { openWindow, markWindowDirty, closeWindow } = useWindowStore.getState();

      openWindow({ id: "w1", title: "W1", componentName: "w1" });
      markWindowDirty("w1");
      closeWindow("w1");

      expect(useWindowStore.getState().unsavedWindows["w1"]).toBeUndefined();

      vi.unstubAllGlobals();
    });
  });

  // ── Unsaved Changes Guard ───────────────────────────────────────────

  describe("unsaved changes guard", () => {
    it("markWindowDirty / markWindowClean / hasUnsavedChanges", () => {
      const { markWindowDirty, markWindowClean, hasUnsavedChanges } = useWindowStore.getState();

      expect(hasUnsavedChanges()).toBe(false);

      markWindowDirty("w1");
      expect(hasUnsavedChanges()).toBe(true);
      expect(useWindowStore.getState().unsavedWindows["w1"]).toBe(true);

      markWindowClean("w1");
      expect(hasUnsavedChanges()).toBe(false);
      expect(useWindowStore.getState().unsavedWindows["w1"]).toBeUndefined();
    });

    it("blocks closeWindow when dirty and user cancels confirm", () => {
      vi.stubGlobal("confirm", vi.fn(() => false));

      const { openWindow, markWindowDirty, closeWindow } = useWindowStore.getState();
      openWindow({ id: "w1", title: "W1", componentName: "w1" });
      markWindowDirty("w1");

      closeWindow("w1");

      // Window should still exist
      expect(useWindowStore.getState().windows["w1"]).toBeDefined();
      expect(window.confirm).toHaveBeenCalled();

      vi.unstubAllGlobals();
    });

    it("allows closeWindow when dirty and user confirms", () => {
      vi.stubGlobal("confirm", vi.fn(() => true));

      const { openWindow, markWindowDirty, closeWindow } = useWindowStore.getState();
      openWindow({ id: "w1", title: "W1", componentName: "w1" });
      markWindowDirty("w1");

      closeWindow("w1");

      expect(useWindowStore.getState().windows["w1"]).toBeUndefined();

      vi.unstubAllGlobals();
    });

    it("allows closeWindow without prompt when not dirty", () => {
      const confirmSpy = vi.fn();
      vi.stubGlobal("confirm", confirmSpy);

      const { openWindow, closeWindow } = useWindowStore.getState();
      openWindow({ id: "w1", title: "W1", componentName: "w1" });

      closeWindow("w1");

      expect(confirmSpy).not.toHaveBeenCalled();
      expect(useWindowStore.getState().windows["w1"]).toBeUndefined();

      vi.unstubAllGlobals();
    });
  });

  // ── togglePin ───────────────────────────────────────────────────────

  describe("togglePin", () => {
    it("adds app to pinnedApps when not pinned", () => {
      const { togglePin } = useWindowStore.getState();

      togglePin("dash");
      expect(useWindowStore.getState().pinnedApps).toContain("dash");
    });

    it("removes app from pinnedApps when already pinned", () => {
      const { togglePin } = useWindowStore.getState();

      togglePin("dash");
      togglePin("dash");
      expect(useWindowStore.getState().pinnedApps).not.toContain("dash");
    });
  });

  // ── maximizeWindow / restoreWindow ──────────────────────────────────

  describe("maximize & restore", () => {
    it("toggles maximize and restore", () => {
      const { openWindow, maximizeWindow, restoreWindow } = useWindowStore.getState();

      openWindow({ id: "w1", title: "W1", componentName: "w1" });
      maximizeWindow("w1");
      expect(useWindowStore.getState().windows["w1"].isMaximized).toBe(true);

      restoreWindow("w1");
      expect(useWindowStore.getState().windows["w1"].isMaximized).toBe(false);
      expect(useWindowStore.getState().windows["w1"].isMinimized).toBe(false);
    });
  });

  // ── closeAllWindows ─────────────────────────────────────────────────

  describe("closeAllWindows", () => {
    it("removes all windows and resets state", () => {
      const { openWindow, markWindowDirty, closeAllWindows } = useWindowStore.getState();

      openWindow({ id: "w1", title: "W1", componentName: "w1" });
      openWindow({ id: "w2", title: "W2", componentName: "w2" });
      markWindowDirty("w1");

      closeAllWindows();

      const state = useWindowStore.getState();
      expect(Object.keys(state.windows)).toHaveLength(0);
      expect(state.activeWindowId).toBeNull();
      expect(Object.keys(state.unsavedWindows)).toHaveLength(0);
    });
  });
});
