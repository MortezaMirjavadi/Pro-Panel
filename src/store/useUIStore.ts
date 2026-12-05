import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface ShellNotification {
  id: string;
  title: string;
  body?: string;
  /** ISO timestamp */
  time: string;
  read: boolean;
}

/** Company / organization options for the header selector */
export const COMPANIES = [
  { id: "holding", name: "هلدینگ پرو" },
  { id: "trading", name: "بازرگانی پرو" },
  { id: "industrial", name: "صنایع پرو" },
] as const;

/** Fiscal year options for the header selector */
export const FISCAL_YEARS = ["۱۴۰۴", "۱۴۰۳", "۱۴۰۲"] as const;

interface UIStore {
  /** Whether the floating module menu panel is open */
  sidebarOpen: boolean;
  /** Active company/organization id */
  company: string;
  /** Active fiscal year label */
  fiscalYear: string;
  /** Shell-level notifications */
  notifications: ShellNotification[];
  toggleSidebar: () => void;
  setSidebarOpen: (value: boolean) => void;
  setCompany: (value: string) => void;
  setFiscalYear: (value: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;
}

const seedNotifications: ShellNotification[] = [
  {
    id: "welcome",
    title: "به پرو پنل خوش آمدید",
    body: "برای شروع یک ماژول را از منوی ماژول‌ها انتخاب کنید.",
    time: new Date().toISOString(),
    read: false,
  },
  {
    id: "shortcuts",
    title: "میانبرهای صفحه‌کلید",
    body: "با Ctrl/Cmd + K پالت فرمان را باز کنید.",
    time: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    read: true,
  },
];

export const useUIStore = create<UIStore>()(
  persist(
    (set) => ({
      sidebarOpen: false,
      company: COMPANIES[0].id,
      fiscalYear: FISCAL_YEARS[0],
      notifications: seedNotifications,

      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
      setSidebarOpen: (value: boolean) => set({ sidebarOpen: value }),
      setCompany: (value: string) => set({ company: value }),
      setFiscalYear: (value: string) => set({ fiscalYear: value }),
      markNotificationRead: (id: string) =>
        set((s) => ({
          notifications: s.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        })),
      markAllNotificationsRead: () =>
        set((s) => ({
          notifications: s.notifications.map((n) => ({ ...n, read: true })),
        })),
      clearNotifications: () => set({ notifications: [] }),
    }),
    {
      name: "pro-panel-shell",
      partialize: (state) => ({
        sidebarOpen: state.sidebarOpen,
        company: state.company,
        fiscalYear: state.fiscalYear,
        notifications: state.notifications,
      }),
    }
  )
);
