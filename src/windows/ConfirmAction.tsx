import { TriangleAlert, Check, X } from "lucide-react";
import { useWindowStore } from "../store";

/**
 * Demo window registered as a fixed-size modal (440×280).
 * Both `minSize` and `maxSize` are set to the same value so the window can
 * never be resized, and it has no minimize/maximize controls.
 */
export default function ConfirmAction() {
  const activeWindowId = useWindowStore((s) => s.activeWindowId);
  const closeWindow = useWindowStore((s) => s.closeWindow);

  const close = () => {
    if (activeWindowId) closeWindow(activeWindowId);
  };

  return (
    <div className="flex h-full flex-col bg-desktop-bg text-desktop-text" dir="rtl">
      <div className="flex-1 flex flex-col items-center justify-center gap-3 p-5 text-center">
        <span className="grid place-items-center w-12 h-12 rounded-full bg-desktop-surface border border-desktop-border">
          <TriangleAlert className="w-6 h-6 text-desktop-warning" />
        </span>
        <h3 className="text-sm font-bold">تأیید پرداخت</h3>
        <p className="text-xs leading-6 text-desktop-text-muted">
          این عملیات قابل بازگشت نیست. برای ادامه، تأیید کنید.
        </p>
        <p className="text-2xs text-desktop-text-subtle">
          این مودال اندازهٔ ثابت ۴۴۰×۲۸۰ دارد.
        </p>
      </div>

      <footer className="flex items-center justify-center gap-2 border-t border-desktop-border p-3">
        <button
          type="button"
          onClick={close}
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-desktop-accent text-white text-sm hover:bg-desktop-accent-hover transition-colors"
        >
          <Check className="w-4 h-4" />
          تأیید
        </button>
        <button
          type="button"
          onClick={close}
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-desktop-surface border border-desktop-border text-sm hover:bg-desktop-surface-hover transition-colors"
        >
          <X className="w-4 h-4" />
          انصراف
        </button>
      </footer>
    </div>
  );
}
