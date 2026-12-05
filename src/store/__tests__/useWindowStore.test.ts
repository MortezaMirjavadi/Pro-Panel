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
    taskbarOrder: [],
    recentApps: [],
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

  // ── unminimizeWindow ────────────────────────────────────────────────

  describe("unminimizeWindow", () => {
    it("restores a minimized maximized window without losing its layout", () => {
      const {
        openWindow,
        maximizeWindow,
        minimizeAllWindows,
        unminimizeWindow,
      } = useWindowStore.getState();

      openWindow({
        id: "w1",
        title: "W1",
        componentName: "w1",
        position: { x: 120, y: 80 },
        size: { width: 700, height: 480 },
      });
      maximizeWindow("w1");
      minimizeAllWindows();

      expect(useWindowStore.getState().showDesktop).toBe(true);

      unminimizeWindow("w1");

      const state = useWindowStore.getState();
      expect(state.windows["w1"].isMinimized).toBe(false);
      // Maximize state and the underlying geometry must survive
      expect(state.windows["w1"].isMaximized).toBe(true);
      expect(state.windows["w1"].size).toEqual({ width: 700, height: 480 });
      expect(state.windows["w1"].position).toEqual({ x: 120, y: 80 });
      expect(state.activeWindowId).toBe("w1");
      expect(state.showDesktop).toBe(false);
    });

    it("keeps snapped geometry and snap edge intact", () => {
      const {
        openWindow,
        applySnap,
        minimizeAllWindows,
        unminimizeWindow,
      } = useWindowStore.getState();

      openWindow({ id: "w1", title: "W1", componentName: "w1" });
      applySnap(
        "w1",
        { x: 0, y: 0 },
        { width: 600, height: 800 },
        "left",
        { width: 900, height: 600 }
      );
      minimizeAllWindows();

      unminimizeWindow("w1");

      const win = useWindowStore.getState().windows["w1"];
      expect(win.isMinimized).toBe(false);
      expect(win.isMaximized).toBe(false);
      expect(win.snap).toBe("left");
      expect(win.position).toEqual({ x: 0, y: 0 });
      expect(win.size).toEqual({ width: 600, height: 800 });
      expect(win.preSnapSize).toEqual({ width: 900, height: 600 });
    });

    it("is a no-op for an unknown window", () => {
      const before = useWindowStore.getState();

      useWindowStore.getState().unminimizeWindow("missing");

      const after = useWindowStore.getState();
      expect(after.windows).toEqual(before.windows);
      expect(after.activeWindowId).toBe(before.activeWindowId);
    });
  });

  // ── window roles & size constraints ────────────────────────────────

  describe("window roles & constraints", () => {
    it("applies dialog defaults: default size, no minimize/maximize, no taskbar entry rules break", () => {
      const { openWindow, minimizeWindow, maximizeWindow } = useWindowStore.getState();

      openWindow({
        id: "dlg",
        title: "Dialog",
        componentName: "dlg",
        options: { role: "dialog", defaultSize: { width: 560, height: 400 } },
      });

      const win = useWindowStore.getState().windows["dlg"];
      expect(win.size).toEqual({ width: 560, height: 400 });

      minimizeWindow("dlg");
      expect(useWindowStore.getState().windows["dlg"].isMinimized).toBe(false);

      maximizeWindow("dlg");
      expect(useWindowStore.getState().windows["dlg"].isMaximized).toBe(false);
    });

    it("opens modals centered and keeps them out of the taskbar", () => {
      const { openWindow } = useWindowStore.getState();

      openWindow({
        id: "modal",
        title: "Modal",
        componentName: "modal",
        options: { role: "modal" },
      });

      const state = useWindowStore.getState();
      expect(state.windows["modal"].position).toEqual({ x: 0, y: 0 });
      expect(state.taskbarOrder).not.toContain("modal");
    });

    it("resolves the app's registered window options", () => {
      const { openWindow } = useWindowStore.getState();

      openWindow({
        id: "theme-picker",
        title: "انتخاب تم",
        componentName: "ThemePicker",
      });

      const state = useWindowStore.getState();
      const win = state.windows["theme-picker"];
      expect(win.options?.role).toBe("modal");
      expect(win.size).toEqual({ width: 560, height: 660 });
      expect(state.taskbarOrder).not.toContain("theme-picker");
    });

    it("clamps the opening size to min/max constraints", () => {
      const { openWindow } = useWindowStore.getState();

      openWindow({
        id: "big",
        title: "Big",
        componentName: "big",
        size: { width: 2000, height: 2000 },
        options: {
          minSize: { width: 500, height: 400 },
          maxSize: { width: 700, height: 600 },
        },
      });

      expect(useWindowStore.getState().windows["big"].size).toEqual({
        width: 700,
        height: 600,
      });
    });

    it("reflow honors per-window maxSize", () => {
      const { openWindow, reflowWindows } = useWindowStore.getState();

      openWindow({
        id: "capped",
        title: "Capped",
        componentName: "capped",
        size: { width: 500, height: 400 },
        options: { maxSize: { width: 600, height: 450 } },
      });

      // Simulate geometry that exceeds the app's maximum (e.g. older persisted
      // state or a viewport that grew past the allowed limit).
      const win = useWindowStore.getState().windows["capped"];
      useWindowStore.setState({
        windows: {
          ...useWindowStore.getState().windows,
          capped: { ...win, size: { width: 1200, height: 900 } },
        },
      });

      reflowWindows({ width: 1400, height: 900 });

      expect(useWindowStore.getState().windows["capped"].size).toEqual({
        width: 600,
        height: 450,
      });
    });

    it("show-desktop skips windows that cannot be minimized", () => {
      const { openWindow, minimizeAllWindows } = useWindowStore.getState();

      openWindow({
        id: "module",
        title: "Module",
        componentName: "module",
      });
      openWindow({
        id: "fixed",
        title: "Fixed",
        componentName: "fixed",
        options: { role: "dialog" },
      });

      minimizeAllWindows();

      const state = useWindowStore.getState();
      expect(state.windows["module"].isMinimized).toBe(true);
      expect(state.windows["fixed"].isMinimized).toBe(false);
    });

    it("layout presets only arrange module windows", () => {
      const { openWindow, applyLayout } = useWindowStore.getState();

      openWindow({ id: "m1", title: "M1", componentName: "m1" });
      openWindow({ id: "m2", title: "M2", componentName: "m2" });
      openWindow({
        id: "dlg",
        title: "Dialog",
        componentName: "dlg",
        options: { role: "dialog" },
      });

      const dialogBefore = useWindowStore.getState().windows["dlg"];
      applyLayout("split", { width: 1200, height: 800 });
      const dialogAfter = useWindowStore.getState().windows["dlg"];

      // Untouched by the layout preset
      expect(dialogAfter.position).toEqual(dialogBefore.position);
      expect(dialogAfter.size).toEqual(dialogBefore.size);
      // Modules are arranged
      expect(useWindowStore.getState().windows["m1"].snap).not.toBeNull();
    });
  });

  // ── reflowWindows ───────────────────────────────────────────────────

  describe("reflowWindows", () => {
    it("clamps off-screen windows back into the viewport", () => {
      const { openWindow, reflowWindows } = useWindowStore.getState();

      openWindow({
        id: "w1",
        title: "W1",
        componentName: "w1",
        position: { x: 1400, y: 900 },
        size: { width: 800, height: 500 },
      });

      reflowWindows({ width: 1000, height: 700 });

      const win = useWindowStore.getState().windows["w1"];
      expect(win.position).toEqual({ x: 200, y: 200 });
      expect(win.size).toEqual({ width: 800, height: 500 });
    });

    it("shrinks windows that are larger than the viewport", () => {
      const { openWindow, reflowWindows } = useWindowStore.getState();

      openWindow({
        id: "w1",
        title: "W1",
        componentName: "w1",
        position: { x: 0, y: 0 },
        size: { width: 1600, height: 1000 },
      });

      reflowWindows({ width: 1024, height: 700 });

      const win = useWindowStore.getState().windows["w1"];
      expect(win.size).toEqual({ width: 1024, height: 700 });
      expect(win.position).toEqual({ x: 0, y: 0 });
    });

    it("re-applies snap geometry relative to the new viewport", () => {
      const { openWindow, applySnap, reflowWindows } = useWindowStore.getState();

      openWindow({ id: "w1", title: "W1", componentName: "w1" });
      applySnap("w1", { x: 0, y: 0 }, { width: 500, height: 400 }, "left", null);

      reflowWindows({ width: 1200, height: 800 });

      const win = useWindowStore.getState().windows["w1"];
      expect(win.position).toEqual({ x: 0, y: 0 });
      expect(win.size).toEqual({ width: 600, height: 800 });
    });

    it("leaves maximized windows untouched", () => {
      const { openWindow, maximizeWindow, reflowWindows } = useWindowStore.getState();

      openWindow({ id: "w1", title: "W1", componentName: "w1" });
      maximizeWindow("w1");
      const before = useWindowStore.getState().windows["w1"];

      reflowWindows({ width: 600, height: 400 });

      expect(useWindowStore.getState().windows["w1"]).toEqual(before);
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
