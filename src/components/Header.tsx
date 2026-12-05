import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  Search,
  Clock,
  ChevronDown,
  Bell,
  Sun,
  Moon,
  Building2,
  CalendarRange,
  Menu,
  Boxes,
  Check,
  LogOut,
  UserRound,
} from "lucide-react";
import { useWindowStore } from "../store";
import { useAuthStore } from "../store/authStore";
import { useUIStore, COMPANIES, FISCAL_YEARS } from "../store/useUIStore";
import { getThemeById, getOppositeModeTheme } from "../lib/themes";
import { trackEvent } from "../lib/TelemetryService";

type MenuKey = "company" | "fiscal" | "notifications" | "user" | null;

const roleLabels: Record<string, string> = {
  ADMIN: "مدیر",
  EDITOR: "ویرایشگر",
  VIEWER: "بیننده",
};

const roleColors: Record<string, string> = {
  ADMIN: "bg-red-500/15 text-red-400",
  EDITOR: "bg-blue-500/15 text-blue-400",
  VIEWER: "bg-desktop-success/15 text-desktop-success",
};

export default function Header() {
  const setPaletteOpen = useWindowStore((s) => s.setPaletteOpen);
  const theme = useWindowStore((s) => s.theme);
  const setTheme = useWindowStore((s) => s.setTheme);
  const chatCount = useWindowStore((s) => Object.keys(s.windows).length);

  const user = useAuthStore((s) => s.user);
  const switchRole = useAuthStore((s) => s.switchRole);
  const logout = useAuthStore((s) => s.logout);

  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const company = useUIStore((s) => s.company);
  const setCompany = useUIStore((s) => s.setCompany);
  const fiscalYear = useUIStore((s) => s.fiscalYear);
  const setFiscalYear = useUIStore((s) => s.setFiscalYear);
  const notifications = useUIStore((s) => s.notifications);
  const markNotificationRead = useUIStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = useUIStore((s) => s.markAllNotificationsRead);

  const [time, setTime] = useState(() => new Date());
  const [openMenu, setOpenMenu] = useState<MenuKey>(null);

  const isDark = getThemeById(theme).mode === "dark";
  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );
  const companyName =
    COMPANIES.find((c) => c.id === company)?.name ?? COMPANIES[0].name;

  // Live clock
  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const formattedTime = time.toLocaleTimeString("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const formattedDate = time.toLocaleDateString("fa-IR", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  const toggleMenu = (key: Exclude<MenuKey, null>) =>
    setOpenMenu((current) => (current === key ? null : key));
  const closeMenu = () => setOpenMenu(null);

  const handleToggleTheme = () => {
    const next = getOppositeModeTheme(theme);
    setTheme(next);
    trackEvent("THEME_CHANGED", { themeId: next });
  };

  return (
    <header className="h-12 bg-desktop-surface border-b border-desktop-border flex items-center gap-2 px-3 shrink-0 z-sidebar select-none">
      {/* ── Brand (start / right in RTL) ── */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={toggleSidebar}
          className="p-1.5 rounded-md text-desktop-text-muted hover:bg-desktop-surface-hover hover:text-desktop-text transition-colors"
          aria-label={sidebarOpen ? "بستن منوی ماژول‌ها" : "باز کردن منوی ماژول‌ها"}
          aria-expanded={sidebarOpen}
          aria-controls="module-menu-panel"
          title={sidebarOpen ? "بستن منوی ماژول‌ها" : "منوی ماژول‌ها"}
        >
          <Menu className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-desktop-accent/15 border border-desktop-accent/25 flex items-center justify-center">
            <Boxes className="w-4 h-4 text-desktop-accent" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-[13px] font-bold text-desktop-text">پرو پنل</span>
            <span className="text-[9.5px] text-desktop-text-subtle mt-0.5">
              فضای کاری سازمانی
            </span>
          </div>
          <span className="text-2xs text-desktop-text-muted bg-desktop-surface-2 px-1.5 py-0.5 rounded-md border border-desktop-border/60">
            v1.0
          </span>
        </div>
      </div>

      {/* ── Global search / command palette trigger ── */}
      <div className="flex-1 flex justify-center px-2 min-w-0">
        <button
          onClick={() => setPaletteOpen(true)}
          className="group flex items-center gap-2 w-full max-w-[440px] h-8 px-3 rounded-lg bg-desktop-bg/60 border border-desktop-border hover:border-desktop-accent/50 hover:bg-desktop-bg transition-colors"
          aria-label="باز کردن پالت فرمان"
          title="جستجو (Ctrl/Cmd + K)"
        >
          <Search className="w-3.5 h-3.5 text-desktop-text-muted group-hover:text-desktop-accent transition-colors" />
          <span className="flex-1 text-right text-[12.5px] text-desktop-text-muted truncate">
            جستجوی ماژول، پنجره یا فرمان...
          </span>
          {chatCount > 0 && (
            <span className="text-2xs text-desktop-text-subtle hidden sm:inline">
              {chatCount} پنجره باز
            </span>
          )}
          <kbd className="text-2xs bg-desktop-surface-2 px-1.5 py-0.5 rounded border border-desktop-border font-mono text-desktop-text-muted">
            Ctrl K
          </kbd>
        </button>
      </div>

      {/* ── Actions (end / left in RTL) ── */}
      <div className="flex items-center gap-1 shrink-0">
        {/* Company selector */}
        <div className="relative">
          <button
            onClick={() => toggleMenu("company")}
            className={`hidden md:flex items-center gap-1.5 h-8 px-2 rounded-md text-xs transition-colors ${
              openMenu === "company"
                ? "bg-desktop-surface-hover text-desktop-text"
                : "text-desktop-text-muted hover:bg-desktop-surface-hover hover:text-desktop-text"
            }`}
            aria-haspopup="menu"
            aria-expanded={openMenu === "company"}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span className="max-w-[110px] truncate">{companyName}</span>
            <ChevronDown className="w-3 h-3 opacity-60" />
          </button>
          {openMenu === "company" && (
            <MenuPanel onClose={closeMenu} label="انتخاب شرکت">
              {COMPANIES.map((c) => (
                <MenuRow
                  key={c.id}
                  selected={c.id === company}
                  onClick={() => {
                    setCompany(c.id);
                    closeMenu();
                  }}
                >
                  <Building2 className="w-4 h-4 opacity-70" />
                  <span className="flex-1">{c.name}</span>
                  {c.id === company && <Check className="w-4 h-4 text-desktop-accent" />}
                </MenuRow>
              ))}
            </MenuPanel>
          )}
        </div>

        {/* Fiscal year selector */}
        <div className="relative">
          <button
            onClick={() => toggleMenu("fiscal")}
            className={`hidden lg:flex items-center gap-1.5 h-8 px-2 rounded-md text-xs transition-colors ${
              openMenu === "fiscal"
                ? "bg-desktop-surface-hover text-desktop-text"
                : "text-desktop-text-muted hover:bg-desktop-surface-hover hover:text-desktop-text"
            }`}
            aria-haspopup="menu"
            aria-expanded={openMenu === "fiscal"}
          >
            <CalendarRange className="w-3.5 h-3.5" />
            <span>سال مالی {fiscalYear}</span>
            <ChevronDown className="w-3 h-3 opacity-60" />
          </button>
          {openMenu === "fiscal" && (
            <MenuPanel onClose={closeMenu} label="انتخاب سال مالی">
              {FISCAL_YEARS.map((year) => (
                <MenuRow
                  key={year}
                  selected={year === fiscalYear}
                  onClick={() => {
                    setFiscalYear(year);
                    closeMenu();
                  }}
                >
                  <CalendarRange className="w-4 h-4 opacity-70" />
                  <span className="flex-1">سال مالی {year}</span>
                  {year === fiscalYear && <Check className="w-4 h-4 text-desktop-accent" />}
                </MenuRow>
              ))}
            </MenuPanel>
          )}
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => toggleMenu("notifications")}
            className={`relative p-2 rounded-md transition-colors ${
              openMenu === "notifications"
                ? "bg-desktop-surface-hover text-desktop-text"
                : "text-desktop-text-muted hover:bg-desktop-surface-hover hover:text-desktop-text"
            }`}
            aria-label={`اعلان‌ها${unreadCount > 0 ? ` (${unreadCount} خوانده‌نشده)` : ""}`}
            aria-haspopup="menu"
            aria-expanded={openMenu === "notifications"}
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1 left-1 min-w-[14px] h-[14px] px-0.5 rounded-full bg-desktop-error text-white text-[9px] leading-[14px] text-center">
                {unreadCount}
              </span>
            )}
          </button>
          {openMenu === "notifications" && (
            <MenuPanel onClose={closeMenu} label="اعلان‌ها" width="w-80">
              <div className="flex items-center justify-between px-2 py-1.5">
                <span className="text-xs font-semibold text-desktop-text">اعلان‌ها</span>
                <button
                  onClick={markAllNotificationsRead}
                  className="text-2xs text-desktop-accent hover:underline"
                >
                  خواندن همه
                </button>
              </div>
              <div className="max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="px-3 py-6 text-center text-xs text-desktop-text-muted">
                    اعلانی وجود ندارد
                  </p>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n.id}
                      onClick={() => markNotificationRead(n.id)}
                      className="w-full text-right flex gap-2.5 px-2.5 py-2 rounded-lg hover:bg-desktop-surface-hover transition-colors"
                    >
                      <span
                        className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${
                          n.read ? "bg-desktop-border-strong" : "bg-desktop-accent"
                        }`}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-medium text-desktop-text truncate">
                          {n.title}
                        </span>
                        {n.body && (
                          <span className="block text-2xs text-desktop-text-muted mt-0.5 leading-5">
                            {n.body}
                          </span>
                        )}
                        <span className="block text-[9.5px] text-desktop-text-subtle mt-1">
                          {new Date(n.time).toLocaleTimeString("fa-IR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </span>
                    </button>
                  ))
                )}
              </div>
            </MenuPanel>
          )}
        </div>

        {/* Theme toggle */}
        <button
          onClick={handleToggleTheme}
          className="p-2 rounded-md text-desktop-text-muted hover:bg-desktop-surface-hover hover:text-desktop-text transition-colors"
          aria-label={isDark ? "تغییر به تم روشن" : "تغییر به تم تاریک"}
          title={isDark ? "تم روشن" : "تم تاریک"}
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Clock */}
        <div className="hidden xl:flex items-center gap-1.5 px-2 h-8 text-desktop-text-muted border-r border-desktop-border/60 mr-1">
          <Clock className="w-3.5 h-3.5" />
          <span className="text-xs tabular-nums">{formattedTime}</span>
          <span className="text-2xs opacity-60">{formattedDate}</span>
        </div>

        {/* User menu */}
        <div className="relative">
          <button
            onClick={() => toggleMenu("user")}
            className={`flex items-center gap-2 h-8 pr-1 pl-2 rounded-md transition-colors ${
              openMenu === "user"
                ? "bg-desktop-surface-hover"
                : "hover:bg-desktop-surface-hover"
            }`}
            aria-haspopup="menu"
            aria-expanded={openMenu === "user"}
            aria-label="منوی کاربر"
          >
            <span className="w-6 h-6 rounded-full bg-desktop-accent/20 border border-desktop-accent/30 flex items-center justify-center">
              <UserRound className="w-3.5 h-3.5 text-desktop-accent" />
            </span>
            <span className="hidden md:flex flex-col items-start leading-none">
              <span className="text-xs text-desktop-text">{user?.name ?? "کاربر"}</span>
              <span className="text-[9.5px] text-desktop-text-muted mt-0.5">
                {roleLabels[user?.role ?? "ADMIN"] ?? user?.role}
              </span>
            </span>
            <ChevronDown className="w-3 h-3 text-desktop-text-muted hidden md:block" />
          </button>
          {openMenu === "user" && (
            <MenuPanel onClose={closeMenu} label="منوی کاربر" width="w-56">
              <div className="px-2.5 py-2">
                <p className="text-xs font-semibold text-desktop-text">{user?.name ?? "کاربر"}</p>
                <p className="text-2xs text-desktop-text-muted mt-0.5">
                  شناسه: {user?.id ?? "—"}
                </p>
                <span
                  className={`inline-block mt-2 px-2 py-0.5 rounded-md text-2xs ${
                    roleColors[user?.role ?? "ADMIN"] ?? ""
                  }`}
                >
                  {roleLabels[user?.role ?? "ADMIN"] ?? user?.role}
                </span>
              </div>
              <div className="h-px bg-desktop-border my-1" />
              <p className="px-2.5 py-1 text-2xs text-desktop-text-subtle">تغییر نقش</p>
              {(["ADMIN", "EDITOR", "VIEWER"] as const).map((role) => (
                <MenuRow
                  key={role}
                  selected={user?.role === role}
                  onClick={() => {
                    switchRole(role);
                    closeMenu();
                    trackEvent("ROLE_SWITCHED", { role });
                  }}
                >
                  <span className="flex-1">{roleLabels[role]}</span>
                  {user?.role === role && <Check className="w-4 h-4 text-desktop-accent" />}
                </MenuRow>
              ))}
              <div className="h-px bg-desktop-border my-1" />
              <MenuRow
                onClick={() => {
                  logout();
                  closeMenu();
                }}
              >
                <LogOut className="w-4 h-4 opacity-70" />
                <span className="flex-1">خروج از حساب</span>
              </MenuRow>
            </MenuPanel>
          )}
        </div>
      </div>
    </header>
  );
}

/** Backdrop + positioned dropdown panel */
function MenuPanel({
  children,
  onClose,
  label,
  width = "w-56",
}: {
  children: ReactNode;
  onClose: () => void;
  label: string;
  width?: string;
}) {
  return (
    <>
      <button
        className="fixed inset-0 z-40 cursor-default"
        aria-label={`بستن ${label}`}
        onClick={onClose}
        tabIndex={-1}
      />
      <div
        role="menu"
        aria-label={label}
        className={`absolute left-0 top-full mt-2 ${width} rounded-xl border border-desktop-border bg-desktop-surface shadow-panel p-1.5 z-50 animate-menu-in`}
      >
        {children}
      </div>
    </>
  );
}

/** A single row inside a header dropdown menu */
function MenuRow({
  children,
  onClick,
  selected = false,
}: {
  children: ReactNode;
  onClick: () => void;
  selected?: boolean;
}) {
  return (
    <button
      role="menuitem"
      onClick={onClick}
      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs transition-colors ${
        selected
          ? "bg-desktop-accent/15 text-desktop-accent"
          : "text-desktop-text hover:bg-desktop-surface-hover"
      }`}
    >
      {children}
    </button>
  );
}
