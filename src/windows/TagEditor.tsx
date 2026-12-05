import { useState } from "react";
import { X, Tags, Plus } from "lucide-react";
import { useWindowStore } from "../store";

const initialTags = ["مالی", "عملیات", "مهم", "بایگانی"];

/**
 * Demo window: a wide, short "tag editor" dialog.
 *
 * It is movable and resizable within tight limits
 * (min 420×300 → max 640×460) and has no minimize/maximize controls.
 */
export default function TagEditor() {
  const activeWindowId = useWindowStore((s) => s.activeWindowId);
  const closeWindow = useWindowStore((s) => s.closeWindow);
  const [tags, setTags] = useState<string[]>(initialTags);
  const [draft, setDraft] = useState("");

  const close = () => {
    if (activeWindowId) closeWindow(activeWindowId);
  };

  const addTag = () => {
    const value = draft.trim();
    if (!value || tags.includes(value)) {
      setDraft("");
      return;
    }
    setTags((prev) => [...prev, value]);
    setDraft("");
  };

  return (
    <div className="flex h-full flex-col bg-desktop-bg text-desktop-text" dir="rtl">
      <div className="flex items-center gap-2 border-b border-desktop-border px-4 py-3">
        <Tags className="h-4 w-4 text-desktop-accent" />
        <span className="text-xs font-semibold">برچسب‌های آیتم</span>
      </div>

      <div className="custom-scrollbar flex-1 overflow-y-auto p-4">
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 rounded-full border border-desktop-accent/30 bg-desktop-accent/10 px-2.5 py-1 text-2xs text-desktop-text"
            >
              {tag}
              <button
                type="button"
                onClick={() => setTags((prev) => prev.filter((t) => t !== tag))}
                className="rounded-full p-0.5 text-desktop-text-muted transition-colors hover:text-desktop-error"
                aria-label={`حذف برچسب ${tag}`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
          {tags.length === 0 && (
            <span className="text-xs text-desktop-text-muted">برچسبی وجود ندارد</span>
          )}
        </div>

        <div className="mt-4 flex items-center gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addTag();
              }
            }}
            placeholder="افزودن برچسب…"
            className="h-9 min-w-0 flex-1 rounded-lg border border-desktop-border bg-desktop-bg px-3 text-xs text-desktop-text outline-none placeholder:text-desktop-text-muted focus:border-desktop-accent"
          />
          <button
            type="button"
            onClick={addTag}
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-desktop-border bg-desktop-surface px-3 text-xs transition-colors hover:bg-desktop-surface-hover"
          >
            <Plus className="h-3.5 w-3.5" />
            افزودن
          </button>
        </div>

        <p className="mt-4 text-2xs leading-5 text-desktop-text-muted">
          این پنجره قابل جابه‌جایی و تغییر اندازه بین ۴۲۰×۳۰۰ و ۶۴۰×۴۶۰ است.
        </p>
      </div>

      <footer className="flex items-center justify-end gap-2 border-t border-desktop-border p-3">
        <button
          type="button"
          onClick={close}
          className="h-9 rounded-lg border border-desktop-border bg-desktop-surface px-3 text-sm transition-colors hover:bg-desktop-surface-hover"
        >
          انصراف
        </button>
        <button
          type="button"
          onClick={close}
          className="h-9 rounded-lg bg-desktop-accent px-3 text-sm text-white transition-colors hover:bg-desktop-accent-hover"
        >
          ذخیره
        </button>
      </footer>
    </div>
  );
}
