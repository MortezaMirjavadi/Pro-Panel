import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Rnd } from "react-rnd";
import {
  Minus,
  X,
  Maximize2,
  Minimize2,
  ExternalLink,
  ArrowRight,
  LayoutDashboard,
} from "lucide-react";
import { ErrorBoundary } from "react-error-boundary";
import { useWindowStore } from "../store";
import { featureRegistry } from "../lib/FeatureRegistry";
import { captureError } from "../lib/TelemetryService";
import WindowSkeleton from "./WindowSkeleton";
import WindowErrorFallback from "./WindowErrorFallback";
import { useIsMobile } from "../lib/useIsMobile";
import { getSnapRect, type Rect } from "../lib/windowGeometry";
import { resolveWindowOptions } from "../lib/windowConfig";
import type { WindowType, WindowSize, SnapEdge } from "../store/types";
import { toast } from "sonner";

interface DynamicWindowProps {
  window: WindowType;
}

/** Distance (as a fraction of the workspace) that triggers an edge snap */
const EDGE_THRESHOLD = 0.045;
/** Corner zone size (fraction of the workspace) */
const CORNER_X = 0.12;
const CORNER_Y = 0.08;

/** Shared window body content (ErrorBoundary + Suspense + Component) */
function WindowBody({ componentName }: { componentName: string }) {
  const Component = featureRegistry.getComponent(componentName);
  if (!Component) return null;

  return (
    <ErrorBoundary
      FallbackComponent={WindowErrorFallback}
      onReset={() => {}}
      onError={(error) => {
        captureError(
          error instanceof Error ? error : new Error(String(error)),
          { appId: componentName, source: "window" }
        );
      }}
    >
      <Suspense fallback={<WindowSkeleton />}>
        <Component />
      </Suspense>
    </ErrorBoundary>
  );
}

/** Resolve pointer coordinates from either a mouse or touch event */
function getClientPoint(e: MouseEvent | TouchEvent): { x: number; y: number } | null {
  if ("touches" in e) {
    const touch = e.touches[0] ?? e.changedTouches[0];
    return touch ? { x: touch.clientX, y: touch.clientY } : null;
  }
  return { x: e.clientX, y: e.clientY };
}

/** Determine which snap zone (if any) the pointer is hovering over */
function getSnapZone(
  e: MouseEvent | TouchEvent,
  parent: HTMLElement
): SnapEdge {
  const point = getClientPoint(e);
  if (!point) return null;
  const rect = parent.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return null;

  const relX = (point.x - rect.left) / rect.width;
  const relY = (point.y - rect.top) / rect.height;

  if (relY < CORNER_Y) {
    if (relX < CORNER_X) return "top-left";
    if (relX > 1 - CORNER_X) return "top-right";
    return "top";
  }
  if (relX < EDGE_THRESHOLD) return "left";
  if (relX > 1 - EDGE_THRESHOLD) return "right";
  return null;
}

/** Compact title-bar control (close / maximize / minimize) */
function WindowControl({
  label,
  onClick,
  tone = "default",
  children,
}: {
  label: string;
  onClick: () => void;
  tone?: "default" | "danger";
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      // Never let a press on a control start a window drag
      onMouseDown={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
      className={`grid h-6 w-6 place-items-center rounded-md transition-colors duration-150 ${
        tone === "danger"
          ? "text-desktop-text-muted hover:bg-desktop-surface hover:text-desktop-error"
          : "text-desktop-text-muted hover:bg-desktop-surface hover:text-desktop-text"
      } [&>svg]:h-3.5 [&>svg]:w-3.5`}
    >
      {children}
    </button>
  );
}

export default function DynamicWindow({ window: win }: DynamicWindowProps) {
  const {
    closeWindow,
    minimizeWindow,
    maximizeWindow,
    restoreWindow,
    focusWindow,
    updateWindowPosition,
    updateWindowSize,
    applySnap,
    clearSnap,
    activeWindowId,
  } = useWindowStore();

  /** Opacity applied to the window frame while dragging (user-configurable) */
  const dragOpacity = useWindowStore((s) => s.dragOpacity);
  const isDirty = useWindowStore((s) => Boolean(s.unsavedWindows[win.id]));

  const isMobile = useIsMobile();
  const isActive = activeWindowId === win.id;
  const Icon = featureRegistry.getIcon(win.componentName) ?? LayoutDashboard;
  const Component = featureRegistry.getComponent(win.componentName);
  const opts = resolveWindowOptions(win.options);
  const isModule = opts.role === "module";
  const windowRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [snapPreview, setSnapPreview] = useState<Rect | null>(null);

  /** Auto-focus this window when it becomes active */
  useEffect(() => {
    if (isActive && windowRef.current && !win.isMinimized) {
      windowRef.current.focus();
    }
  }, [isActive, win.isMinimized]);

  /** Track pre-snap size during a drag operation */
  const preSnapSizeRef = useRef<WindowSize | null>(win.preSnapSize ?? null);
  /** The zone under the pointer at the end of a drag */
  const lastZoneRef = useRef<SnapEdge>(null);

  /** Bring this window to the front on any click */
  const handleMouseDown = useCallback(() => {
    focusWindow(win.id);
  }, [win.id, focusWindow]);

  /** Toggle between maximized and restored states */
  const handleMaximizeToggle = useCallback(() => {
    if (!opts.maximizable) return;
    if (win.isMaximized) {
      restoreWindow(win.id);
    } else {
      maximizeWindow(win.id);
    }
  }, [win.id, win.isMaximized, opts.maximizable, maximizeWindow, restoreWindow]);

  /** Pop out window into a new browser tab */
  const handlePopOut = useCallback(() => {
    const url = `/popout.html?component=${encodeURIComponent(win.componentName)}`;
    window.open(url, "_blank");
    closeWindow(win.id);
    toast.success(`پنجره "${win.title}" در تب جدید باز شد`);
  }, [win.componentName, win.title, win.id, closeWindow]);

  const workspace = () => document.querySelector<HTMLElement>("main");

  /** Track the snap zone while dragging and render the preview overlay */
  const handleDrag = useCallback(
    (e: MouseEvent | TouchEvent) => {
      // Only module windows participate in edge snapping; dialogs move freely.
      if (!isModule) return;
      const parent = workspace();
      if (!parent) return;
      const zone = getSnapZone(e, parent);
      lastZoneRef.current = zone;
      if (!zone) {
        setSnapPreview(null);
        return;
      }
      const target = getSnapRect(zone, {
        width: parent.clientWidth,
        height: parent.clientHeight,
      });
      setSnapPreview(target);
    },
    [isModule]
  );

  /** Apply snapping (or free positioning) when the drag ends */
  const handleDragStop = useCallback(
    (_e: MouseEvent | TouchEvent, d: { x: number; y: number }) => {
      setIsDragging(false);
      const zone = lastZoneRef.current;
      lastZoneRef.current = null;
      setSnapPreview(null);

      // Dialogs never snap — just persist the new position.
      if (!isModule) {
        updateWindowPosition(win.id, { x: d.x, y: d.y });
        return;
      }

      const parent = workspace();

      if (zone && parent) {
        const target = getSnapRect(zone, {
          width: parent.clientWidth,
          height: parent.clientHeight,
        });
        if (target) {
          if (preSnapSizeRef.current === null) {
            preSnapSizeRef.current = { width: win.size.width, height: win.size.height };
          }
          applySnap(
            win.id,
            { x: target.x, y: target.y },
            { width: target.width, height: target.height },
            zone,
            preSnapSizeRef.current
          );
          toast.info("پنجره در جای خود چسبید");
          return;
        }
      }

      // Normal drag — restore pre-snap size if window was previously snapped
      if (preSnapSizeRef.current) {
        const restored = preSnapSizeRef.current;
        preSnapSizeRef.current = null;
        updateWindowPosition(win.id, { x: d.x, y: d.y });
        updateWindowSize(win.id, restored);
        clearSnap(win.id);
        return;
      }

      updateWindowPosition(win.id, { x: d.x, y: d.y });
      clearSnap(win.id);
    },
    [win.id, win.size, isModule, updateWindowPosition, updateWindowSize, applySnap, clearSnap]
  );

  const showPopOut = opts.role !== "modal";
  const hasControls = opts.closable || opts.maximizable || opts.minimizable;

  /** Shared title bar for floating windows and modals */
  const titleBar = (
    <div
      className={`window-drag-handle group/header flex items-center gap-1.5 px-2 h-8 shrink-0 select-none border-b border-desktop-border transition-[background-color] duration-200 ${
        isActive ? "bg-desktop-window-header" : "bg-desktop-window"
      }`}
      role="toolbar"
      aria-label={`نوار عنوان ${win.title}`}
      onDoubleClick={opts.maximizable ? handleMaximizeToggle : undefined}
    >
      {showPopOut && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            handlePopOut();
          }}
          onMouseDown={(e) => e.stopPropagation()}
          className="p-1 rounded-md transition-[opacity,background-color,color] duration-150 text-desktop-text-muted opacity-0 hover:bg-desktop-surface hover:text-desktop-text group-hover/header:opacity-100 focus-visible:opacity-100"
          aria-label="باز کردن در تب جدید"
          title="باز کردن در تب جدید"
        >
          <ExternalLink className="w-3 h-3" />
        </button>
      )}

      {/* App icon + title */}
      <div className="flex items-center gap-1.5 min-w-0 flex-1">
        <Icon
          className={`w-3 h-3 shrink-0 transition-colors ${
            isActive ? "text-desktop-accent" : "text-desktop-text-muted"
          }`}
        />
        <span
          className={`truncate text-xs font-medium leading-none transition-colors ${
            isActive ? "text-desktop-text" : "text-desktop-text-muted"
          }`}
        >
          {win.title}
        </span>

        {isDirty && (
          <span
            className="w-1.5 h-1.5 rounded-full bg-desktop-warning shrink-0"
            title="تغییرات ذخیره نشده"
            aria-label="تغییرات ذخیره نشده"
          />
        )}
      </div>

      {/* Window controls — visual left in RTL: close, maximize, minimize */}
      {hasControls && (
        <div
          dir="ltr"
          className="flex items-center gap-0.5 shrink-0"
          onMouseDown={(e) => e.stopPropagation()}
        >
          {opts.closable && (
            <WindowControl
              label="بستن"
              tone="danger"
              onClick={() => closeWindow(win.id)}
            >
              <X />
            </WindowControl>
          )}
          {opts.maximizable && (
            <WindowControl
              label={win.isMaximized ? "بازگردانی" : "بزرگ‌نمایی"}
              onClick={handleMaximizeToggle}
            >
              {win.isMaximized ? <Minimize2 /> : <Maximize2 />}
            </WindowControl>
          )}
          {opts.minimizable && (
            <WindowControl
              label="حداقل کردن"
              onClick={() => minimizeWindow(win.id)}
            >
              <Minus />
            </WindowControl>
          )}
        </div>
      )}
    </div>
  );

  if (!Component) {
    return null;
  }

  // ── Mobile: full-screen modal, no drag/resize ──
  if (isMobile) {
    if (win.isMinimized) return null;

    return (
      <div
        ref={windowRef}
        role="dialog"
        aria-label={win.title}
        aria-modal="true"
        tabIndex={-1}
        className="fixed inset-0 z-50 flex flex-col bg-desktop-bg outline-none animate-window-in"
        style={{ zIndex: win.zIndex }}
        onMouseDown={handleMouseDown}
      >
        {/* Mobile header */}
        <div className="flex items-center justify-between px-4 h-12 shrink-0 bg-desktop-window-header border-b border-desktop-border">
          <button
            onClick={() => closeWindow(win.id)}
            className="p-2 rounded-md hover:bg-desktop-surface transition-colors text-desktop-text"
            aria-label="بستن پنجره"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
          <span className="text-sm font-medium text-desktop-text truncate flex-1 text-center">
            {win.title}
          </span>
          <div className="w-9" />
        </div>

        {/* Body */}
        <div className="flex-1 overflow-hidden">
          <WindowBody componentName={win.componentName} />
        </div>
      </div>
    );
  }

  // ── Modal: centered blocking overlay (no drag/resize/snap) ──
  if (opts.role === "modal") {
    if (win.isMinimized) return null;

    return (
      <div
        className="absolute inset-0 flex items-center justify-center p-6"
        style={{ zIndex: win.zIndex }}
      >
        {/* Dimmed backdrop — clicking it only raises this modal's focus */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
          onMouseDown={handleMouseDown}
        />

        <div
          ref={windowRef}
          role="dialog"
          aria-modal="true"
          aria-label={win.title}
          tabIndex={-1}
          onMouseDown={handleMouseDown}
          className="animate-window-in relative flex flex-col overflow-hidden rounded-window border border-desktop-border bg-desktop-bg shadow-window-active outline-none"
          style={{
            width: `min(${win.size.width}px, 100%)`,
            height: `min(${win.size.height}px, 100%)`,
            maxWidth: opts.maxSize?.width,
            maxHeight: opts.maxSize?.height,
          }}
        >
          {titleBar}

          <div className="flex-1 overflow-hidden bg-desktop-bg">
            <WindowBody componentName={win.componentName} />
          </div>
        </div>
      </div>
    );
  }

  // ── Desktop: draggable/resizable window via react-rnd ──
  return (
    <>
      {/* Snap preview overlay (rendered beneath the dragged window) */}
      {isModule && snapPreview && (
        <div
          aria-hidden="true"
          className="snap-preview absolute pointer-events-none rounded-window border-2 border-desktop-accent/70 bg-desktop-accent/10"
          style={{
            left: snapPreview.x,
            top: snapPreview.y,
            width: snapPreview.width,
            height: snapPreview.height,
            zIndex: Math.max(1, win.zIndex - 1),
          }}
        />
      )}

      <Rnd
        size={{
          width: win.isMaximized ? "100%" : win.size.width,
          height: win.isMaximized ? "100%" : win.size.height,
        }}
        position={{
          x: win.isMaximized ? 0 : win.position.x,
          y: win.isMaximized ? 0 : win.position.y,
        }}
        minWidth={opts.minSize.width}
        minHeight={opts.minSize.height}
        maxWidth={opts.maxSize?.width}
        maxHeight={opts.maxSize?.height}
        dragHandleClassName="window-drag-handle"
        disableDragging={win.isMaximized || !opts.draggable}
        enableResizing={opts.resizable && !win.isMaximized}
        onMouseDown={handleMouseDown}
        onDragStart={() => setIsDragging(true)}
        onDrag={(e) => handleDrag(e as MouseEvent | TouchEvent)}
        onDragStop={(e, d) => handleDragStop(e as MouseEvent | TouchEvent, d)}
        onResizeStop={(_e, _direction, ref, _delta, position) => {
          preSnapSizeRef.current = null;
          updateWindowSize(win.id, {
            width: parseInt(ref.style.width),
            height: parseInt(ref.style.height),
          });
          updateWindowPosition(win.id, position);
          clearSnap(win.id);
        }}
        bounds="parent"
        style={{
          zIndex: win.zIndex,
          display: win.isMinimized ? "none" : "block",
          opacity: isDragging ? dragOpacity : 1,
          transition: isDragging ? "none" : "opacity 150ms ease-out",
        }}
        className="absolute"
      >
        <div
          ref={windowRef}
          role="dialog"
          aria-label={win.title}
          aria-modal={win.isMaximized ? "true" : undefined}
          tabIndex={-1}
          className={`animate-window-in relative flex flex-col h-full overflow-hidden rounded-window border outline-none transition-[box-shadow,border-color] duration-200 ${
            isActive
              ? "border-desktop-accent shadow-window-active"
              : "border-desktop-border shadow-window"
          }`}
          onMouseDown={handleMouseDown}
        >
          {/* Inner top highlight — subtle bevel */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-white/[0.07]"
          />

          {/* ── Window Title Bar (Drag Handle) ── */}
          {titleBar}

          {/* ── Window Body ── */}
          <div className="flex-1 overflow-hidden bg-desktop-bg">
            <WindowBody componentName={win.componentName} />
          </div>
        </div>
      </Rnd>
    </>
  );
}
