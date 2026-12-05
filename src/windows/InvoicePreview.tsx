import { X, ReceiptText, Printer } from "lucide-react";
import { useWindowStore } from "../store";

const lines = [
  { label: "شرح", qty: "تعداد", amount: "مبلغ" },
  { label: "—", qty: "—", amount: "—" },
  { label: "—", qty: "—", amount: "—" },
  { label: "—", qty: "—", amount: "—" },
];

/**
 * Demo window: a document preview that can be MOVED but not resized.
 *
 * `resizable: false` with min === max gives a locked 640×480 frame while the
 * window remains draggable around the workspace.
 */
export default function InvoicePreview() {
  const activeWindowId = useWindowStore((s) => s.activeWindowId);
  const closeWindow = useWindowStore((s) => s.closeWindow);

  const close = () => {
    if (activeWindowId) closeWindow(activeWindowId);
  };

  return (
    <div className="flex h-full flex-col bg-desktop-bg text-desktop-text" dir="rtl">
      <div className="flex items-center justify-between gap-2 border-b border-desktop-border px-4 py-3">
        <div className="flex items-center gap-2">
          <ReceiptText className="h-4 w-4 text-desktop-accent" />
          <span className="text-xs font-semibold">پیش‌نمایش فاکتور</span>
        </div>
        <button
          type="button"
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-desktop-border bg-desktop-surface px-2.5 text-2xs transition-colors hover:bg-desktop-surface-hover"
        >
          <Printer className="h-3.5 w-3.5" />
          چاپ
        </button>
      </div>

      <div className="custom-scrollbar flex-1 overflow-y-auto p-4">
        <div className="rounded-xl border border-desktop-border bg-desktop-surface p-4 shadow-sm">
          <div className="flex items-start justify-between border-b border-dashed border-desktop-border pb-3">
            <div>
              <p className="text-sm font-bold text-desktop-text">فاکتور فروش</p>
              <p className="mt-0.5 text-2xs text-desktop-text-muted">شماره: —</p>
            </div>
            <div className="text-left text-2xs text-desktop-text-muted">
              <p>تاریخ: —</p>
              <p className="mt-0.5">وضعیت: پیش‌نویس</p>
            </div>
          </div>

          <table className="mt-3 w-full text-2xs">
            <thead>
              <tr className="text-desktop-text-muted">
                {lines[0] &&
                  Object.values(lines[0]).map((h) => (
                    <th key={h} className="px-1 py-1.5 text-right font-medium">
                      {h}
                    </th>
                  ))}
              </tr>
            </thead>
            <tbody>
              {lines.slice(1).map((row, i) => (
                <tr key={i} className="border-t border-desktop-border/60">
                  <td className="px-1 py-2 text-desktop-text-muted">{row.label}</td>
                  <td className="px-1 py-2 text-desktop-text-muted">{row.qty}</td>
                  <td className="px-1 py-2 text-desktop-text-muted">{row.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-3 flex items-center justify-between border-t border-desktop-border pt-3">
            <span className="text-2xs text-desktop-text-muted">مبلغ کل</span>
            <span className="text-sm font-bold text-desktop-text">—</span>
          </div>
        </div>

        <p className="mt-4 text-2xs leading-5 text-desktop-text-muted">
          این پنجره قابل جابه‌جایی است اما اندازهٔ آن ثابت (۶۴۰×۴۸۰) و غیرقابل تغییر است.
        </p>
      </div>

      <footer className="flex items-center justify-end border-t border-desktop-border p-3">
        <button
          type="button"
          onClick={close}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-desktop-border bg-desktop-surface px-3 text-sm transition-colors hover:bg-desktop-surface-hover"
        >
          <X className="h-4 w-4" />
          بستن
        </button>
      </footer>
    </div>
  );
}
