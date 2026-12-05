import { X, SlidersHorizontal, ChevronDown } from "lucide-react";
import { useWindowStore } from "../store";

const rows = [
  { label: "نام", value: "—" },
  { label: "نوع", value: "—" },
  { label: "وضعیت", value: "فعال" },
  { label: "ایجاد شده", value: "—" },
  { label: "آخرین ویرایش", value: "—" },
];

/**
 * Demo window: a tall, narrow "properties inspector" dialog.
 *
 * It is movable and resizable within tight limits
 * (min 320×420 → max 460×760) and has no minimize/maximize controls.
 */
export default function PropertiesPanel() {
  const activeWindowId = useWindowStore((s) => s.activeWindowId);
  const closeWindow = useWindowStore((s) => s.closeWindow);

  const close = () => {
    if (activeWindowId) closeWindow(activeWindowId);
  };

  return (
    <div className="flex h-full flex-col bg-desktop-bg text-desktop-text" dir="rtl">
      <div className="flex items-center gap-2 border-b border-desktop-border px-4 py-3">
        <SlidersHorizontal className="h-4 w-4 text-desktop-accent" />
        <span className="text-xs font-semibold">خصوصیات آیتم</span>
      </div>

      <div className="custom-scrollbar flex-1 overflow-y-auto p-4">
        <div className="rounded-lg border border-desktop-border bg-desktop-surface">
          {rows.map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between gap-3 border-b border-desktop-border/60 px-3 py-2 last:border-b-0"
            >
              <span className="text-2xs text-desktop-text-muted">{row.label}</span>
              <span className="truncate text-xs text-desktop-text">{row.value}</span>
            </div>
          ))}
        </div>

        <label className="mt-4 block text-2xs font-medium text-desktop-text-muted">
          دسته‌بندی
          <button
            type="button"
            className="mt-1 flex h-9 w-full items-center justify-between rounded-lg border border-desktop-border bg-desktop-bg px-3 text-xs text-desktop-text"
          >
            انتخاب کنید
            <ChevronDown className="h-3.5 w-3.5 text-desktop-text-muted" />
          </button>
        </label>

        <label className="mt-3 block text-2xs font-medium text-desktop-text-muted">
          یادداشت
          <textarea
            rows={4}
            className="mt-1 w-full resize-none rounded-lg border border-desktop-border bg-desktop-bg px-3 py-2 text-xs text-desktop-text outline-none focus:border-desktop-accent"
            placeholder="توضیح کوتاه…"
          />
        </label>

        <p className="mt-4 text-2xs leading-5 text-desktop-text-muted">
          این پنل قابل جابه‌جایی و تغییر اندازه بین ۳۲۰×۴۲۰ و ۴۶۰×۷۶۰ است.
        </p>
      </div>

      <footer className="flex items-center justify-end gap-2 border-t border-desktop-border p-3">
        <button
          type="button"
          onClick={close}
          className="h-9 rounded-lg border border-desktop-border bg-desktop-surface px-3 text-sm transition-colors hover:bg-desktop-surface-hover"
        >
          بستن
        </button>
        <button
          type="button"
          onClick={close}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-desktop-accent px-3 text-sm text-white transition-colors hover:bg-desktop-accent-hover"
        >
          <X className="h-4 w-4" />
          ذخیره
        </button>
      </footer>
    </div>
  );
}
