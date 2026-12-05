import { useHotkeys } from "react-hotkeys-hook";
import { toast } from "sonner";
import { useWindowStore } from "../store";
import type { WorkspaceLayout } from "../store/types";

/**
 * Invisible component that registers global keyboard shortcuts.
 * Render once in the app root.
 */
export default function GlobalShortcuts() {
  const {
    isPaletteOpen,
    setPaletteOpen,
    activeWindowId,
    closeWindow,
    minimizeWindow,
    toggleShowDesktop,
    applyLayout,
    windows,
  } = useWindowStore();

  const runLayout = (layout: WorkspaceLayout) => {
    const main = document.querySelector<HTMLElement>("main");
    if (main) applyLayout(layout, { width: main.clientWidth, height: main.clientHeight });
  };

  /** Ctrl+K / Cmd+K → Toggle command palette */
  useHotkeys("mod+k", (e) => {
    e.preventDefault();
    setPaletteOpen(!isPaletteOpen);
  }, { enableOnFormTags: true });

  /** Escape → Close command palette */
  useHotkeys("escape", () => {
    if (isPaletteOpen) setPaletteOpen(false);
  }, { enableOnFormTags: true });

  /** Alt+W → Close active window */
  useHotkeys("alt+w", (e) => {
    e.preventDefault();
    if (activeWindowId && windows[activeWindowId]) {
      const title = windows[activeWindowId].title;
      closeWindow(activeWindowId);
      toast.info(`پنجره "${title}" بسته شد`);
    }
  }, { enableOnFormTags: true });

  /** Alt+M → Minimize active window */
  useHotkeys("alt+m", (e) => {
    e.preventDefault();
    if (activeWindowId && windows[activeWindowId]) {
      minimizeWindow(activeWindowId);
      toast.info(`پنجره "${windows[activeWindowId].title}" حداقل شد`);
    }
  }, { enableOnFormTags: true });

  /** Alt+D → Toggle Show Desktop */
  useHotkeys("alt+d", (e) => {
    e.preventDefault();
    toggleShowDesktop();
    toast.info("نمایش دسکتاپ");
  }, { enableOnFormTags: true });

  /** Alt+Shift+1 / 2 / 3 → Split / Grid / Focus layouts */
  useHotkeys("alt+shift+1", (e) => {
    e.preventDefault();
    runLayout("split");
    toast.info("چیدمان دو ستونه اعمال شد");
  }, { enableOnFormTags: true });

  useHotkeys("alt+shift+2", (e) => {
    e.preventDefault();
    runLayout("grid");
    toast.info("چیدمان شبکه‌ای اعمال شد");
  }, { enableOnFormTags: true });

  useHotkeys("alt+shift+3", (e) => {
    e.preventDefault();
    runLayout("focus");
    toast.info("حالت تمرکز اعمال شد");
  }, { enableOnFormTags: true });

  return null;
}
