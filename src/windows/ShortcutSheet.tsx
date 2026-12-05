import { X } from "lucide-react";
import { useWindowStore } from "../store";

const shortcuts = [
  { keys: "Ctrl + K", label: "باز و بسته کردن پالت فرمان" },
  { keys: "Alt + W", label: "بستن پنجرهٔ فعال" },
  { keys: "Alt + M", label: "حداقل کردن پنجرهٔ فعال" },
  { keys: "Alt + D", label: "نمایش دسکتاپ" },
  { keys: "Alt + Shift + 1", label: "چیدمان دو ستونه" },
  { keys: "Alt + Shift + 2", label: "چیدمان شبکه‌ای" },
  { keys: "Alt + Shift + 3", label: "حالت تمرکز" },
];

/**
 * Demo window registered as a fixed-size dialog (480×420).
 * Useful reference for the shell's global keyboard shortcuts.
 */
export default function ShortcutSheet() {
  const activeWindowId = useWindowStore((s) => s.activeWindowId);
  const closeWindow = useWindowStore((s) => s.closeWindow);

  const close = () => {
    if (activeWindowId) closeWindow(activeWindowId);
  };

  return (
    <div className="flex h-full flex-col bg-desktop-bg text-desktop-text" dir="rtl">
      <div className="flex-1 overflow-auto p-4">
        <ul className="divide-y divide-desktop-border rounded-lg border border-desktop-border bg-desktop-surface">
          {shortcuts.map((s) => (
            <li key={s.keys} className="flex items-center justify-between gap-3 px-3 h-10">
              <span className="text-xs text-desktop-text-muted">{s.label}</span>
              <kbd
                dir="ltr"
                className="shrink-0 rounded-md border border-desktop-border bg-desktop-window-header px-2 py-1 text-2xs font-mono text-desktop-text"
              >
                {s.keys}
              </kbd>
            </li>
          ))}
        </ul>

        <p className="mt-3 text-2xs leading-5 text-desktop-text-muted">
          این پنجره اندازهٔ ثابت ۴۸۰×۴۲۰ دارد و قابل تغییر اندازه نیست.
        </p>
      </div>

      <footer className="flex items-center justify-end border-t border-desktop-border p-3">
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
