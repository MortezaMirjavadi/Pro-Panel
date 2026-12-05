import { Printer, FileSearch, X } from "lucide-react";
import { useWindowStore } from "../store";

const rows = [
  { label: "درآمد عملیاتی", value: "—" },
  { label: "هزینه‌های جاری", value: "—" },
  { label: "سود ناخالص", value: "—" },
  { label: "مانده پایان دوره", value: "—" },
];

/**
 * Demo window registered as a dialog (`role: "dialog"`) with
 * resize enabled inside a min/max range (640×420 – 900×640).
 * Dialogs have no minimize/maximize controls and never snap.
 */
export default function ReportPreview() {
  const activeWindowId = useWindowStore((s) => s.activeWindowId);
  const closeWindow = useWindowStore((s) => s.closeWindow);

  const close = () => {
    if (activeWindowId) closeWindow(activeWindowId);
  };

  return (
    <div className="flex h-full flex-col bg-desktop-bg text-desktop-text" dir="rtl">
      <div className="flex items-center justify-between h-10 px-3 border-b border-desktop-border">
        <span className="text-xs text-desktop-text-muted">پیش‌نمایش گزارش</span>
        <button
          type="button"
          aria-label="چاپ گزارش"
          title="چاپ گزارش"
          className="grid place-items-center w-7 h-7 rounded-md text-desktop-text-muted hover:bg-desktop-surface hover:text-desktop-text transition-colors"
        >
          <Printer className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-auto p-4">
        <div className="mx-auto max-w-md rounded-lg border border-desktop-border bg-desktop-surface p-5">
          <div className="flex items-center gap-2 mb-4">
            <span className="grid place-items-center w-8 h-8 rounded-lg bg-desktop-window-header border border-desktop-border">
              <FileSearch className="w-4 h-4 text-desktop-accent" />
            </span>
            <div>
              <h3 className="text-sm font-bold leading-5">گزارش عملکرد دوره</h3>
              <p className="text-2xs text-desktop-text-muted">نمونهٔ پیش‌نمایش</p>
            </div>
          </div>

          <dl className="divide-y divide-desktop-border rounded-md border border-desktop-border">
            {rows.map((row) => (
              <div key={row.label} className="flex items-center justify-between px-3 h-9 text-xs">
                <dt className="text-desktop-text-muted">{row.label}</dt>
                <dd className="font-mono text-desktop-text">{row.value}</dd>
              </div>
            ))}
          </dl>

          <p className="mt-4 text-2xs leading-5 text-desktop-text-muted">
            این پنجره «دیالوگ» است: قابل جابه‌جایی و تغییر اندازه بین ۶۴۰×۴۲۰ و
            ۹۰۰×۶۴۰، اما بدون دکمه‌های حداقل/بزرگ‌نمایی.
          </p>
        </div>
      </div>

      <footer className="flex items-center justify-end gap-2 border-t border-desktop-border p-3">
        <button
          type="button"
          onClick={close}
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-desktop-surface border border-desktop-border text-sm hover:bg-desktop-surface-hover transition-colors"
        >
          <X className="w-4 h-4" />
          بستن
        </button>
      </footer>
    </div>
  );
}
