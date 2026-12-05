/** Position of a window on the desktop */
export interface WindowPosition {
  x: number;
  y: number;
}

/** Dimensions of a window */
export interface WindowSize {
  width: number;
  height: number;
}

/** Which desktop edge (or quadrant) a window is snapped to */
export type SnapEdge =
  | "left"
  | "right"
  | "top"
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right"
  | null;

/**
 * Presentation role of a window:
 * - `module`  — full desktop window (drag, resize, snap, minimize, maximize)
 * - `dialog`  — compact floating panel (no minimize/maximize by default)
 * - `modal`   — centered blocking overlay with a dimmed backdrop
 */
export type WindowRole = "module" | "dialog" | "modal";

/** Per-window presentation overrides. Unspecified flags fall back to role defaults. */
export interface WindowOptions {
  role?: WindowRole;
  closable?: boolean;
  minimizable?: boolean;
  maximizable?: boolean;
  resizable?: boolean;
  draggable?: boolean;
  /** Size used when the window is first opened */
  defaultSize?: WindowSize;
  /** Minimum size enforced during resize */
  minSize?: WindowSize;
  /** Maximum size enforced during resize (also caps reflow) */
  maxSize?: WindowSize;
}

/** `WindowOptions` with every flag resolved to a concrete value */
export interface ResolvedWindowOptions {
  role: WindowRole;
  closable: boolean;
  minimizable: boolean;
  maximizable: boolean;
  resizable: boolean;
  draggable: boolean;
  minSize: WindowSize;
  maxSize: WindowSize | null;
}

/** Full state shape for a single window */
export interface WindowType {
  id: string;
  title: string;
  /** Key used to look up the component in the registry */
  componentName: string;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  position: WindowPosition;
  size: WindowSize;
  /** Saved size before snapping, so we can restore on drag-away */
  preSnapSize?: WindowSize | null;
  /** Current snap zone, if the window is snapped */
  snap?: SnapEdge;
  /** Presentation options resolved when the window was opened */
  options?: WindowOptions;
}

/** Parameters for opening a new window */
export interface OpenWindowParams {
  id: string;
  title: string;
  componentName: string;
  position?: WindowPosition;
  size?: WindowSize;
  /** Overrides the app's registered window options */
  options?: WindowOptions;
}

/** A saved, named desktop layout (open windows + their geometry) */
export interface WorkspaceProfile {
  id: string;
  name: string;
  createdAt: number;
  /** Snapshot of all windows at save time */
  windows: Record<string, WindowType>;
  activeWindowId: string | null;
}

/** Layout presets available from the taskbar / command palette */
export type WorkspaceLayout = "split" | "grid" | "focus";

/** Theme ID — keys into the themes registry */
export type ThemeId = string;
