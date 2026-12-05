import {
  LayoutDashboard,
  Users,
  Settings,
  BarChart3,
  FolderOpen,
  MessageSquare,
  Calendar,
  Terminal,
  Shield,
  Bell,
  Palette,
  Globe,
  FileText,
  Image,
  Film,
  Music,
  Database,
  Server,
  Code,
  GitBranch,
  Smartphone,
  ShoppingCart,
  CreditCard,
  Package,
  TrendingUp,
  PieChart,
  Activity,
  UserCheck,
  UserPlus,
  Key,
  Lock,
  Cog,
  Brush,
  Languages,
  Mail,
  Phone,
  Map,
  Wallet,
  Landmark,
  Receipt,
  Warehouse,
  HandCoins,
  Briefcase,
  ClipboardList,
  Calculator,
  BookOpen,
  Truck,
  Scale,
  Banknote,
  Layers,
  Target,
  CircleDollarSign,
  PiggyBank,
  Building2,
  Store,
  Archive,
  Package2,
  Boxes,
  FolderKanban,
  UsersRound,
  UserRound,
  SquarePen,
  ShieldCheck,
  FileSearch,
  Keyboard,
  SlidersHorizontal,
  Tags,
  ReceiptText,
} from "lucide-react";
import type { MenuItem } from "./types";

/**
 * Deeply nested menu structure (4+ levels).
 * Terminal nodes have `componentName` (maps to the component registry).
 * Branch nodes have `children`.
 */
export const menuData: MenuItem[] = [
  // ── Dashboard ──
  {
    id: "dashboard",
    title: "داشبورد",
    icon: LayoutDashboard,
    componentName: "Dashboard",
  },

  // ── Users (branch) ──
  {
    id: "users",
    title: "کاربران",
    icon: Users,
    children: [
      {
        id: "users-list",
        title: "لیست کاربران",
        icon: UserCheck,
        componentName: "Users",
      },
      {
        id: "users-roles",
        title: "نقش‌ها و دسترسی‌ها",
        icon: Shield,
        allowedRoles: ["ADMIN"],
        children: [
          {
            id: "users-roles-admin",
            title: "مدیران سیستم",
            icon: Key,
            componentName: "Users",
          },
          {
            id: "users-roles-editor",
            title: "ویرایشگران",
            icon: Code,
            componentName: "Users",
          },
          {
            id: "users-roles-viewer",
            title: "بینندگان",
            icon: Users,
            componentName: "Users",
          },
          {
            id: "users-roles-permissions",
            title: "سطوح دسترسی",
            icon: Lock,
            children: [
              {
                id: "perm-read",
                title: "فقط خواندنی",
                icon: FileText,
                componentName: "Users",
              },
              {
                id: "perm-write",
                title: "خواندن و نوشتن",
                icon: Code,
                componentName: "Users",
              },
              {
                id: "perm-admin",
                title: "دسترسی کامل",
                icon: Shield,
                componentName: "Users",
              },
            ],
          },
        ],
      },
      {
        id: "users-add",
        title: "افزودن کاربر",
        icon: UserPlus,
        componentName: "Users",
        allowedRoles: ["ADMIN", "EDITOR"],
      },
      {
        // Wide, short dialog: movable + resizable (420×300 – 640×460)
        id: "tag-editor",
        title: "ویرایشگر برچسب",
        icon: Tags,
        componentName: "TagEditor",
      },
    ],
  },

  // ── Analytics (branch) ──
  {
    id: "analytics",
    title: "تحلیل‌ها",
    icon: BarChart3,
    children: [
      {
        id: "analytics-overview",
        title: "نمای کلی",
        icon: PieChart,
        componentName: "Analytics",
      },
      {
        id: "analytics-traffic",
        title: "ترافیک سایت",
        icon: TrendingUp,
        children: [
          {
            id: "traffic-realtime",
            title: "لحظه‌ای",
            icon: Activity,
            componentName: "Analytics",
          },
          {
            id: "traffic-sources",
            title: "منابع ورودی",
            icon: Globe,
            componentName: "Analytics",
          },
          {
            id: "traffic-pages",
            title: "پربازدیدترین صفحات",
            icon: FileText,
            componentName: "Analytics",
          },
        ],
      },
      {
        id: "analytics-reports",
        title: "گزارش‌ها",
        icon: FileText,
        children: [
          {
            id: "reports-daily",
            title: "گزارش روزانه",
            icon: Calendar,
            componentName: "Analytics",
          },
          {
            id: "reports-monthly",
            title: "گزارش ماهانه",
            icon: BarChart3,
            componentName: "Analytics",
          },
          {
            id: "reports-custom",
            title: "گزارش سفارشی",
            icon: Settings,
            componentName: "Analytics",
          },
        ],
      },
    ],
  },

  // ── File Manager (branch) ──
  {
    id: "file-manager",
    title: "مدیریت فایل",
    icon: FolderOpen,
    children: [
      {
        id: "files-documents",
        title: "اسناد",
        icon: FileText,
        componentName: "FileManager",
      },
      {
        id: "files-media",
        title: "رسانه‌ها",
        icon: Image,
        children: [
          {
            id: "media-images",
            title: "تصاویر",
            icon: Image,
            componentName: "FileManager",
          },
          {
            id: "media-videos",
            title: "ویدیو",
            icon: Film,
            componentName: "FileManager",
          },
          {
            id: "media-music",
            title: "موسیقی",
            icon: Music,
            componentName: "FileManager",
          },
        ],
      },
      {
        id: "files-downloads",
        title: "دانلودها",
        icon: FolderOpen,
        componentName: "FileManager",
      },
    ],
  },

  // ── Messages ──
  {
    id: "messages",
    title: "پیام‌ها",
    icon: MessageSquare,
    componentName: "Messages",
  },

  // ── Calendar ──
  {
    id: "calendar",
    title: "تقویم",
    icon: Calendar,
    componentName: "Calendar",
  },

  // ── Settings (deep branch) ──
  {
    id: "settings",
    title: "تنظیمات",
    icon: Settings,
    children: [
      {
        id: "settings-general",
        title: "عمومی",
        icon: Cog,
        componentName: "Settings",
      },
      {
        id: "settings-appearance",
        title: "ظاهر",
        icon: Palette,
        children: [
          {
            id: "appearance-theme",
            title: "قالب",
            icon: Brush,
            componentName: "Settings",
          },
          {
            id: "appearance-wallpaper",
            title: "والپیپر",
            icon: Image,
            componentName: "Settings",
          },
          {
            id: "appearance-fonts",
            title: "فونت‌ها",
            icon: FileText,
            componentName: "Settings",
          },
          {
            // Tall, narrow dialog: movable + resizable (320×420 – 460×760)
            id: "properties-panel",
            title: "پنل خصوصیات",
            icon: SlidersHorizontal,
            componentName: "PropertiesPanel",
          },
        ],
      },
      {
        id: "settings-notifications",
        title: "اعلان‌ها",
        icon: Bell,
        componentName: "Settings",
      },
      {
        // Fixed-size dialog (480×420) listing global shortcuts
        id: "shortcut-sheet",
        title: "میانبرهای صفحه‌کلید",
        icon: Keyboard,
        componentName: "ShortcutSheet",
      },
      {
        id: "settings-security",
        title: "امنیت",
        icon: Shield,
        allowedRoles: ["ADMIN"],
        children: [
          {
            id: "security-2fa",
            title: "احراز هویت دو مرحله‌ای",
            icon: Lock,
            componentName: "Settings",
          },
          {
            id: "security-sessions",
            title: "نشست‌های فعال",
            icon: Smartphone,
            componentName: "Settings",
          },
          {
            id: "security-api",
            title: "کلیدهای API",
            icon: Key,
            componentName: "Settings",
          },
        ],
      },
      {
        id: "settings-language",
        title: "زبان و منطقه",
        icon: Languages,
        children: [
          {
            id: "lang-farsi",
            title: "فارسی",
            icon: Globe,
            componentName: "Settings",
          },
          {
            id: "lang-english",
            title: "English",
            icon: Globe,
            componentName: "Settings",
          },
          {
            id: "lang-arabic",
            title: "العربية",
            icon: Globe,
            componentName: "Settings",
          },
        ],
      },
    ],
  },

  // ── E-Commerce (branch) ──
  {
    id: "ecommerce",
    title: "فروشگاه",
    icon: ShoppingCart,
    children: [
      {
        id: "shop-products",
        title: "محصولات",
        icon: Package,
        children: [
          {
            id: "products-list",
            title: "لیست محصولات",
            icon: Package,
            componentName: "FileManager",
          },
          {
            id: "products-categories",
            title: "دسته‌بندی‌ها",
            icon: FolderOpen,
            componentName: "FileManager",
          },
          {
            id: "products-inventory",
            title: "موجودی انبار",
            icon: Database,
            componentName: "FileManager",
          },
        ],
      },
      {
        id: "shop-orders",
        title: "سفارشات",
        icon: ShoppingCart,
        componentName: "Analytics",
      },
      {
        id: "shop-payments",
        title: "پرداخت‌ها",
        icon: CreditCard,
        componentName: "Analytics",
      },
    ],
  },

  // ── Infrastructure (branch) ──
  {
    id: "infra",
    title: "زیرساخت",
    icon: Server,
    allowedRoles: ["ADMIN"],
    children: [
      {
        id: "infra-servers",
        title: "سرورها",
        icon: Server,
        componentName: "Terminal",
      },
      {
        id: "infra-database",
        title: "پایگاه داده",
        icon: Database,
        componentName: "Terminal",
      },
      {
        id: "infra-ci-cd",
        title: "CI/CD",
        icon: GitBranch,
        children: [
          {
            id: "cicd-pipelines",
            title: "خط لوله‌ها",
            icon: GitBranch,
            componentName: "Terminal",
          },
          {
            id: "cicd-deploys",
            title: "استقرارها",
            icon: Server,
            componentName: "Terminal",
          },
          {
            id: "cicd-logs",
            title: "لاگ‌ها",
            icon: FileText,
            componentName: "Terminal",
          },
        ],
      },
      {
        id: "infra-terminal",
        title: "ترمینال",
        icon: Terminal,
        componentName: "Terminal",
      },
    ],
  },

  // ── Contact (terminal) ──
  {
    id: "contact",
    title: "تماس با ما",
    icon: Phone,
    children: [
      {
        id: "contact-email",
        title: "ایمیل",
        icon: Mail,
        componentName: "Messages",
      },
      {
        id: "contact-phone",
        title: "تلفن",
        icon: Phone,
        componentName: "Messages",
      },
      {
        id: "contact-address",
        title: "آدرس",
        icon: Map,
        componentName: "Messages",
      },
    ],
  },

  // ── Accounting (branch) ──
  {
    id: "accounting",
    title: "حسابداری",
    icon: Calculator,
    children: [
      {
        id: "acc-journal",
        title: "اسناد حسابداری",
        icon: BookOpen,
        componentName: "DataGrid",
      },
      {
        // Opens as a blocking modal (role: "modal")
        id: "quick-entry",
        title: "ثبت سریع سند",
        icon: SquarePen,
        componentName: "QuickEntry",
      },
      {
        id: "acc-ledger",
        title: "دفتر کل",
        icon: BookOpen,
        componentName: "DataGrid",
      },
      {
        id: "acc-trial",
        title: "تراز آزمایشی",
        icon: Scale,
        componentName: "Analytics",
      },
      {
        id: "acc-chart",
        title: "کدینگ حساب‌ها",
        icon: Layers,
        children: [
          { id: "chart-assets", title: "دارایی‌ها", icon: Wallet, componentName: "DataGrid" },
          { id: "chart-liabilities", title: "بدهی‌ها", icon: Receipt, componentName: "DataGrid" },
          { id: "chart-equity", title: "سرمایه", icon: PiggyBank, componentName: "DataGrid" },
          { id: "chart-revenue", title: "درآمدها", icon: TrendingUp, componentName: "DataGrid" },
          { id: "chart-expense", title: "هزینه‌ها", icon: Receipt, componentName: "DataGrid" },
        ],
      },
      {
        id: "acc-statements",
        title: "صورت‌های مالی",
        icon: PieChart,
        children: [
          { id: "stmt-balance", title: "ترازنامه", icon: Scale, componentName: "Analytics" },
          { id: "stmt-income", title: "سود و زیان", icon: TrendingUp, componentName: "Analytics" },
          { id: "stmt-cashflow", title: "جریان وجوه نقد", icon: Activity, componentName: "Analytics" },
        ],
      },
    ],
  },

  // ── Treasury (branch) ──
  {
    id: "treasury",
    title: "خزانه‌داری",
    icon: Landmark,
    children: [
      { id: "trs-wallets", title: "کیسه‌های نقدی", icon: Wallet, componentName: "FileManager" },
      { id: "trs-banks", title: "حساب‌های بانکی", icon: Landmark, componentName: "DataGrid" },
      { id: "trs-petty", title: "تنخواه گردان", icon: HandCoins, componentName: "DataGrid" },
      { id: "trs-cashflow", title: "جریان نقدی", icon: Activity, componentName: "Analytics" },
      {
        id: "trs-payments",
        title: "پرداخت‌ها",
        icon: Banknote,
        children: [
          { id: "pay-out", title: "پرداخت به تأمین‌کنندگان", icon: Banknote, componentName: "DataGrid" },
          { id: "pay-in", title: "دریافت از مشتریان", icon: CircleDollarSign, componentName: "DataGrid" },
          {
            // Fixed-size confirmation modal (440×280)
            id: "confirm-action",
            title: "تأیید پرداخت",
            icon: ShieldCheck,
            componentName: "ConfirmAction",
          },
          {
            // Movable but locked-size dialog (640×480, resizing disabled)
            id: "invoice-preview",
            title: "پیش‌نمایش فاکتور",
            icon: ReceiptText,
            componentName: "InvoicePreview",
          },
        ],
      },
    ],
  },

  // ── Inventory (branch) ──
  {
    id: "inventory",
    title: "انبار و موجودی",
    icon: Warehouse,
    children: [
      { id: "inv-items", title: "کالاها و گروه‌ها", icon: Package2, componentName: "DataGrid" },
      { id: "inv-warehouses", title: "انبارها", icon: Warehouse, componentName: "FileManager" },
      { id: "inv-transfers", title: "انتقال بین انبارها", icon: Boxes, componentName: "DataGrid" },
      {
        id: "inv-count",
        title: "انبارگردانی",
        icon: ClipboardList,
        children: [
          { id: "count-sheets", title: "برگه‌های شمارش", icon: ClipboardList, componentName: "DataGrid" },
          { id: "count-diff", title: "مغایرت‌ها", icon: Scale, componentName: "Analytics" },
        ],
      },
      { id: "inv-reorder", title: "نقطه سفارش", icon: Target, componentName: "Analytics" },
    ],
  },

  // ── Human Resources (branch) ──
  {
    id: "hr",
    title: "منابع انسانی",
    icon: UsersRound,
    children: [
      { id: "hr-employees", title: "پرسنل", icon: UserRound, componentName: "DataGrid" },
      { id: "hr-attendance", title: "حضور و غیاب", icon: Activity, componentName: "Analytics" },
      { id: "hr-leave", title: "مرخصی‌ها", icon: Calendar, componentName: "Calendar" },
      { id: "hr-contracts", title: "قراردادها", icon: FileText, componentName: "FileManager" },
      {
        id: "hr-org",
        title: "چارت سازمانی",
        icon: Building2,
        children: [
          { id: "org-units", title: "واحدهای سازمانی", icon: Building2, componentName: "DataGrid" },
          { id: "org-positions", title: "عنوان‌های شغلی", icon: Briefcase, componentName: "DataGrid" },
        ],
      },
    ],
  },

  // ── Payroll (branch) ──
  {
    id: "payroll",
    title: "حقوق و دستمزد",
    icon: HandCoins,
    children: [
      { id: "pay-runs", title: "لیست‌های حقوق", icon: ClipboardList, componentName: "DataGrid" },
      { id: "pay-slips", title: "فیش حقوقی", icon: FileText, componentName: "FileManager" },
      { id: "pay-deductions", title: "کسورات و مزایا", icon: Calculator, componentName: "Settings" },
      { id: "pay-tax", title: "مالیات حقوق", icon: Receipt, componentName: "Analytics" },
    ],
  },

  // ── Projects (branch) ──
  {
    id: "projects",
    title: "پروژه‌ها",
    icon: FolderKanban,
    children: [
      { id: "prj-list", title: "فهرست پروژه‌ها", icon: FolderKanban, componentName: "DataGrid" },
      { id: "prj-tasks", title: "وظایف", icon: ClipboardList, componentName: "DataGrid" },
      { id: "prj-timesheets", title: "تایم‌شیت‌ها", icon: Calendar, componentName: "Calendar" },
      { id: "prj-milestones", title: "نقاط عطف", icon: Target, componentName: "Analytics" },
      { id: "prj-budget", title: "بودجه پروژه", icon: CircleDollarSign, componentName: "Analytics" },
    ],
  },

  // ── Sales (branch) ──
  {
    id: "sales",
    title: "فروش و بازاریابی",
    icon: Store,
    children: [
      { id: "sales-customers", title: "مشتریان", icon: Users, componentName: "Users" },
      { id: "sales-quotes", title: "پیش‌فاکتورها", icon: FileText, componentName: "FileManager" },
      { id: "sales-invoices", title: "فاکتورها", icon: Receipt, componentName: "DataGrid" },
      { id: "sales-returns", title: "مرجوعی‌ها", icon: Archive, componentName: "DataGrid" },
      { id: "sales-targets", title: "اهداف فروش", icon: Target, componentName: "Analytics" },
    ],
  },

  // ── Procurement (branch) ──
  {
    id: "procurement",
    title: "خرید و تأمین",
    icon: Truck,
    children: [
      { id: "prc-suppliers", title: "تأمین‌کنندگان", icon: Building2, componentName: "Users" },
      { id: "prc-orders", title: "سفارش‌های خرید", icon: Truck, componentName: "DataGrid" },
      { id: "prc-receipts", title: "رسید کالا", icon: Package2, componentName: "DataGrid" },
      { id: "prc-rfq", title: "استعلام بها", icon: FileText, componentName: "FileManager" },
    ],
  },

  // ── Fixed Assets (branch) ──
  {
    id: "assets",
    title: "دارایی‌های ثابت",
    icon: Building2,
    children: [
      { id: "ast-register", title: "ثبت دارایی‌ها", icon: Building2, componentName: "DataGrid" },
      { id: "ast-depreciation", title: "استهلاک", icon: Calculator, componentName: "Analytics" },
      { id: "ast-maintenance", title: "نگهداری و تعمیر", icon: Settings, componentName: "FileManager" },
      { id: "ast-disposal", title: "واگذاری", icon: Archive, componentName: "DataGrid" },
    ],
  },

  // ── Reports (branch) ──
  {
    id: "reports",
    title: "گزارش‌ها و تحلیل",
    icon: BarChart3,
    children: [
      { id: "rep-financial", title: "گزارش‌های مالی", icon: PieChart, componentName: "Analytics" },
      {
        // Resizable dialog with min/max limits (640×420 – 900×640)
        id: "report-preview",
        title: "پیش‌نمایش گزارش",
        icon: FileSearch,
        componentName: "ReportPreview",
      },
      { id: "rep-sales", title: "گزارش فروش", icon: TrendingUp, componentName: "Analytics" },
      { id: "rep-inventory", title: "گزارش انبار", icon: Warehouse, componentName: "Analytics" },
      { id: "rep-hr", title: "گزارش منابع انسانی", icon: UsersRound, componentName: "Analytics" },
      {
        id: "rep-custom",
        title: "گزارش‌ساز",
        icon: Layers,
        children: [
          { id: "rep-builder", title: "ساخت گزارش", icon: Target, componentName: "DataGrid" },
          { id: "rep-saved", title: "گزارش‌های ذخیره‌شده", icon: Archive, componentName: "FileManager" },
        ],
      },
    ],
  },

  // ── CRM (branch) ──
  {
    id: "crm",
    title: "ارتباط با مشتری",
    icon: UsersRound,
    children: [
      { id: "crm-leads", title: "سرنخ‌ها", icon: Target, componentName: "DataGrid" },
      { id: "crm-opportunities", title: "فرصت‌های فروش", icon: TrendingUp, componentName: "Analytics" },
      { id: "crm-activities", title: "فعالیت‌ها", icon: Calendar, componentName: "Calendar" },
      { id: "crm-campaigns", title: "کمپین‌ها", icon: MessageSquare, componentName: "Messages" },
    ],
  },

  // ── Support (branch) ──
  {
    id: "support",
    title: "پشتیبانی",
    icon: CircleDollarSign,
    children: [
      { id: "sup-tickets", title: "تیکت‌ها", icon: MessageSquare, componentName: "Messages" },
      { id: "sup-kb", title: "پایگاه دانش", icon: BookOpen, componentName: "FileManager" },
      { id: "sup-sla", title: "توافقنامه سطح خدمات", icon: ClipboardList, componentName: "DataGrid" },
    ],
  },
];

/**
 * Flatten the menu tree to a list of terminal nodes (items with componentName).
 * Used for search filtering.
 */
export function flattenTerminalItems(items: MenuItem[]): MenuItem[] {
  const result: MenuItem[] = [];
  for (const item of items) {
    if (item.componentName) {
      result.push(item);
    }
    if (item.children) {
      result.push(...flattenTerminalItems(item.children));
    }
  }
  return result;
}
