import { useState } from "react";
import type { ReactNode } from "react";
import {
  Minimize2,
  X,
  Monitor,
  LayoutDashboard,
  LayoutGrid,
  Columns2,
  Grid2x2,
  Maximize2,
  RotateCcw,
  XCircle,
  ChevronUp,
} from "lucide-react";
import { useWindowStore } from "../store";
import { featureRegistry } from "../lib/FeatureRegistry";
import { resolveWindowOptions } from "../lib/windowConfig";
import type { WorkspaceLayout } from "../store/types";
import TaskbarContextMenu from "./TaskbarContextMenu";

export default function Taskbar() {
  const {
    windows,
    activeWindowId,
    taskbarOrder,
    focusWindow,
    minimizeWindow,
    unminimizeWindow,
    closeWindow,
    closeAllWindows,
    toggleShowDesktop,
    showDesktop,
    reorderTaskbar,
    applyLayout,
    restorePreviousLayout,
  } = useWindowStore();
  const unsavedWindows = useWindowStore((s) => s.unsavedWindows);

  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [layoutMenuOpen, setLayoutMenuOpen] = useState(false);

  const orderedIds = [
    ...taskbarOrder.filter((id) => windows[id]),
    ...Object.keys(windows).filter((id) => !taskbarOrder.includes(id)),
    // Modals are blocking overlays and never appear in the taskbar
  ].filter((id) => resolveWindowOptions(windows[id].options).role !== "modal");

  if (orderedIds.length === 0) return null;

  const applyPreset = (layout: WorkspaceLayout) => {
    const main = document.querySelector<HTMLElement>("main");
    if (main) applyLayout(layout, { width: main.clientWidth, height: main.clientHeight });
    setLayoutMenuOpen(false);
  };

  return (
    <div
      className="h-[52px] bg-desktop-taskbar border-t border-desktop-border flex items-center gap-2 px-3 shrink-0 z-taskbar shadow-taskbar"
      role="toolbar"
      aria-label="نوار وظیفه"
    >
      {/* Show desktop */}
      <button
        onClick={toggleShowDesktop}
        className={`flex items-center gap-1.5 h-9 px-2.5 rounded-lg text-xs transition-colors shrink-0 ${
          showDesktop
            ? "bg-desktop-accent text-white"
            : "text-desktop-text-muted hover:bg-desktop-surface hover:text-desktop-text"
        }`}
        aria-label="نمایش دسکتاپ"
        aria-pressed={showDesktop}
        title="نمایش دسکتاپ (Alt+D)"
      >
        <Monitor className="w-4 h-4" />
        <span className="hidden sm:inline">دسکتاپ</span>
      </button>

      <div className="w-px h-6 bg-desktop-border/70 shrink-0" aria-hidden="true" />

      {/* Window items */}
      <div
        className="flex-1 flex items-center gap-1.5 overflow-x-auto scrollbar-hide min-w-0 py-1"
        role="tablist"
        aria-label="پنجره‌های باز"
      >
        {orderedIds.map((id) => {
          const win = windows[id];
          const Icon = featureRegistry.getIcon(win.componentName) ?? LayoutDashboard;
          const isActive = activeWindowId === win.id && !win.isMinimized;
          const isDirty = Boolean(unsavedWindows[win.id]);

          const handleActivate = () => {
            if (win.isMinimized) {
              // Preserve the window's previous layout (maximized/snap/size)
              unminimizeWindow(win.id);
            } else if (isActive) {
              minimizeWindow(win.id);
            } else {
              focusWindow(win.id);
            }
          };

          return (
            <TaskbarContextMenu
              key={win.id}
              windowId={win.id}
              isMinimized={win.isMinimized}
              isActive={isActive}
            >
              <div
                role="tab"
                aria-selected={isActive}
                aria-label={`${win.title}${win.isMinimized ? " (حداقل شده)" : ""}`}
                tabIndex={0}
                draggable
                onDragStart={(e) => {
                  setDraggingId(win.id);
                  e.dataTransfer.effectAllowed = "move";
                }}
                onDragEnd={() => setDraggingId(null)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (draggingId) reorderTaskbar(draggingId, win.id);
                  setDraggingId(null);
                }}
                onClick={handleActivate}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleActivate();
                  }
                }}
                title={win.title}
                className={`
                  group relative flex items-center gap-2 h-9 px-2.5 rounded-lg text-[12.5px] border shrink-0 max-w-[200px] cursor-pointer select-none transition-colors
                  ${
                    draggingId === win.id ? "opacity-50" : ""
                  }
                  ${
                    isActive
                      ? "bg-desktop-accent text-white border-desktop-accent shadow-sm"
                      : win.isMinimized
                        ? "bg-desktop-surface/50 text-desktop-text-muted border-desktop-border/60 hover:bg-desktop-surface"
                        : "bg-desktop-surface text-desktop-text border-desktop-border hover:bg-desktop-surface-hover"
                  }
                `}
              >
                {isActive && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-5 h-0.5 bg-white/80 rounded-full" />
                )}

                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{win.title}</span>

                {isDirty && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      isActive ? "bg-white" : "bg-desktop-warning"
                    }`}
                    title="تغییرات ذخیره نشده"
                    aria-label="تغییرات ذخیره نشده"
                  />
                )}

                {win.isMinimized && (
                  <Minimize2 className="w-3 h-3 shrink-0 opacity-50" />
                )}

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    closeWindow(win.id);
                  }}
                  className={`shrink-0 -ml-1 p-0.5 rounded transition-opacity ${
                    isActive
                      ? "opacity-0 group-hover:opacity-100 hover:bg-white/20"
                      : "opacity-0 group-hover:opacity-100 hover:bg-desktop-border/70"
                  }`}
                  aria-label={`بستن ${win.title}`}
                  title="بستن"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            </TaskbarContextMenu>
          );
        })}
      </div>

      {/* Right-side actions */}
      <div className="flex items-center gap-1 shrink-0">
        {/* Layout menu */}
        <div className="relative">
          <button
            onClick={() => setLayoutMenuOpen((v) => !v)}
            className={`flex items-center gap-1.5 h-9 px-2.5 rounded-lg text-xs transition-colors ${
              layoutMenuOpen
                ? "bg-desktop-surface text-desktop-text"
                : "text-desktop-text-muted hover:bg-desktop-surface hover:text-desktop-text"
            }`}
            aria-label="چیدمان پنجره‌ها"
            aria-haspopup="menu"
            aria-expanded={layoutMenuOpen}
            title="چیدمان پنجره‌ها"
          >
            <LayoutGrid className="w-4 h-4" />
            <span className="hidden lg:inline">چیدمان</span>
            <ChevronUp className={`w-3 h-3 transition-transform ${layoutMenuOpen ? "rotate-180" : ""}`} />
          </button>

          {layoutMenuOpen && (
            <>
              <button
                className="fixed inset-0 z-40 cursor-default"
                aria-label="بستن منوی چیدمان"
                onClick={() => setLayoutMenuOpen(false)}
                tabIndex={-1}
              />
              <div
                role="menu"
                aria-label="گزینه‌های چیدمان"
                className="absolute left-0 bottom-full mb-2 w-52 rounded-xl border border-desktop-border bg-desktop-surface shadow-panel p-1.5 z-50 animate-menu-in"
              >
                <LayoutOption
                  icon={<Columns2 className="w-4 h-4" />}
                  label="نمای دو ستونه"
                  hint="Split"
                  onClick={() => applyPreset("split")}
                />
                <LayoutOption
                  icon={<Grid2x2 className="w-4 h-4" />}
                  label="نمای شبکه‌ای"
                  hint="Grid"
                  onClick={() => applyPreset("grid")}
                />
                <LayoutOption
                  icon={<Maximize2 className="w-4 h-4" />}
                  label="تمرکز روی پنجره فعال"
                  hint="Focus"
                  onClick={() => applyPreset("focus")}
                />
                <div className="h-px bg-desktop-border my-1" />
                <LayoutOption
                  icon={<RotateCcw className="w-4 h-4" />}
                  label="بازگردانی چیدمان قبلی"
                  onClick={() => {
                    restorePreviousLayout();
                    setLayoutMenuOpen(false);
                  }}
                />
              </div>
            </>
          )}
        </div>

        {/* Close all */}
        <button
          onClick={closeAllWindows}
          className="flex items-center gap-1.5 h-9 px-2.5 rounded-lg text-xs text-desktop-text-muted hover:bg-desktop-error/15 hover:text-desktop-error transition-colors"
          aria-label="بستن همه پنجره‌ها"
          title="بستن همه پنجره‌ها"
        >
          <XCircle className="w-4 h-4" />
          <span className="hidden lg:inline">بستن همه</span>
        </button>
      </div>
    </div>
  );
}

function LayoutOption({
  icon,
  label,
  hint,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  hint?: string;
  onClick: () => void;
}) {
  return (
    <button
      role="menuitem"
      onClick={onClick}
      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs text-desktop-text hover:bg-desktop-surface-hover transition-colors"
    >
      <span className="text-desktop-text-muted">{icon}</span>
      <span className="flex-1 text-right">{label}</span>
      {hint && <span className="text-2xs text-desktop-text-subtle font-mono">{hint}</span>}
    </button>
  );
}
