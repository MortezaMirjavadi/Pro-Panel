import { useState } from "react";
import { Save, X } from "lucide-react";
import { useWindowStore } from "../store";

/**
 * Demo window registered with `role: "modal"`.
 * Shows a compact quick-entry form presented as a blocking modal with a
 * size range (min 480×560, max 760×860, default 560×680).
 */
export default function QuickEntry() {
  const activeWindowId = useWindowStore((s) => s.activeWindowId);
  const closeWindow = useWindowStore((s) => s.closeWindow);

  const [kind, setKind] = useState<"expense" | "income">("expense");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");

  const close = () => {
    if (activeWindowId) closeWindow(activeWindowId);
  };

  return (
    <div className="flex h-full flex-col bg-desktop-bg text-desktop-text" dir="rtl">
      <div className="flex-1 overflow-auto p-4 space-y-3.5">
        <div className="grid grid-cols-2 gap-2">
          {(["expense", "income"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              className={`h-9 rounded-lg border text-sm transition-colors ${
                kind === k
                  ? "bg-desktop-accent text-white border-desktop-accent"
                  : "bg-desktop-surface border-desktop-border text-desktop-text-muted hover:text-desktop-text"
              }`}
            >
              {k === "expense" ? "هزینه" : "درآمد"}
            </button>
          ))}
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs text-desktop-text-muted">مبلغ</span>
          <input
            inputMode="numeric"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="۰"
            className="w-full h-10 rounded-lg bg-desktop-surface border border-desktop-border px-3 text-sm outline-none focus:border-desktop-accent"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs text-desktop-text-muted">تاریخ</span>
          <input
            dir="ltr"
            defaultValue="1405/09/14"
            className="w-full h-10 rounded-lg bg-desktop-surface border border-desktop-border px-3 text-sm outline-none focus:border-desktop-accent"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs text-desktop-text-muted">توضیحات</span>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="شرح کوتاه..."
            className="w-full rounded-lg bg-desktop-surface border border-desktop-border px-3 py-2 text-sm outline-none focus:border-desktop-accent resize-none"
          />
        </label>

        <p className="rounded-lg border border-desktop-border bg-desktop-surface p-3 text-2xs leading-5 text-desktop-text-muted">
          این پنجره نقش «مودال» دارد: بدون حداقل/بزرگ‌نمایی، غیرقابل تغییر اندازه و
          با پس‌زمینه تیره. اندازهٔ پیش‌فرض ۵۶۰×۶۸۰ و محدودهٔ مجاز ۴۸۰×۵۶۰ تا
          ۷۶۰×۸۶۰ است.
        </p>
      </div>

      <footer className="flex items-center gap-2 border-t border-desktop-border p-3">
        <button
          type="button"
          onClick={close}
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-desktop-accent text-white text-sm hover:bg-desktop-accent-hover transition-colors"
        >
          <Save className="w-4 h-4" />
          ثبت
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
