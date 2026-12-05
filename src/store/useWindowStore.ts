import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  WindowType,
  OpenWindowParams,
  WindowPosition,
  WindowSize,
  SnapEdge,
  WorkspaceProfile,
  WorkspaceLayout,
} from "./types";
import { trackEvent } from "../lib/TelemetryService";
import { getSnapRect } from "../lib/windowGeometry";
import { featureRegistry } from "../lib/FeatureRegistry";
import {
  MIN_WINDOW_SIZE,
  clampWindowSize,
  getDefaultWindowSize,
  resolveWindowOptions,
} from "../lib/windowConfig";

/** Cascade offset so stacked windows don't perfectly overlap */
const CASCADE_OFFSET = 30;

/** Minimum usable window dimensions (legacy named exports) */
export const MIN_WINDOW_WIDTH = MIN_WINDOW_SIZE.width;
export const MIN_WINDOW_HEIGHT = MIN_WINDOW_SIZE.height;

/** Maximum number of recently opened apps kept for the command palette */
const MAX_RECENT = 8;

interface Viewport {
  width: number;
  height: number;
}

interface WindowStore {
  /** All managed windows keyed by id */
  windows: Record<string, WindowType>;
  /** Tracks the highest z-index to assign the next focused window */
  topZIndex: number;
  /** ID of the currently active/focused window (null if none) */
  activeWindowId: string | null;
  /** Whether the command palette is open */
  isPaletteOpen: boolean;
  /** Whether all windows are minimized (Show Desktop mode) */
  showDesktop: boolean;
  /** Theme ID (key into themes registry) */
  theme: string;
  /** Custom wallpaper URL (empty string = default grid pattern) */
  wallpaper: string;
  /** Pinned/favorite app IDs (persisted) */
  pinnedApps: string[];
  /** Windows with unsaved changes (not persisted — runtime only) */
  unsavedWindows: Record<string, boolean>;
  /** Opacity of a window while it is being dragged (0–1, persisted) */
  dragOpacity: number;
  /** Order of windows as displayed in the taskbar */
  taskbarOrder: string[];
  /** Most recently opened app IDs (most recent first) */
  recentApps: string[];
  /** Saved named workspace layouts */
  profiles: Record<string, WorkspaceProfile>;
  /** ID of the most recently saved/loaded workspace profile */
  activeProfileId: string | null;
  /** Snapshot of the desktop before the last layout preset was applied */
  previousLayout: Record<string, WindowType> | null;

  // Actions
  openWindow: (params: OpenWindowParams) => void;
  closeWindow: (id: string) => void;
  closeOtherWindows: (id: string) => void;
  minimizeWindow: (id: string) => void;
  maximizeWindow: (id: string) => void;
  restoreWindow: (id: string) => void;
  /** Un-minimize without touching maximize/snap/size state, and focus it */
  unminimizeWindow: (id: string) => void;
  focusWindow: (id: string) => void;
  updateWindowPosition: (id: string, position: WindowPosition) => void;
  updateWindowSize: (id: string, size: WindowSize) => void;
  updateWindowSnap: (id: string, size: WindowSize, preSnapSize: WindowSize | null) => void;
  applySnap: (
    id: string,
    position: WindowPosition,
    size: WindowSize,
    edge: SnapEdge,
    preSnapSize: WindowSize | null
  ) => void;
  clearSnap: (id: string) => void;
  closeAllWindows: () => void;
  minimizeAllWindows: () => void;
  restoreAllWindows: () => void;
  toggleShowDesktop: () => void;
  setPaletteOpen: (open: boolean) => void;
  setTheme: (themeId: string) => void;
  setWallpaper: (url: string) => void;
  togglePin: (appId: string) => void;
  markWindowDirty: (id: string) => void;
  markWindowClean: (id: string) => void;
  hasUnsavedChanges: () => boolean;
  setDragOpacity: (value: number) => void;
  /** Arrange all windows into a preset layout within the given viewport */
  applyLayout: (layout: WorkspaceLayout, viewport: Viewport) => void;
  /** Restore the snapshot captured before the last layout preset */
  restorePreviousLayout: () => void;
  /** Save the current desktop as a named profile */
  saveProfile: (name: string) => void;
  /** Replace the desktop with a saved profile */
  loadProfile: (id: string) => void;
  /** Delete a saved profile */
  deleteProfile: (id: string) => void;
  /** Move a taskbar item before another item */
  reorderTaskbar: (fromId: string, toId: string) => void;
  /**
   * Re-fit every window into the current desktop viewport. Called when the
   * browser window is resized or regains focus so windows never end up
   * off-screen or hidden behind the shell chrome.
   */
  reflowWindows: (viewport: Viewport) => void;
}

/** Calculate a cascading position based on how many windows are open */
function getCascadePosition(windowCount: number): WindowPosition {
  return {
    x: 100 + (windowCount % 8) * CASCADE_OFFSET,
    y: 50 + (windowCount % 8) * CASCADE_OFFSET,
  };
}

/** Deep-ish clone of window records (objects are immutable, so one level is enough) */
function cloneWindows(windows: Record<string, WindowType>): Record<string, WindowType> {
  const copy: Record<string, WindowType> = {};
  for (const [id, win] of Object.entries(windows)) {
    copy[id] = {
      ...win,
      position: { ...win.position },
      size: { ...win.size },
      preSnapSize: win.preSnapSize ? { ...win.preSnapSize } : win.preSnapSize ?? null,
    };
  }
  return copy;
}

/** Return window IDs in taskbar order, appending any untracked windows */
function getOrderedIds(state: Pick<WindowStore, "windows" | "taskbarOrder">): string[] {
  const tracked = state.taskbarOrder.filter((id) => state.windows[id]);
  const extra = Object.keys(state.windows).filter((id) => !tracked.includes(id));
  return [...tracked, ...extra];
}

/** Prepend an app to the recent list, de-duplicating and capping length */
function pushRecent(recent: string[], appId: string): string[] {
  return [appId, ...recent.filter((id) => id !== appId)].slice(0, MAX_RECENT);
}

export const useWindowStore = create<WindowStore>()(
  persist(
    (set, get) => ({
      windows: {},
      topZIndex: 10,
      activeWindowId: null,
      isPaletteOpen: false,
      showDesktop: false,
      theme: "midnight",
      wallpaper: "",
      pinnedApps: [],
      unsavedWindows: {},
      dragOpacity: 0.7,
      taskbarOrder: [],
      recentApps: [],
      profiles: {},
      activeProfileId: null,
      previousLayout: null,

      openWindow: (params: OpenWindowParams) => {
        const { windows, topZIndex, taskbarOrder, recentApps } = get();
        const existing = windows[params.id];
        const nextRecent = pushRecent(recentApps, params.id);
        // Precedence: explicit params → app registration → existing window
        const rawOptions =
          params.options ??
          featureRegistry.getByComponent(params.componentName)?.window ??
          existing?.options;
        const resolved = resolveWindowOptions(rawOptions);

        // If the window already exists, just focus and un-minimize it
        if (existing) {
          const size = clampWindowSize(existing.size, resolved);
          set((state) => ({
            windows: {
              ...state.windows,
              [params.id]: {
                ...state.windows[params.id],
                isMinimized: false,
                // A window that may not maximize must not stay maximized
                isMaximized: existing.isMaximized && resolved.maximizable,
                size,
                options: rawOptions,
                zIndex: state.topZIndex + 1,
              },
            },
            topZIndex: state.topZIndex + 1,
            activeWindowId: params.id,
            showDesktop: false,
            recentApps: nextRecent,
            taskbarOrder: state.taskbarOrder.includes(params.id)
              ? state.taskbarOrder
              : resolved.role === "modal"
                ? state.taskbarOrder
                : [...state.taskbarOrder, params.id],
          }));
          return;
        }

        // Calculate position: use provided or cascade (modals are centered
        // by the renderer, so their stored position is irrelevant)
        const openCount = Object.keys(windows).length;
        const position =
          resolved.role === "modal"
            ? { x: 0, y: 0 }
            : params.position ?? getCascadePosition(openCount);
        const size = clampWindowSize(
          params.size ?? getDefaultWindowSize(rawOptions, resolved),
          resolved
        );

        const newWindow: WindowType = {
          id: params.id,
          title: params.title,
          componentName: params.componentName,
          isMinimized: false,
          isMaximized: false,
          zIndex: topZIndex + 1,
          position,
          size,
          preSnapSize: null,
          snap: null,
          options: rawOptions,
        };

        set((state) => {
          const { [params.id]: _dirty, ...restDirty } = state.unsavedWindows;
          return {
            windows: { ...state.windows, [params.id]: newWindow },
            unsavedWindows: restDirty,
            topZIndex: state.topZIndex + 1,
            activeWindowId: params.id,
            showDesktop: false,
            recentApps: nextRecent,
            // Modals are blocking overlays, not taskbar entries
            taskbarOrder:
              resolved.role === "modal" || taskbarOrder.includes(params.id)
                ? taskbarOrder
                : [...taskbarOrder, params.id],
          };
        });

        trackEvent("WINDOW_OPENED", { appId: params.id, title: params.title });
      },

      closeWindow: (id: string) => {
        // Guard: prompt if window has unsaved changes
        if (get().unsavedWindows[id]) {
          const win = get().windows[id];
          const title = win?.title ?? "این پنجره";
          const confirmed = window.confirm(
            `پنجره "${title}" تغییرات ذخیره نشده دارد. آیا مطمئنید می‌خواهید ببندید؟`
          );
          if (!confirmed) return;
        }

        set((state) => {
          const { [id]: _removed, ...rest } = state.windows;
          const { [id]: _dirty, ...restDirty } = state.unsavedWindows;
          const newActive =
            state.activeWindowId === id
              ? Object.values(rest).sort((a, b) => b.zIndex - a.zIndex)[0]?.id ?? null
              : state.activeWindowId;
          return {
            windows: rest,
            unsavedWindows: restDirty,
            activeWindowId: newActive,
            taskbarOrder: state.taskbarOrder.filter((wid) => wid !== id),
          };
        });
      },

      closeOtherWindows: (id: string) => {
        set((state) => {
          const target = state.windows[id];
          if (!target) return state;
          return {
            windows: { [id]: target },
            unsavedWindows: state.unsavedWindows[id] ? { [id]: true } : {},
            activeWindowId: id,
            taskbarOrder: [id],
            showDesktop: false,
          };
        });
      },

      minimizeWindow: (id: string) => {
        const win = get().windows[id];
        if (!win || !resolveWindowOptions(win.options).minimizable) return;
        set((state) => ({
          windows: {
            ...state.windows,
            [id]: { ...state.windows[id], isMinimized: true },
          },
          activeWindowId:
            state.activeWindowId === id
              ? Object.values(state.windows)
                  .filter((w) => w.id !== id && !w.isMinimized)
                  .sort((a, b) => b.zIndex - a.zIndex)[0]?.id ?? null
              : state.activeWindowId,
        }));
      },

      maximizeWindow: (id: string) => {
        const win = get().windows[id];
        if (!win || !resolveWindowOptions(win.options).maximizable) return;
        set((state) => ({
          windows: {
            ...state.windows,
            [id]: { ...state.windows[id], isMaximized: true, isMinimized: false },
          },
        }));
      },

      restoreWindow: (id: string) => {
        set((state) => ({
          windows: {
            ...state.windows,
            [id]: { ...state.windows[id], isMaximized: false, isMinimized: false },
          },
        }));
      },

      /**
       * Restore a minimized window while preserving its exact previous
       * layout (maximized, snapped, size and position). Used by the taskbar
       * after "Show Desktop" or a manual minimize.
       */
      unminimizeWindow: (id: string) => {
        const win = get().windows[id];
        if (!win) return;
        set((state) => ({
          windows: {
            ...state.windows,
            [id]: {
              ...state.windows[id],
              isMinimized: false,
              zIndex: state.topZIndex + 1,
            },
          },
          topZIndex: state.topZIndex + 1,
          activeWindowId: id,
          showDesktop: false,
        }));
      },

      focusWindow: (id: string) => {
        const { windows } = get();
        if (!windows[id]) return;

        set((state) => ({
          windows: {
            ...state.windows,
            [id]: { ...state.windows[id], zIndex: state.topZIndex + 1 },
          },
          topZIndex: state.topZIndex + 1,
          activeWindowId: id,
        }));
      },

      updateWindowPosition: (id: string, position: WindowPosition) => {
        set((state) => ({
          windows: {
            ...state.windows,
            [id]: { ...state.windows[id], position },
          },
        }));
      },

      updateWindowSize: (id: string, size: WindowSize) => {
        set((state) => ({
          windows: {
            ...state.windows,
            [id]: { ...state.windows[id], size },
          },
        }));
      },

      /** Update position + size after a snap, and store preSnapSize for restore */
      updateWindowSnap: (id: string, size: WindowSize, preSnapSize: WindowSize | null) => {
        set((state) => ({
          windows: {
            ...state.windows,
            [id]: {
              ...state.windows[id],
              size,
              position: { x: 0, y: 0 },
              preSnapSize,
            },
          },
        }));
      },

      /** Apply a snap target (edge or quadrant) with an explicit position + size */
      applySnap: (
        id: string,
        position: WindowPosition,
        size: WindowSize,
        edge: SnapEdge,
        preSnapSize: WindowSize | null
      ) => {
        set((state) => ({
          windows: {
            ...state.windows,
            [id]: {
              ...state.windows[id],
              position,
              size,
              snap: edge,
              preSnapSize,
              isMaximized: false,
              isMinimized: false,
            },
          },
          activeWindowId: id,
        }));
        trackEvent("WINDOW_SNAPPED", { windowId: id, edge: String(edge) });
      },

      /** Clear snap metadata after a free drag */
      clearSnap: (id: string) => {
        set((state) => ({
          windows: {
            ...state.windows,
            [id]: { ...state.windows[id], snap: null, preSnapSize: null },
          },
        }));
      },

      closeAllWindows: () => {
        set({
          windows: {},
          unsavedWindows: {},
          activeWindowId: null,
          showDesktop: false,
          taskbarOrder: [],
        });
      },

      /** Minimize all minimizable windows and enter "Show Desktop" mode */
      minimizeAllWindows: () => {
        set((state) => {
          const updated: Record<string, WindowType> = {};
          let minimizedAny = false;
          for (const [id, win] of Object.entries(state.windows)) {
            if (resolveWindowOptions(win.options).minimizable) {
              updated[id] = { ...win, isMinimized: true };
              minimizedAny = true;
            } else {
              updated[id] = win;
            }
          }
          return {
            windows: updated,
            activeWindowId: null,
            showDesktop: minimizedAny,
          };
        });
      },

      /** Restore all minimized windows and exit "Show Desktop" mode */
      restoreAllWindows: () => {
        set((state) => {
          const updated: Record<string, WindowType> = {};
          for (const [id, win] of Object.entries(state.windows)) {
            updated[id] = { ...win, isMinimized: false };
          }
          // Focus the top-most window
          const topWin = Object.values(updated).sort((a, b) => b.zIndex - a.zIndex)[0];
          return {
            windows: updated,
            activeWindowId: topWin?.id ?? null,
            showDesktop: false,
          };
        });
      },

      /** Toggle Show Desktop: minimize all or restore all */
      toggleShowDesktop: () => {
        const { showDesktop } = get();
        if (showDesktop) {
          get().restoreAllWindows();
        } else {
          get().minimizeAllWindows();
        }
      },

      setPaletteOpen: (open: boolean) => {
        set({ isPaletteOpen: open });
      },

      setTheme: (themeId: string) => {
        set({ theme: themeId });
        trackEvent("THEME_CHANGED", { themeId });
      },

      setWallpaper: (url: string) => {
        set({ wallpaper: url });
      },

      togglePin: (appId: string) => {
        const wasPinned = get().pinnedApps.includes(appId);
        set((state) => ({
          pinnedApps: wasPinned
            ? state.pinnedApps.filter((id) => id !== appId)
            : [...state.pinnedApps, appId],
        }));
        trackEvent(wasPinned ? "APP_UNPINNED" : "APP_PINNED", { appId });
      },

      markWindowDirty: (id: string) => {
        set((state) => ({
          unsavedWindows: { ...state.unsavedWindows, [id]: true },
        }));
      },

      markWindowClean: (id: string) => {
        set((state) => {
          const { [id]: _removed, ...rest } = state.unsavedWindows;
          return { unsavedWindows: rest };
        });
      },

      hasUnsavedChanges: () => {
        return Object.keys(get().unsavedWindows).length > 0;
      },

      /** Clamp to [0.2, 1] so the window never becomes fully invisible */
      setDragOpacity: (value: number) => {
        const clamped = Math.min(1, Math.max(0.2, value));
        set({ dragOpacity: clamped });
        trackEvent("DRAG_OPACITY_CHANGED", { value: clamped });
      },

      applyLayout: (layout: WorkspaceLayout, viewport: Viewport) => {
        const state = get();
        // Layout presets only arrange full module windows; dialogs and
        // modals keep their own presentation and geometry.
        const ids = getOrderedIds(state).filter(
          (id) => resolveWindowOptions(state.windows[id].options).role === "module"
        );
        if (ids.length === 0) return;

        const w = Math.max(MIN_WINDOW_WIDTH, viewport.width);
        const h = Math.max(MIN_WINDOW_HEIGHT, viewport.height);
        const active =
          state.activeWindowId && state.windows[state.activeWindowId]
            ? state.activeWindowId
            : ids[0];

        const updates: Record<string, WindowType> = {};

        if (layout === "focus") {
          for (const id of ids) {
            const isTarget = id === active;
            updates[id] = {
              ...state.windows[id],
              isMaximized: isTarget,
              isMinimized: !isTarget,
              snap: isTarget ? "top" : null,
            };
          }
        } else if (layout === "split") {
          const others = ids.filter((id) => id !== active);
          const pair = [active, ...others].slice(0, 2);
          const half = Math.floor(w / 2);
          for (const id of ids) {
            const idx = pair.indexOf(id);
            if (idx === 0) {
              updates[id] = {
                ...state.windows[id],
                isMaximized: false,
                isMinimized: false,
                position: { x: 0, y: 0 },
                size: { width: half, height: h },
                snap: "left",
              };
            } else if (idx === 1) {
              updates[id] = {
                ...state.windows[id],
                isMaximized: false,
                isMinimized: false,
                position: { x: w - half, y: 0 },
                size: { width: half, height: h },
                snap: "right",
              };
            } else {
              updates[id] = { ...state.windows[id], isMinimized: true };
            }
          }
        } else {
          // grid
          const n = ids.length;
          const cols = Math.ceil(Math.sqrt(n));
          const rows = Math.ceil(n / cols);
          const cellW = Math.floor(w / cols);
          const cellH = Math.floor(h / rows);
          ids.forEach((id, i) => {
            const col = i % cols;
            const row = Math.floor(i / cols);
            updates[id] = {
              ...state.windows[id],
              isMaximized: false,
              isMinimized: false,
              position: { x: col * cellW, y: row * cellH },
              size: { width: cellW, height: cellH },
              snap: null,
              preSnapSize: null,
            };
          });
        }

        set({
          windows: { ...state.windows, ...updates },
          previousLayout: cloneWindows(state.windows),
          activeWindowId: active,
          showDesktop: false,
        });
        trackEvent("LAYOUT_APPLIED", { layout });
      },

      restorePreviousLayout: () => {
        const { previousLayout } = get();
        if (!previousLayout) return;
        const restored = cloneWindows(previousLayout);
        const ids = Object.keys(restored);
        const top = Object.values(restored).sort((a, b) => b.zIndex - a.zIndex)[0];
        set({
          windows: restored,
          previousLayout: null,
          activeWindowId: top?.id ?? null,
          taskbarOrder: ids,
          showDesktop: false,
        });
        trackEvent("LAYOUT_RESTORED");
      },

      saveProfile: (name: string) => {
        const trimmed = name.trim();
        if (!trimmed) return;
        const id = `ws-${Date.now()}`;
        const state = get();
        const profile: WorkspaceProfile = {
          id,
          name: trimmed,
          createdAt: Date.now(),
          windows: cloneWindows(state.windows),
          activeWindowId: state.activeWindowId,
        };
        set((s) => ({
          profiles: { ...s.profiles, [id]: profile },
          activeProfileId: id,
        }));
        trackEvent("WORKSPACE_SAVED", { name: trimmed });
      },

      loadProfile: (id: string) => {
        const profile = get().profiles[id];
        if (!profile) return;
        const restored = cloneWindows(profile.windows);
        const ids = Object.keys(restored);
        const top = Object.values(restored).sort((a, b) => b.zIndex - a.zIndex)[0];
        set({
          windows: restored,
          activeWindowId: profile.activeWindowId ?? top?.id ?? null,
          taskbarOrder: ids,
          activeProfileId: id,
          showDesktop: false,
        });
        trackEvent("WORKSPACE_LOADED", { profileId: id });
      },

      deleteProfile: (id: string) => {
        set((state) => {
          const { [id]: _removed, ...rest } = state.profiles;
          return {
            profiles: rest,
            activeProfileId: state.activeProfileId === id ? null : state.activeProfileId,
          };
        });
      },

      reorderTaskbar: (fromId: string, toId: string) => {
        if (fromId === toId) return;
        set((state) => {
          const order = getOrderedIds(state);
          const fromIdx = order.indexOf(fromId);
          const toIdx = order.indexOf(toId);
          if (fromIdx === -1 || toIdx === -1) return state;
          const next = [...order];
          next.splice(fromIdx, 1);
          next.splice(toIdx, 0, fromId);
          return { taskbarOrder: next };
        });
      },

      reflowWindows: (viewport: Viewport) => {
        const state = get();
        const entries = Object.entries(state.windows);
        if (entries.length === 0) return;

        const vw = Math.max(MIN_WINDOW_WIDTH, Math.floor(viewport.width));
        const vh = Math.max(MIN_WINDOW_HEIGHT, Math.floor(viewport.height));

        let changed = false;
        const next: Record<string, WindowType> = {};

        for (const [id, win] of entries) {
          const opts = resolveWindowOptions(win.options);

          // Maximized windows are rendered at 100% by the Rnd wrapper — leave
          // their stored (restore) geometry untouched. Modals are centered by
          // the renderer and have no free geometry.
          if (win.isMaximized || opts.role === "modal") {
            next[id] = win;
            continue;
          }

          let { position, size } = win;

          // Re-apply snap geometry relative to the new viewport.
          if (win.snap && opts.role === "module") {
            const rect = getSnapRect(win.snap, { width: vw, height: vh });
            if (rect) {
              position = { x: rect.x, y: rect.y };
              size = { width: rect.width, height: rect.height };
            }
          }

          // Clamp free-floating windows inside the viewport, honoring the
          // window's own minimum and maximum size constraints.
          const maxW = Math.min(vw, opts.maxSize?.width ?? Number.POSITIVE_INFINITY);
          const maxH = Math.min(vh, opts.maxSize?.height ?? Number.POSITIVE_INFINITY);
          const width = Math.min(Math.max(opts.minSize.width, size.width), maxW);
          const height = Math.min(Math.max(opts.minSize.height, size.height), maxH);
          const x = Math.min(Math.max(0, position.x), Math.max(0, vw - width));
          const y = Math.min(Math.max(0, position.y), Math.max(0, vh - height));

          if (
            x !== win.position.x ||
            y !== win.position.y ||
            width !== win.size.width ||
            height !== win.size.height
          ) {
            changed = true;
            next[id] = { ...win, position: { x, y }, size: { width, height } };
          } else {
            next[id] = win;
          }
        }

        if (changed) set({ windows: next });
      },
    }),
    {
      name: "pro-panel-storage",
      version: 2,
      /** Only persist primitive/data fields — never React components or functions */
      partialize: (state) => ({
        windows: state.windows,
        topZIndex: state.topZIndex,
        activeWindowId: state.activeWindowId,
        theme: state.theme,
        wallpaper: state.wallpaper,
        pinnedApps: state.pinnedApps,
        dragOpacity: state.dragOpacity,
        taskbarOrder: state.taskbarOrder,
        recentApps: state.recentApps,
        profiles: state.profiles,
        activeProfileId: state.activeProfileId,
      }),
    }
  )
);
