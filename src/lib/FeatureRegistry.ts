import { lazy } from "react";
import type { LucideIcon } from "lucide-react";
import type { WindowOptions } from "../store/types";
import {
  LayoutDashboard,
  Users,
  Settings,
  BarChart3,
  FolderOpen,
  MessageSquare,
  Calendar,
  Terminal,
  FolderTree,
  Palette,
  Table,
  SquarePen,
  ShieldCheck,
  FileSearch,
  Keyboard,
  SlidersHorizontal,
  Tags,
  ReceiptText,
} from "lucide-react";

/**
 * Canonical definition of a pluggable application in the desktop shell.
 *
 * Teams register `AppDefinition` objects to add new "apps" (windows) to the
 * desktop without modifying the core OS code (Sidebar, Taskbar, Command Palette).
 */
export interface AppDefinition {
  /** Unique slug used as the window ID prefix and registry key */
  id: string;
  /** Display title (shown in title bar, taskbar, menus) */
  title: string;
  /** Lucide icon component rendered in Sidebar, Taskbar, Command Palette */
  icon: LucideIcon;
  /** Lazy-loaded React component rendered inside the window body */
  component: React.LazyExoticComponent<React.ComponentType>;
  /** Optional navigation group label used by the sidebar */
  group?: string;
  /** RBAC roles allowed to see/use this app. Empty/undefined = public. */
  requiredPermissions?: string[];
  /**
   * Default window presentation for this app. Lets an app open as a
   * module, a compact dialog or a blocking modal, with its own size rules.
   */
  window?: WindowOptions;
}

/**
 * Centralized, immutable registry of all desktop applications.
 *
 * The shell (Sidebar, Taskbar, Command Palette, DynamicWindow) reads from this
 * single source of truth. External plugins can call `register()` at import time
 * to add new apps.
 */
class FeatureRegistry {
  private apps = new Map<string, AppDefinition>();

  /** Register a new application. Overwrites if the ID already exists. */
  register(app: AppDefinition): void {
    this.apps.set(app.id, app);
  }

  /** Register multiple applications at once. */
  registerAll(apps: AppDefinition[]): void {
    for (const app of apps) {
      this.apps.set(app.id, app);
    }
  }

  /** Get a single app definition by its ID. */
  get(id: string): AppDefinition | undefined {
    return this.apps.get(id);
  }

  /**
   * Resolve an app from a component name, which may be a registry ID,
   * a kebab-case ID ("file-manager") or a PascalCase name ("FileManager").
   */
  getByComponent(componentName: string): AppDefinition | undefined {
    const direct = this.apps.get(componentName);
    if (direct) return direct;
    const kebab = componentName
      .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
      .toLowerCase();
    return this.apps.get(kebab);
  }

  /** Get all registered applications (insertion order). */
  getAll(): AppDefinition[] {
    return Array.from(this.apps.values());
  }

  /** Get only the apps the given role is allowed to access. */
  getByAccess(hasAccess: (roles?: string[]) => boolean): AppDefinition[] {
    return this.getAll().filter((app) => hasAccess(app.requiredPermissions));
  }

  /** Resolve the lazy component for a given app ID. */
  getComponent(appId: string): React.LazyExoticComponent<React.ComponentType> | undefined {
    return this.apps.get(appId)?.component;
  }

  /** Resolve the Lucide icon component for a given app ID. */
  getIcon(appId: string): LucideIcon | undefined {
    return this.apps.get(appId)?.icon;
  }

  /**
   * Build a `Record<string, LucideIcon>` keyed by app ID.
   * Useful for components that render icons in lists (Sidebar, Taskbar).
   */
  getIconMap(): Record<string, LucideIcon> {
    const map: Record<string, LucideIcon> = {};
    for (const [id, app] of this.apps) {
      map[id] = app.icon;
    }
    return map;
  }
}

// ── Singleton instance ────────────────────────────────────────────────
export const featureRegistry = new FeatureRegistry();

// ── Built-in application registrations ────────────────────────────────

featureRegistry.registerAll([
  {
    id: "dashboard",
    title: "داشبورد",
    icon: LayoutDashboard,
    group: "عمومی",
    component: lazy(() => import("../windows/Dashboard")),
  },
  {
    id: "users",
    title: "کاربران",
    icon: Users,
    group: "مدیریت",
    component: lazy(() => import("../windows/Users")),
  },
  {
    id: "settings",
    title: "تنظیمات",
    icon: Settings,
    group: "مدیریت",
    component: lazy(() => import("../windows/Settings")),
    window: { minSize: { width: 560, height: 420 } },
  },
  {
    id: "analytics",
    title: "تحلیل‌ها",
    icon: BarChart3,
    group: "عمومی",
    component: lazy(() => import("../windows/Analytics")),
  },
  {
    id: "file-manager",
    title: "مدیریت فایل",
    icon: FolderOpen,
    group: "ابزارها",
    component: lazy(() => import("../windows/FileManager")),
    window: { minSize: { width: 680, height: 440 } },
  },
  {
    id: "messages",
    title: "پیام‌ها",
    icon: MessageSquare,
    group: "عمومی",
    component: lazy(() => import("../windows/Messages")),
  },
  {
    id: "calendar",
    title: "تقویم",
    icon: Calendar,
    group: "عمومی",
    component: lazy(() => import("../windows/Calendar")),
  },
  {
    id: "terminal",
    title: "ترمینال",
    icon: Terminal,
    group: "ابزارها",
    component: lazy(() => import("../windows/Terminal")),
    requiredPermissions: ["ADMIN"],
    window: { minSize: { width: 520, height: 320 } },
  },
  {
    id: "app-explorer",
    title: "کاوشگر برنامه‌ها",
    icon: FolderTree,
    group: "ابزارها",
    component: lazy(() => import("../explorer/AppExplorer")),
    window: { minSize: { width: 720, height: 460 } },
  },
  {
    id: "theme-picker",
    title: "انتخاب تم",
    icon: Palette,
    group: "مدیریت",
    component: lazy(() => import("../components/ThemePicker")),
    // A theme choice is a transient task → present it as a blocking modal.
    window: {
      role: "modal",
      defaultSize: { width: 560, height: 660 },
      maxSize: { width: 760, height: 820 },
    },
  },
  {
    id: "data-grid",
    title: "جدول داده‌ها",
    icon: Table,
    group: "ابزارها",
    component: lazy(() => import("../windows/DataGrid")),
    window: { minSize: { width: 900, height: 480 } },
  },

  // ── Window-role demos ───────────────────────────────────────────────
  {
    id: "quick-entry",
    title: "ثبت سریع سند",
    icon: SquarePen,
    group: "عملیات",
    component: lazy(() => import("../windows/QuickEntry")),
    // Blocking modal with a size range (opening size is clamped to it)
    window: {
      role: "modal",
      defaultSize: { width: 560, height: 680 },
      minSize: { width: 480, height: 560 },
      maxSize: { width: 760, height: 860 },
    },
  },
  {
    id: "confirm-action",
    title: "تأیید پرداخت",
    icon: ShieldCheck,
    group: "خزانه‌داری",
    component: lazy(() => import("../windows/ConfirmAction")),
    // Fixed-size modal: min === max, so it can never be resized
    window: {
      role: "modal",
      defaultSize: { width: 440, height: 280 },
      minSize: { width: 440, height: 280 },
      maxSize: { width: 440, height: 280 },
    },
  },
  {
    id: "report-preview",
    title: "پیش‌نمایش گزارش",
    icon: FileSearch,
    group: "گزارش‌ها",
    component: lazy(() => import("../windows/ReportPreview")),
    // Dialog that can be resized within a min/max range, but never
    // minimized or maximized and never snapped.
    window: {
      role: "dialog",
      resizable: true,
      defaultSize: { width: 760, height: 540 },
      minSize: { width: 640, height: 420 },
      maxSize: { width: 900, height: 640 },
    },
  },
  {
    id: "shortcut-sheet",
    title: "میانبرهای صفحه‌کلید",
    icon: Keyboard,
    group: "تنظیمات",
    component: lazy(() => import("../windows/ShortcutSheet")),
    // Fixed-size dialog (min === max, resizing disabled)
    window: {
      role: "dialog",
      defaultSize: { width: 480, height: 420 },
      minSize: { width: 480, height: 420 },
      maxSize: { width: 480, height: 420 },
    },
  },
  {
    id: "properties-panel",
    title: "پنل خصوصیات",
    icon: SlidersHorizontal,
    group: "تنظیمات",
    component: lazy(() => import("../windows/PropertiesPanel")),
    // Tall, narrow inspector: movable + resizable (320×420 – 460×760)
    window: {
      role: "dialog",
      resizable: true,
      defaultSize: { width: 360, height: 560 },
      minSize: { width: 320, height: 420 },
      maxSize: { width: 460, height: 760 },
    },
  },
  {
    id: "tag-editor",
    title: "ویرایشگر برچسب",
    icon: Tags,
    group: "مدیریت",
    component: lazy(() => import("../windows/TagEditor")),
    // Wide, short form: movable + resizable (420×300 – 640×460)
    window: {
      role: "dialog",
      resizable: true,
      defaultSize: { width: 520, height: 360 },
      minSize: { width: 420, height: 300 },
      maxSize: { width: 640, height: 460 },
    },
  },
  {
    id: "invoice-preview",
    title: "پیش‌نمایش فاکتور",
    icon: ReceiptText,
    group: "خزانه‌داری",
    component: lazy(() => import("../windows/InvoicePreview")),
    // Movable but locked size: resizing disabled, min === max
    window: {
      role: "dialog",
      resizable: false,
      defaultSize: { width: 640, height: 480 },
      minSize: { width: 640, height: 480 },
      maxSize: { width: 640, height: 480 },
    },
  },
]);
