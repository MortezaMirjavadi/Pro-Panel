import * as ContextMenu from "@radix-ui/react-context-menu";
import { Focus, Minimize2, Maximize2, X, Layers, MinusCircle } from "lucide-react";
import { useWindowStore } from "../store";
import { resolveWindowOptions } from "../lib/windowConfig";
import type { ReactNode } from "react";

interface TaskbarContextMenuProps {
  windowId: string;
  isMinimized: boolean;
  isActive: boolean;
  children: ReactNode;
}

/**
 * Right-click context menu for a taskbar window item.
 * Options: Focus, Minimize/Restore, Close others, Minimize all, Close.
 */
export default function TaskbarContextMenu({
  windowId,
  isMinimized,
  isActive,
  children,
}: TaskbarContextMenuProps) {
  const {
    focusWindow,
    minimizeWindow,
    unminimizeWindow,
    closeWindow,
    closeOtherWindows,
    minimizeAllWindows,
    windows,
  } = useWindowStore();

  const hasOthers = Object.keys(windows).length > 1;
  const options = resolveWindowOptions(windows[windowId]?.options);

  const itemClass =
    "flex items-center gap-2.5 px-3 py-2 text-xs rounded-lg cursor-pointer outline-none text-desktop-text data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed transition-colors";

  return (
    <ContextMenu.Root dir="rtl">
      <ContextMenu.Trigger asChild>{children}</ContextMenu.Trigger>

      <ContextMenu.Portal>
        <ContextMenu.Content
          className="min-w-[190px] bg-desktop-surface border border-desktop-border rounded-xl p-1.5 shadow-panel z-[9999] animate-menu-in"
        >
          {/* Focus */}
          <ContextMenu.Item
            onSelect={() => {
              if (isMinimized) unminimizeWindow(windowId);
              else focusWindow(windowId);
            }}
            disabled={isActive && !isMinimized}
            className={`${itemClass} hover:bg-desktop-accent/15`}
          >
            <Focus className="w-4 h-4 text-desktop-text-muted" />
            فوکوس
          </ContextMenu.Item>

          {/* Minimize / Restore — only for windows that allow minimizing */}
          {options.minimizable && (
            <ContextMenu.Item
              onSelect={() => {
                if (isMinimized) {
                  unminimizeWindow(windowId);
                } else {
                  minimizeWindow(windowId);
                }
              }}
              className={`${itemClass} hover:bg-desktop-accent/15`}
            >
              {isMinimized ? (
                <>
                  <Maximize2 className="w-4 h-4 text-desktop-text-muted" />
                  بازگردانی
                </>
              ) : (
                <>
                  <Minimize2 className="w-4 h-4 text-desktop-text-muted" />
                  حداقل کردن
                </>
              )}
            </ContextMenu.Item>
          )}

          <ContextMenu.Separator className="h-px bg-desktop-border my-1" />

          {/* Close others */}
          <ContextMenu.Item
            onSelect={() => closeOtherWindows(windowId)}
            disabled={!hasOthers}
            className={`${itemClass} hover:bg-desktop-accent/15`}
          >
            <Layers className="w-4 h-4 text-desktop-text-muted" />
            بستن سایر پنجره‌ها
          </ContextMenu.Item>

          {/* Minimize all */}
          <ContextMenu.Item
            onSelect={() => minimizeAllWindows()}
            className={`${itemClass} hover:bg-desktop-accent/15`}
          >
            <MinusCircle className="w-4 h-4 text-desktop-text-muted" />
            حداقل کردن همه
          </ContextMenu.Item>

          <ContextMenu.Separator className="h-px bg-desktop-border my-1" />

          {/* Close */}
          <ContextMenu.Item
            onSelect={() => closeWindow(windowId)}
            className={`${itemClass} hover:bg-desktop-error/15`}
          >
            <X className="w-4 h-4 text-desktop-error" />
            بستن
          </ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu.Portal>
    </ContextMenu.Root>
  );
}
