import { useEffect, useMemo, useState } from "react";
import { Command } from "cmdk";
import {
  X,
  AppWindow,
  Grid3x3,
  LayoutDashboard,
  Clock,
  Monitor,
  XCircle,
  Columns2,
  Grid2x2,
  Maximize2,
  RotateCcw,
  Sun,
  Moon,
  Settings,
} from "lucide-react";
import { useWindowStore } from "../store";
import { useAuthStore } from "../store/authStore";
import { featureRegistry } from "../lib/FeatureRegistry";
import { getThemeById, getOppositeModeTheme } from "../lib/themes";
import { trackEvent } from "../lib/TelemetryService";

/** Wrap the substring matching the query in a highlight mark */
function Highlight({ text, query }: { text: string; query: string }) {
  const term = query.trim().toLowerCase();
  if (!term) return <>{text}</>;
  const index = text.toLowerCase().indexOf(term);
  if (index === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, index)}
      <mark className="bg-desktop-accent/30 text-inherit rounded px-0.5">
        {text.slice(index, index + term.length)}
      </mark>
      {text.slice(index + term.length)}
    </>
  );
}

export default function CommandPalette() {
  const isPaletteOpen = useWindowStore((s) => s.isPaletteOpen);
  const setPaletteOpen = useWindowStore((s) => s.setPaletteOpen);
  const windows = useWindowStore((s) => s.windows);
  const recentApps = useWindowStore((s) => s.recentApps);
  const focusWindow = useWindowStore((s) => s.focusWindow);
  const unminimizeWindow = useWindowStore((s) => s.unminimizeWindow);
  const openWindow = useWindowStore((s) => s.openWindow);
  const toggleShowDesktop = useWindowStore((s) => s.toggleShowDesktop);
  const closeAllWindows = useWindowStore((s) => s.closeAllWindows);
  const applyLayout = useWindowStore((s) => s.applyLayout);
  const restorePreviousLayout = useWindowStore((s) => s.restorePreviousLayout);
  const theme = useWindowStore((s) => s.theme);
  const setTheme = useWindowStore((s) => s.setTheme);
  const hasAccess = useAuthStore((s) => s.hasAccess);

  const [query, setQuery] = useState("");

  useEffect(() => {
    if (isPaletteOpen) setQuery("");
  }, [isPaletteOpen]);

  const openWindows = Object.values(windows);

  /** Filter available apps by the current user's role */
  const accessibleApps = useMemo(
    () => featureRegistry.getByAccess(hasAccess),
    [hasAccess]
  );

  const recentItems = useMemo(() => {
    const result: typeof accessibleApps = [];
    for (const id of recentApps) {
      const app = accessibleApps.find((a) => a.id === id);
      if (app && !result.some((r) => r.id === app.id)) result.push(app);
      if (result.length >= 5) break;
    }
    return result;
  }, [recentApps, accessibleApps]);

  const isDark = getThemeById(theme).mode === "dark";

  const close = () => setPaletteOpen(false);

  const handleSelectWindow = (windowId: string) => {
    const win = windows[windowId];
    if (!win) return;
    if (win.isMinimized) unminimizeWindow(windowId);
    else focusWindow(windowId);
    close();
    trackEvent("WINDOW_FOCUSED", { appId: windowId, source: "palette" });
  };

  const handleOpenApp = (appId: string) => {
    const app = featureRegistry.get(appId);
    if (!app) return;
    openWindow({ id: app.id, title: app.title, componentName: app.id });
    close();
    trackEvent("SEARCH_USED", { appId: app.id, action: "open" });
  };

  const runLayout = (layout: "split" | "grid" | "focus") => {
    const main = document.querySelector<HTMLElement>("main");
    if (main) applyLayout(layout, { width: main.clientWidth, height: main.clientHeight });
    close();
  };

  const toggleTheme = () => {
    const next = getOppositeModeTheme(theme);
    setTheme(next);
    trackEvent("THEME_CHANGED", { themeId: next });
    close();
  };

  if (!isPaletteOpen) return null;

  return (
    <div
      className="fixed inset-0 z-palette flex items-start justify-center pt-[18vh] bg-black/45 backdrop-blur-sm"
      role="dialog"
      aria-label="پالت فرمان"
      aria-modal="true"
      onClick={close}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          close();
        }
      }}
    >
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-[600px] mx-4 animate-palette-in">
        <Command shouldFilter>
          <div className="relative">
            <Command.Input
              placeholder="جستجوی ماژول، پنجره یا فرمان..."
              autoFocus
              value={query}
              onValueChange={setQuery}
            />
            <button
              onClick={close}
              className="absolute left-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-desktop-text-muted hover:bg-desktop-surface-hover transition-colors"
              aria-label="بستن پالت فرمان"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <Command.List>
            <Command.Empty>نتیجه‌ای یافت نشد.</Command.Empty>

            {/* ── Recently used ── */}
            {recentItems.length > 0 && (
              <Command.Group heading="اخیراً استفاده‌شده">
                {recentItems.map((app) => {
                  const Icon = app.icon ?? LayoutDashboard;
                  return (
                    <Command.Item
                      key={`recent-${app.id}`}
                      value={`recent ${app.title} ${app.id}`}
                      onSelect={() => handleOpenApp(app.id)}
                    >
                      <Clock className="w-4 h-4 text-desktop-text-muted" />
                      <Icon className="w-4 h-4 text-desktop-accent" />
                      <span className="flex-1">
                        <Highlight text={app.title} query={query} />
                      </span>
                      <span className="cmdk-hint text-2xs text-desktop-text-subtle">اخیر</span>
                    </Command.Item>
                  );
                })}
              </Command.Group>
            )}

            {/* ── Open windows ── */}
            {openWindows.length > 0 && (
              <>
                <Command.Separator />
                <Command.Group heading="پنجره‌های باز">
                  {openWindows.map((win) => (
                    <Command.Item
                      key={`open-${win.id}`}
                      value={`open ${win.title} ${win.componentName}`}
                      onSelect={() => handleSelectWindow(win.id)}
                    >
                      <AppWindow className="w-4 h-4 text-desktop-accent" />
                      <span className="flex-1">
                        <Highlight text={win.title} query={query} />
                      </span>
                      {win.isMinimized ? (
                        <span className="cmdk-sub text-2xs text-desktop-text-muted bg-desktop-border/50 px-2 py-0.5 rounded">
                          حداقل شده
                        </span>
                      ) : (
                        <span className="cmdk-sub text-2xs text-desktop-success bg-desktop-success/15 px-2 py-0.5 rounded">
                          باز
                        </span>
                      )}
                    </Command.Item>
                  ))}
                </Command.Group>
              </>
            )}

            <Command.Separator />

            {/* ── Modules ── */}
            <Command.Group heading="ماژول‌ها">
              {accessibleApps.map((app) => {
                const Icon = app.icon ?? LayoutDashboard;
                const isOpen = Boolean(windows[app.id]);
                return (
                  <Command.Item
                    key={`app-${app.id}`}
                    value={`app ${app.title} ${app.id}`}
                    onSelect={() => handleOpenApp(app.id)}
                  >
                    <Grid3x3 className="w-4 h-4 text-desktop-text-muted" />
                    <Icon className="w-4 h-4 text-desktop-accent" />
                    <span className="flex-1">
                      <Highlight text={app.title} query={query} />
                    </span>
                    {isOpen && (
                      <span className="cmdk-sub text-2xs text-desktop-success bg-desktop-success/15 px-2 py-0.5 rounded">
                        باز
                      </span>
                    )}
                  </Command.Item>
                );
              })}
            </Command.Group>

            <Command.Separator />

            {/* ── Window / workspace actions ── */}
            <Command.Group heading="فرمان‌ها">
              <Command.Item value="action show desktop نمایش دسکتاپ" onSelect={() => { toggleShowDesktop(); close(); }}>
                <Monitor className="w-4 h-4 text-desktop-text-muted" />
                <span className="flex-1">نمایش دسکتاپ</span>
              </Command.Item>
              <Command.Item value="action close all بستن همه پنجره‌ها" onSelect={() => { closeAllWindows(); close(); }}>
                <XCircle className="w-4 h-4 text-desktop-text-muted" />
                <span className="flex-1">بستن همه پنجره‌ها</span>
              </Command.Item>
              <Command.Item value="action layout split نمای دو ستونه" onSelect={() => runLayout("split")}>
                <Columns2 className="w-4 h-4 text-desktop-text-muted" />
                <span className="flex-1">چیدمان دو ستونه</span>
                <span className="cmdk-hint text-2xs text-desktop-text-subtle">Split</span>
              </Command.Item>
              <Command.Item value="action layout grid نمای شبکه‌ای" onSelect={() => runLayout("grid")}>
                <Grid2x2 className="w-4 h-4 text-desktop-text-muted" />
                <span className="flex-1">چیدمان شبکه‌ای</span>
                <span className="cmdk-hint text-2xs text-desktop-text-subtle">Grid</span>
              </Command.Item>
              <Command.Item value="action layout focus تمرکز روی پنجره" onSelect={() => runLayout("focus")}>
                <Maximize2 className="w-4 h-4 text-desktop-text-muted" />
                <span className="flex-1">تمرکز روی پنجره فعال</span>
                <span className="cmdk-hint text-2xs text-desktop-text-subtle">Focus</span>
              </Command.Item>
              <Command.Item
                value="action restore layout بازگردانی چیدمان قبلی"
                onSelect={() => {
                  restorePreviousLayout();
                  close();
                }}
              >
                <RotateCcw className="w-4 h-4 text-desktop-text-muted" />
                <span className="flex-1">بازگردانی چیدمان قبلی</span>
              </Command.Item>
              <Command.Item value="action theme تغییر تم روشن تاریک" onSelect={toggleTheme}>
                {isDark ? (
                  <Sun className="w-4 h-4 text-desktop-text-muted" />
                ) : (
                  <Moon className="w-4 h-4 text-desktop-text-muted" />
                )}
                <span className="flex-1">
                  تغییر به تم {isDark ? "روشن" : "تاریک"}
                </span>
              </Command.Item>
              <Command.Item value="action settings تنظیمات" onSelect={() => handleOpenApp("settings")}>
                <Settings className="w-4 h-4 text-desktop-text-muted" />
                <span className="flex-1">باز کردن تنظیمات</span>
              </Command.Item>
            </Command.Group>
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
