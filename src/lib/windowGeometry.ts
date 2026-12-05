import type { SnapEdge } from "../store/types";

export interface Viewport {
  width: number;
  height: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Compute the target geometry for a snap zone (edge or quadrant) inside a
 * given viewport. Shared by the drag handler and the window store so snapped
 * windows keep their proportions when the desktop is resized.
 */
export function getSnapRect(zone: SnapEdge, viewport: Viewport): Rect | null {
  if (!zone) return null;
  const halfW = Math.floor(viewport.width / 2);
  const halfH = Math.floor(viewport.height / 2);

  switch (zone) {
    case "left":
      return { x: 0, y: 0, width: halfW, height: viewport.height };
    case "right":
      return { x: viewport.width - halfW, y: 0, width: halfW, height: viewport.height };
    case "top":
      return { x: 0, y: 0, width: viewport.width, height: viewport.height };
    case "top-left":
      return { x: 0, y: 0, width: halfW, height: halfH };
    case "top-right":
      return { x: viewport.width - halfW, y: 0, width: halfW, height: halfH };
    case "bottom-left":
      return { x: 0, y: viewport.height - halfH, width: halfW, height: halfH };
    case "bottom-right":
      return { x: viewport.width - halfW, y: viewport.height - halfH, width: halfW, height: halfH };
    default:
      return null;
  }
}
