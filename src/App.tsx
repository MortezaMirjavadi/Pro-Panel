import { useEffect, useRef } from "react";
import { Boxes, Command as CommandIcon, ArrowLeft } from "lucide-react";
import { useWindowStore } from "./store";
import { featureRegistry } from "./lib/FeatureRegistry";
import { getThemeById } from "./lib/themes";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Taskbar from "./components/Taskbar";
import DynamicWindow from "./components/DynamicWindow";
import CommandPalette from "./components/CommandPalette";
import GlobalShortcuts from "./components/GlobalShortcuts";
import DesktopContextMenu from "./components/DesktopContextMenu";
import { useIsMobile } from "./lib/useIsMobile";
import { Toaster } from "sonner";

export default function App() {
  const windows = useWindowStore((s) => s.windows);
  const theme = useWindowStore((s) => s.theme);
  const wallpaper = useWindowStore((s) => s.wallpaper);
  const hasUnsavedChanges = useWindowStore((s) => s.hasUnsavedChanges);
  const reflowWindows = useWindowStore((s) => s.reflowWindows);
  const allWindows = Object.values(windows);
  const isMobile = useIsMobile();
  const mainRef = useRef<HTMLElement>(null);

  // Keep windows inside the desktop viewport whenever the browser is
  // resized, zooms, or regains focus. `main` is the area between the header,
  // the taskbar and the edges, so measuring it excludes all shell chrome.
  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;
    let raf = 0;
    const apply = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        reflowWindows({ width: el.clientWidth, height: el.clientHeight });
      });
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") apply();
    };

    window.addEventListener("resize", apply);
    window.addEventListener("focus", apply);
    document.addEventListener("visibilitychange", onVisibilityChange);
    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(apply) : null;
    observer?.observe(el);
    apply();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", apply);
      window.removeEventListener("focus", apply);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      observer?.disconnect();
    };
  }, [reflowWindows]);

  // Sync theme to the document root so background, native controls and
  // inherited CSS tokens (e.g. derived surfaces) resolve correctly.
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    root.style.colorScheme = getThemeById(theme).mode;
  }, [theme]);

  // Warn before browser tab close/refresh if any window has unsaved changes
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges()) {
        e.preventDefault();
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [hasUnsavedChanges]);

  return (
    <div
      dir="rtl"
      data-theme={theme}
      className="h-screen w-screen flex flex-col overflow-hidden select-none bg-desktop-bg text-desktop-text"
    >
      {/* ── Top Application Header ── */}
      {!isMobile && <Header />}

      {/* ── Main Content Area ── */}
      <div className="flex flex-1 overflow-hidden">
        {/* In RTL the first flex item sits on the right, so the rail is rendered first */}
        {!isMobile && <Sidebar />}

        <DesktopContextMenu>
          <main ref={mainRef} className="flex-1 min-w-0 relative overflow-hidden">
            {/* Background: wallpaper or calm layered gradient + dot-grid */}
            {!isMobile &&
              (wallpaper ? (
                <div
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: `url(${wallpaper})` }}
                />
              ) : (
                <>
                  <div
                    className="absolute inset-0"
                    style={{
                      backgroundImage:
                        "radial-gradient(1100px 560px at 82% -8%, color-mix(in srgb, var(--color-accent) 14%, transparent), transparent 65%), radial-gradient(900px 520px at 10% 110%, color-mix(in srgb, var(--color-accent) 9%, transparent), transparent 60%)",
                    }}
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      backgroundImage:
                        "radial-gradient(circle, var(--color-dot-grid) 1px, transparent 1px)",
                      backgroundSize: "26px 26px",
                      opacity: 0.05,
                    }}
                  />
                </>
              ))}

            {/* Windows */}
            {allWindows.map((win) => (
              <DynamicWindow key={win.id} window={win} />
            ))}

            {/* Empty state — desktop only */}
            {allWindows.length === 0 && !isMobile && <EmptyDesktop />}

            {/* Mobile: show app list when no windows open */}
            {allWindows.length === 0 && isMobile && <MobileAppList />}
          </main>
        </DesktopContextMenu>
      </div>

      {/* ── Taskbar ── */}
      {!isMobile && <Taskbar />}

      {/* ── Command Palette (overlay) ── */}
      <CommandPalette />

      {/* ── Global Keyboard Shortcuts (invisible) ── */}
      <GlobalShortcuts />

      {/* ── Toast Notifications ── */}
      <Toaster
        position={isMobile ? "top-center" : "bottom-left"}
        dir="rtl"
        toastOptions={{
          style: {
            background: "var(--color-toast-bg)",
            color: "var(--color-toast-text)",
            border: "1px solid var(--color-toast-border)",
            fontSize: "13px",
          },
        }}
      />
    </div>
  );
}

/** Polished empty-desktop state with a command-palette shortcut */
function EmptyDesktop() {
  const setPaletteOpen = useWindowStore((s) => s.setPaletteOpen);

  return (
    <div className="absolute inset-0 flex items-center justify-center p-6">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-desktop-surface border border-desktop-border flex items-center justify-center shadow-window mb-5">
          <Boxes className="w-8 h-8 text-desktop-accent" />
        </div>
        <h2 className="text-lg font-bold text-desktop-text">به فضای کاری خود خوش آمدید</h2>
        <p className="text-sm text-desktop-text-muted mt-2 leading-6">
          از منوی ماژول‌ها یک ماژول انتخاب کنید یا با پالت فرمان سریع جستجو کنید.
        </p>

        <button
          onClick={() => setPaletteOpen(true)}
          className="inline-flex items-center gap-2 mt-6 h-9 px-4 rounded-lg bg-desktop-accent text-white text-sm hover:bg-desktop-accent-hover transition-colors"
        >
          <CommandIcon className="w-4 h-4" />
          باز کردن پالت فرمان
          <kbd className="text-2xs bg-white/20 px-1.5 py-0.5 rounded font-mono">⌘K</kbd>
        </button>

        <div className="flex items-center justify-center gap-3 mt-7 opacity-50" aria-hidden="true">
          {featureRegistry.getAll().slice(0, 5).map((app) => {
            const Icon = app.icon;
            return (
              <span
                key={app.id}
                className="w-9 h-9 rounded-lg bg-desktop-surface border border-desktop-border flex items-center justify-center"
              >
                <Icon className="w-[18px] h-[18px] text-desktop-text-muted" />
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** Mobile-friendly app launcher shown when no windows are open */
function MobileAppList() {
  const { openWindow } = useWindowStore();

  const apps = [
    { id: "dashboard", title: "داشبورد", componentName: "Dashboard" },
    { id: "users", title: "کاربران", componentName: "Users" },
    { id: "analytics", title: "تحلیل‌ها", componentName: "Analytics" },
    { id: "messages", title: "پیام‌ها", componentName: "Messages" },
    { id: "calendar", title: "تقویم", componentName: "Calendar" },
    { id: "file-manager", title: "مدیریت فایل", componentName: "FileManager" },
    { id: "settings", title: "تنظیمات", componentName: "Settings" },
    { id: "app-explorer", title: "کاوشگر", componentName: "AppExplorer" },
  ];

  return (
    <div className="absolute inset-0 overflow-auto p-4" dir="rtl">
      <h2 className="text-lg font-bold mb-4 text-center">برنامه‌ها</h2>
      <div className="grid grid-cols-3 gap-3">
        {apps.map((app) => (
          <button
            key={app.id}
            onClick={() =>
              openWindow({
                id: app.id,
                title: app.title,
                componentName: app.componentName,
              })
            }
            className="flex flex-col items-center gap-2 p-4 rounded-xl bg-desktop-surface border border-desktop-border hover:border-desktop-accent/50 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-desktop-text-muted" />
            <span className="text-sm font-medium">{app.title}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
