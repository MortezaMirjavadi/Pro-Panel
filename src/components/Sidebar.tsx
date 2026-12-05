import { useEffect, useMemo, useRef } from "react";
import type { ReactNode } from "react";
import {
  Search,
  ChevronLeft,
  Clock,
  Settings,
  CircleHelp,
  Moon,
  Sun,
  X,
  Boxes,
  LayoutGrid,
  PanelRightOpen,
} from "lucide-react";
import { toast } from "sonner";
import { useWindowStore } from "../store";
import { useAuthStore } from "../store/authStore";
import { useUIStore } from "../store/useUIStore";
import { featureRegistry } from "../lib/FeatureRegistry";
import { getOppositeModeTheme, getThemeById } from "../lib/themes";
import { useMillerColumns } from "../explorer/useMillerColumns";
import { flattenTerminalItems, menuData } from "../explorer/menuData";
import type { MenuItem } from "../explorer/types";

/** Width of the root column and each additional (nested) column, in px */
const ROOT_COLUMN_WIDTH = 340;
const CHILD_COLUMN_WIDTH = 250;

/** Collect every id in the tree (branches and leaves) */
function collectIds(items: MenuItem[], set = new Set<string>()): Set<string> {
  for (const item of items) {
    set.add(item.id);
    if (item.children) collectIds(item.children, set);
  }
  return set;
}

/** Map a legacy component name ("FileManager") to a registry id ("file-manager") */
function resolveComponentName(name?: string): string | undefined {
  if (!name) return undefined;
  if (featureRegistry.get(name)) return name;
  const kebab = name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
  if (featureRegistry.get(kebab)) return kebab;
  return "dashboard";
}

/**
 * Floating multi-column ("Miller") module menu anchored to the right edge.
 * It slides in/out and widens as nested columns are opened, then collapses
 * back to a single column when a level is closed.
 */
export default function Sidebar() {
  const open = useUIStore((s) => s.sidebarOpen);
  const setOpen = useUIStore((s) => s.setSidebarOpen);

  const { openWindow, windows, activeWindowId, recentApps, theme, setTheme } =
    useWindowStore();
  const hasAccess = useAuthStore((s) => s.hasAccess);

  const {
    columns,
    searchQuery,
    setSearchQuery,
    searchResults,
    selectItem,
    goToColumn,
    reset,
  } = useMillerColumns();

  const searchRef = useRef<HTMLInputElement>(null);
  const isDark = getThemeById(theme).mode === "dark";

  const allIds = useMemo(() => collectIds(menuData), []);
  const terminalIndex = useMemo(() => {
    const map = new Map<string, MenuItem>();
    for (const item of flattenTerminalItems(menuData)) {
      map.set(item.id, item);
    }
    for (const app of featureRegistry.getAll()) {
      if (!map.has(app.id)) {
        map.set(app.id, {
          id: app.id,
          title: app.title,
          icon: app.icon,
          componentName: app.id,
        });
      }
    }
    return map;
  }, []);

  /** Registry apps that are not already part of the seed tree (e.g. App Explorer) */
  const extraRoots = useMemo<MenuItem[]>(
    () =>
      featureRegistry
        .getAll()
        .filter(
          (app) => !allIds.has(app.id) && hasAccess(app.requiredPermissions)
        )
        .map((app) => ({
          id: app.id,
          title: app.title,
          icon: app.icon,
          componentName: app.id,
        })),
    [allIds, hasAccess]
  );

  const rootItems = useMemo(
    () => [...columns[0].items, ...extraRoots],
    [columns, extraRoots]
  );

  const recentItems = useMemo(
    () =>
      recentApps
        .map((id) => terminalIndex.get(id))
        .filter((item): item is MenuItem => Boolean(item))
        .slice(0, 4),
    [recentApps, terminalIndex]
  );

  const query = searchQuery.trim();
  const visibleColumns = query ? 1 : columns.length;
  // Width grows by one column per nesting level; CSS caps it to the viewport.
  const panelWidth = ROOT_COLUMN_WIDTH + CHILD_COLUMN_WIDTH * (visibleColumns - 1);

  // Focus search when opened; close on Escape
  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => searchRef.current?.focus(), 80);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, setOpen]);

  // Reset navigation when the panel finishes closing
  useEffect(() => {
    if (!open) {
      reset();
      setSearchQuery("");
    }
  }, [open, reset, setSearchQuery]);

  const closePanel = () => setOpen(false);

  const openItem = (item: MenuItem) => {
    const componentName = resolveComponentName(item.componentName);
    if (!componentName) return;
    openWindow({ id: item.id, title: item.title, componentName });
    // Return the menu to its resting state: close every nested Miller column
    // and show only the root column, while preserving the current
    // expanded/collapsed sidebar state.
    reset();
  };

  const handleSelect = (columnIndex: number, item: MenuItem) => {
    if (item.children && item.children.length > 0) {
      // Clicking a selected branch again collapses everything below it
      if (columns[columnIndex]?.selectedId === item.id) {
        goToColumn(columnIndex);
      } else {
        selectItem(columnIndex, item.id);
      }
      return;
    }
    openItem(item);
  };

  /** Clicking an icon in the collapsed rail */
  const handleRail = (item: MenuItem) => {
    if (item.children && item.children.length > 0) {
      setSearchQuery("");
      selectItem(0, item.id);
      setOpen(true);
    } else {
      openItem(item);
    }
  };

  const width = `min(100vw, ${panelWidth}px)`;

  return (
    <>
      {/* ── Collapsed rail (docked at the right edge) ── */}
      <aside
        role="navigation"
        aria-label="نوار ماژول‌ها"
        aria-hidden={open}
        inert={open}
        className={`relative z-sidebar flex h-full w-[68px] shrink-0 flex-col border-l border-desktop-border bg-desktop-sidebar ${
          open ? "invisible" : ""
        }`}
      >
        {/* Expand trigger */}
        <div className="flex shrink-0 justify-center py-2">
          <button
            onClick={() => setOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-desktop-border bg-desktop-surface-2 text-desktop-text-muted transition-colors hover:bg-desktop-surface-hover hover:text-desktop-text"
            aria-label="گسترش منوی ماژول‌ها"
            title="منوی ماژول‌ها"
          >
            <PanelRightOpen className="h-[18px] w-[18px]" />
          </button>
        </div>

        <div className="mx-3 h-px shrink-0 bg-desktop-border" />

        {/* Brand mark */}
        <div className="flex shrink-0 justify-center py-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-desktop-accent text-white shadow-window">
            <Boxes className="h-5 w-5" />
          </div>
        </div>

        <div className="mx-3 h-px shrink-0 bg-desktop-border" />

        {/* Module shortcuts */}
        <nav
          aria-label="میانبرهای ماژول"
          className="custom-scrollbar flex flex-1 flex-col items-center gap-1 overflow-y-auto py-2"
        >
          {rootItems.map((item, index) => (
            <RailButton
              key={`rail-${item.id}-${index}`}
              item={item}
              open={Boolean(windows[item.id])}
              active={activeWindowId === item.id}
              onClick={() => handleRail(item)}
            />
          ))}
        </nav>

        {/* Bottom actions */}
        <div className="flex shrink-0 flex-col items-center gap-1 border-t border-desktop-border p-2">
          <RailIcon
            label="تنظیمات"
            onClick={() => {
              openWindow({ id: "settings", title: "تنظیمات", componentName: "settings" });
            }}
          >
            <Settings className="h-[19px] w-[19px]" />
          </RailIcon>
          <RailIcon
            label="تور راهنما"
            onClick={() =>
              toast.info(
                "میانبرها: Ctrl/Cmd + K جستجو، Alt + W پنجره، Alt + D نمایش دسکتاپ"
              )
            }
          >
            <CircleHelp className="h-[19px] w-[19px]" />
          </RailIcon>
          <button
            role="switch"
            aria-checked={isDark}
            aria-label="حالت تیره"
            title="حالت تیره"
            onClick={() => setTheme(getOppositeModeTheme(theme))}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-desktop-accent/15 text-desktop-accent transition-colors hover:bg-desktop-accent/25"
          >
            {isDark ? <Sun className="h-[19px] w-[19px]" /> : <Moon className="h-[19px] w-[19px]" />}
          </button>
        </div>
      </aside>

      <aside
        id="module-menu-panel"
        role="dialog"
        aria-label="منوی ماژول‌ها"
        aria-hidden={!open}
        inert={!open}
        style={{ width: open ? width : 0 }}
        className={`fixed bottom-[60px] right-0 top-[56px] z-[1500] overflow-hidden rounded-l-2xl border-l border-desktop-border bg-desktop-surface shadow-panel transition-[width,opacity] duration-200 ease-desktop ${
          open
            ? "opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      >
        <div
          className="flex h-full flex-row overflow-x-auto custom-scrollbar"
          dir="rtl"
          style={{ width }}
        >
          {/* ── Root column ── */}
          <div className="flex h-full w-[340px] shrink-0 flex-col">
            {/* Brand */}
            <div className="flex shrink-0 items-center gap-3 px-4 pb-3 pt-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-desktop-accent/25 bg-desktop-accent/15">
                <Boxes className="h-5 w-5 text-desktop-accent" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-bold leading-tight text-desktop-text">
                  پرو پنل
                </p>
                <p className="mt-0.5 truncate text-[11px] text-desktop-text-muted">
                  فضای کاری سازمانی
                </p>
              </div>
              <button
                onClick={closePanel}
                className="rounded-md p-1.5 text-desktop-text-muted transition-colors hover:bg-desktop-surface-hover hover:text-desktop-text"
                aria-label="بستن پنل"
                title="بستن"              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Search */}
            <div className="shrink-0 px-3 pb-3">
              <div className="relative">
                <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-desktop-text-muted" />
                <input
                  ref={searchRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="جستجوی ماژول یا صفحه..."
                  className="h-9 w-full rounded-lg border border-desktop-border bg-desktop-bg/60 pl-14 pr-9 text-xs text-desktop-text outline-none transition-colors placeholder:text-desktop-text-muted focus:border-desktop-accent"
                  aria-label="جستجوی ماژول"
                />
                {searchQuery ? (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute left-2 top-1/2 -translate-y-1/2 rounded p-0.5 hover:bg-desktop-surface-hover"
                    aria-label="پاک کردن جستجو"
                  >
                    <X className="h-3 w-3 text-desktop-text-muted" />
                  </button>
                ) : (
                  <kbd className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 font-mono text-[9.5px] text-desktop-text-subtle">
                    Ctrl K
                  </kbd>
                )}
              </div>
            </div>

            {/* Recent + module list */}
            <div className="custom-scrollbar flex-1 overflow-y-auto px-2.5 pb-2">
              {!query && recentItems.length > 0 && (
                <section className="mb-2" aria-label="بازدیدهای اخیر">
                  <SectionLabel icon={<Clock className="h-3.5 w-3.5" />}>
                    بازدیدهای اخیر
                  </SectionLabel>
                  {recentItems.map((item, index) => (
                    <button
                      key={`${item.id}-${index}`}
                      onClick={() => openItem(item)}
                      className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs text-desktop-text-muted transition-colors hover:bg-desktop-surface-hover hover:text-desktop-text"
                    >
                      {item.icon && <item.icon className="h-4 w-4 shrink-0" />}
                      <span className="flex-1 truncate text-right">{item.title}</span>
                    </button>
                  ))}
                </section>
              )}

              <section aria-label="منوی ماژول‌ها">
                <SectionLabel icon={<LayoutGrid className="h-3.5 w-3.5" />}>
                  {query ? `نتایج جستجو (${searchResults.length})` : "منوی ماژول‌ها"}
                </SectionLabel>

                {query
                  ? searchResults.map((item) => (
                      <MenuEntry
                        key={item.id}
                        item={item}
                        open={Boolean(windows[item.id])}
                        active={activeWindowId === item.id}
                        onSelect={() => openItem(item)}
                      />
                    ))
                  : rootItems.map((item, index) => (
                      <MenuEntry
                        key={`${item.id}-${index}`}
                        item={item}
                        branch={Boolean(item.children?.length)}
                        selected={columns[0].selectedId === item.id}
                        open={Boolean(windows[item.id])}
                        active={activeWindowId === item.id}
                        onSelect={() => handleSelect(0, item)}
                      />
                    ))}

                {query && searchResults.length === 0 && (
                  <p className="px-2 py-8 text-center text-xs text-desktop-text-muted">
                    ماژولی یافت نشد
                  </p>
                )}
              </section>
            </div>

            {/* Footer actions */}
            <div className="shrink-0 border-t border-desktop-border/70 p-2">
              <FooterRow
                icon={<Settings className="h-[18px] w-[18px]" />}
                label="تنظیمات"
                ariaLabel="تنظیمات عمومی"
                onClick={() => {
                  openWindow({ id: "settings", title: "تنظیمات", componentName: "settings" });
                }}
              />
              <FooterRow
                icon={<CircleHelp className="h-[18px] w-[18px]" />}
                label="تور راهنما"
                onClick={() => {
                  toast.info(
                    "میانبرها: Ctrl/Cmd + K جستجو، Alt + W پنجره، Alt + D نمایش دسکتاپ"
                  );
                }}
              />
              <button
                role="switch"
                aria-checked={isDark}
                aria-label="حالت تیره"
                onClick={() => setTheme(getOppositeModeTheme(theme))}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-desktop-text transition-colors hover:bg-desktop-surface-hover"
              >
                {isDark ? (
                  <Moon className="h-[18px] w-[18px] text-desktop-text-muted" />
                ) : (
                  <Sun className="h-[18px] w-[18px] text-desktop-text-muted" />
                )}
                <span className="flex-1 text-right">حالت تیره</span>
                <span
                  className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
                    isDark ? "bg-desktop-accent" : "bg-desktop-border-strong"
                  }`}
                  aria-hidden="true"
                >
                  <span
                    className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-all duration-200 ${
                      isDark ? "left-0.5" : "right-0.5"
                    }`}
                  />
                </span>
              </button>
            </div>
          </div>

          {/* ── Nested columns (Miller columns) ── */}
          {!query &&
            columns.slice(1).map((column, index) => {
              const columnIndex = index + 1;
              return (
                <div
                  key={`${column.parentItem?.id ?? "col"}-${columnIndex}`}
                  className="animate-column-in flex h-full w-[250px] shrink-0 flex-col border-l border-desktop-border bg-desktop-surface/60"
                  role="group"
                  aria-label={column.parentItem?.title ?? "دسته‌بندی"}
                >
                  <div className="shrink-0 border-b border-desktop-border px-3 py-3">
                    <span className="text-xs font-semibold text-desktop-text">
                      {column.parentItem?.title}
                    </span>
                  </div>
                  <div className="custom-scrollbar flex-1 overflow-y-auto p-1.5">
                    {column.items.map((item) => (
                      <MenuEntry
                        key={item.id}
                        item={item}
                        branch={Boolean(item.children?.length)}
                        selected={column.selectedId === item.id}
                        open={Boolean(windows[item.id])}
                        active={activeWindowId === item.id}
                        onSelect={() => handleSelect(columnIndex, item)}
                        compact
                      />
                    ))}
                    {column.items.length === 0 && (
                      <p className="px-2 py-8 text-center text-xs text-desktop-text-muted">
                        زیرمنویی وجود ندارد
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      </aside>
    </>
  );
}

/** Small uppercase section label */
function SectionLabel({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-center gap-2 px-2 py-1.5 text-desktop-text-muted">
      {icon}
      <span className="text-[10.5px] font-medium uppercase tracking-wider">{children}</span>
    </div>
  );
}

/** A module/category row inside any column */
function MenuEntry({
  item,
  branch = false,
  selected = false,
  active = false,
  open = false,
  compact = false,
  onSelect,
}: {
  item: MenuItem;
  branch?: boolean;
  selected?: boolean;
  active?: boolean;
  open?: boolean;
  compact?: boolean;
  onSelect: () => void;
}) {
  const Icon = item.icon ?? LayoutGrid;
  return (
    <button
      onClick={onSelect}
      aria-label={item.title}
      aria-current={selected || undefined}
      className={`group flex w-full items-center gap-2.5 rounded-lg border transition-colors ${
        compact ? "px-2.5 py-1.5" : "px-2.5 py-2"
      } ${
        selected || active
          ? "border-desktop-accent/30 bg-desktop-accent/15 text-desktop-text"
          : "border-transparent text-desktop-text-muted hover:bg-desktop-surface-hover hover:text-desktop-text"
      }`}
    >
      <Icon
        className={`h-[18px] w-[18px] shrink-0 ${
          selected || active
            ? "text-desktop-accent"
            : open
              ? "text-desktop-accent/70"
              : "text-desktop-text-muted group-hover:text-desktop-text"
        }`}
      />
      <span className={`flex-1 truncate text-right ${compact ? "text-xs" : "text-[13px]"}`}>
        {item.title}
      </span>
      {open && !selected && !active && (
        <span className="h-1.5 w-1.5 rounded-full bg-desktop-accent/70" aria-hidden="true" />
      )}
      <ChevronLeft
        className={`h-3.5 w-3.5 shrink-0 transition-opacity ${
          selected || active
            ? "text-desktop-accent opacity-70"
            : branch
              ? "opacity-40 group-hover:opacity-70"
              : "opacity-0 group-hover:opacity-40"
        }`}
      />
    </button>
  );
}

/** Footer action row */
function FooterRow({
  icon,
  label,
  ariaLabel,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  ariaLabel?: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={ariaLabel}
      className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-desktop-text-muted transition-colors hover:bg-desktop-surface-hover hover:text-desktop-text"
    >
      <span className="text-desktop-text-muted">{icon}</span>
      <span className="flex-1 text-right">{label}</span>
    </button>
  );
}

/** Icon shortcut in the collapsed rail */
function RailButton({
  item,
  active,
  open,
  onClick,
}: {
  item: MenuItem;
  active: boolean;
  open: boolean;
  onClick: () => void;
}) {
  const Icon = item.icon ?? LayoutGrid;
  return (
    <button
      onClick={onClick}
      aria-label={`میانبر ${item.title}`}
      title={item.title}
      aria-current={active || undefined}
      className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
        active
          ? "bg-desktop-accent/20 text-desktop-accent"
          : "text-desktop-text-muted hover:bg-desktop-surface-hover hover:text-desktop-text"
      }`}
    >
      <Icon className="h-5 w-5" />
      {open && !active && (
        <span className="absolute bottom-1 h-1 w-1 rounded-full bg-desktop-accent/80" aria-hidden="true" />
      )}
    </button>
  );
}

/** Generic icon button in the rail footer */
function RailIcon({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className="flex h-10 w-10 items-center justify-center rounded-xl text-desktop-text-muted transition-colors hover:bg-desktop-surface-hover hover:text-desktop-text"
    >
      {children}
    </button>
  );
}
