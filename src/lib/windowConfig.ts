import type {
  ResolvedWindowOptions,
  WindowOptions,
  WindowSize,
  WindowType,
} from "../store/types";

/** Smallest usable desktop-window dimensions */
export const MIN_WINDOW_SIZE: WindowSize = { width: 420, height: 300 };

/** Default opening size for module windows */
export const DEFAULT_WINDOW_SIZE: WindowSize = { width: 800, height: 500 };

/** Default opening size for modal windows */
export const DEFAULT_MODAL_SIZE: WindowSize = { width: 620, height: 640 };

/**
 * Resolve partial window options against role-based defaults.
 *
 * Modules get the full desktop treatment; dialogs and modals lose
 * minimize/maximize and resizing unless explicitly re-enabled.
 */
export function resolveWindowOptions(
  options?: WindowOptions
): ResolvedWindowOptions {
  const role = options?.role ?? "module";
  const isModule = role === "module";

  return {
    role,
    closable: options?.closable ?? true,
    minimizable: options?.minimizable ?? isModule,
    maximizable: options?.maximizable ?? isModule,
    resizable: options?.resizable ?? isModule,
    draggable: options?.draggable ?? role !== "modal",
    minSize: options?.minSize ?? MIN_WINDOW_SIZE,
    maxSize: options?.maxSize ?? null,
  };
}

/** Default opening size for a resolved role, clamped to its own constraints */
export function getDefaultWindowSize(
  options: WindowOptions | undefined,
  resolved: ResolvedWindowOptions
): WindowSize {
  const base =
    options?.defaultSize ??
    (resolved.role === "modal" ? DEFAULT_MODAL_SIZE : DEFAULT_WINDOW_SIZE);
  return clampWindowSize(base, resolved);
}

/** Clamp a size to the window's min/max constraints */
export function clampWindowSize(
  size: WindowSize,
  resolved: ResolvedWindowOptions
): WindowSize {
  const max = resolved.maxSize;
  return {
    width: Math.min(
      Math.max(size.width, resolved.minSize.width),
      max?.width ?? Number.POSITIVE_INFINITY
    ),
    height: Math.min(
      Math.max(size.height, resolved.minSize.height),
      max?.height ?? Number.POSITIVE_INFINITY
    ),
  };
}

/** Convenience: resolved options for a stored window record */
export function windowOptionsFor(win: WindowType): ResolvedWindowOptions {
  return resolveWindowOptions(win.options);
}

/** Modals are rendered as a blocking overlay and kept out of the taskbar */
export function isModalWindow(win: WindowType): boolean {
  return windowOptionsFor(win).role === "modal";
}
