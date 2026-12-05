import { useState } from "react";
import {
  Settings as SettingsIcon,
  Moon,
  Sun,
  Globe,
  Bell,
  Shield,
  Palette,
  Move,
  Save,
  Trash2,
  Layers,
  Check,
} from "lucide-react";
import { useWindowStore } from "../store";
import { getThemeById, getOppositeModeTheme } from "../lib/themes";
import { toast } from "sonner";

const sections = [
  { id: "general", label: "عمومی", icon: SettingsIcon },
  { id: "appearance", label: "ظاهر", icon: Palette },
  { id: "workspace", label: "فضای کاری", icon: Layers },
  { id: "notifications", label: "اعلان‌ها", icon: Bell },
  { id: "security", label: "امنیت", icon: Shield },
  { id: "language", label: "زبان", icon: Globe },
];

export default function Settings() {
  const [activeSection, setActiveSection] = useState("general");
  const [notifications, setNotifications] = useState(true);
  const [rtl, setRtl] = useState(true);
  const [profileName, setProfileName] = useState("");

  const dragOpacity = useWindowStore((s) => s.dragOpacity);
  const setDragOpacity = useWindowStore((s) => s.setDragOpacity);
  const theme = useWindowStore((s) => s.theme);
  const setTheme = useWindowStore((s) => s.setTheme);
  const profiles = useWindowStore((s) => s.profiles);
  const activeProfileId = useWindowStore((s) => s.activeProfileId);
  const saveProfile = useWindowStore((s) => s.saveProfile);
  const loadProfile = useWindowStore((s) => s.loadProfile);
  const deleteProfile = useWindowStore((s) => s.deleteProfile);

  const isDark = getThemeById(theme).mode === "dark";
  const savedProfiles = Object.values(profiles).sort((a, b) => b.createdAt - a.createdAt);

  const handleSaveProfile = () => {
    if (!profileName.trim()) {
      toast.error("نام فضای کاری را وارد کنید");
      return;
    }
    saveProfile(profileName);
    toast.success(`فضای کاری "${profileName.trim()}" ذخیره شد`);
    setProfileName("");
  };

  return (
    <div className="flex h-full" dir="rtl">
      {/* Settings sidebar */}
      <div className="w-48 border-l border-desktop-border bg-desktop-surface/50 p-3 space-y-1">
        {sections.map((section) => (
          <button
            key={section.id}
            onClick={() => setActiveSection(section.id)}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors text-right ${
              activeSection === section.id
                ? "bg-desktop-accent text-white"
                : "hover:bg-desktop-border/50 text-desktop-text-muted"
            }`}
          >
            <section.icon className="w-4 h-4" />
            {section.label}
          </button>
        ))}
      </div>

      {/* Settings content */}
      <div className="flex-1 p-6 overflow-auto">
        <h2 className="text-xl font-bold mb-6">تنظیمات</h2>

        <div className="space-y-6 max-w-lg">
          {/* Drag Opacity Slider */}
          <div className="bg-desktop-surface border border-desktop-border rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Move className="w-5 h-5 text-desktop-accent" />
                <div>
                  <p className="font-medium">شفافیت هنگام جابجایی (Drag)</p>
                  <p className="text-sm text-desktop-text-muted">
                    شفاف شدن پنجره هنگام کشیدن و حرکت برای دیدن پشت آن
                  </p>
                </div>
              </div>
              <span className="text-sm font-semibold text-desktop-accent min-w-[3rem] text-left">
                {Math.round(dragOpacity * 100)}%
              </span>
            </div>
            <div className="flex items-center gap-3 pt-1">
              <span className="text-xs text-desktop-text-muted">۲۰٪</span>
              <input
                type="range"
                min="0.2"
                max="1"
                step="0.05"
                value={dragOpacity}
                onChange={(e) => setDragOpacity(parseFloat(e.target.value))}
                className="flex-1 accent-desktop-accent cursor-pointer h-2 bg-desktop-border rounded-lg appearance-none"
              />
              <span className="text-xs text-desktop-text-muted">۱۰۰٪</span>
            </div>
          </div>

          {/* Dark mode toggle (wired to the theme system) */}
          <div className="flex items-center justify-between bg-desktop-surface border border-desktop-border rounded-xl p-4">
            <div className="flex items-center gap-3">
              {isDark ? (
                <Moon className="w-5 h-5 text-desktop-accent" />
              ) : (
                <Sun className="w-5 h-5 text-yellow-500" />
              )}
              <div>
                <p className="font-medium">حالت تاریک</p>
                <p className="text-sm text-desktop-text-muted">
                  تغییر بین تم تاریک و روشن
                </p>
              </div>
            </div>
            <button
              onClick={() => setTheme(getOppositeModeTheme(theme))}
              className={`w-12 h-6 rounded-full transition-colors relative ${
                isDark ? "bg-desktop-accent" : "bg-desktop-border"
              }`}
              aria-label={isDark ? "فعال‌سازی تم روشن" : "فعال‌سازی تم تاریک"}
              aria-pressed={isDark}
            >
              <span
                className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                  isDark ? "right-0.5" : "right-6"
                }`}
              />
            </button>
          </div>

          {/* Workspace profiles */}
          <div className="bg-desktop-surface border border-desktop-border rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-3">
              <Layers className="w-5 h-5 text-desktop-accent" />
              <div>
                <p className="font-medium">فضاهای کاری ذخیره‌شده</p>
                <p className="text-sm text-desktop-text-muted">
                  چیدمان فعلی پنجره‌ها را ذخیره و بعداً بازیابی کنید
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSaveProfile();
                }}
                placeholder="نام فضای کاری (مثلاً حسابداری)"
                className="flex-1 h-9 bg-desktop-bg border border-desktop-border rounded-lg px-3 text-sm outline-none focus:border-desktop-accent transition-colors text-desktop-text placeholder:text-desktop-text-muted"
              />
              <button
                onClick={handleSaveProfile}
                className="flex items-center gap-1.5 h-9 px-3 rounded-lg bg-desktop-accent hover:bg-desktop-accent-hover text-white text-sm transition-colors"
              >
                <Save className="w-4 h-4" />
                ذخیره
              </button>
            </div>

            {savedProfiles.length === 0 ? (
              <p className="text-xs text-desktop-text-muted text-center py-3">
                هنوز فضای کاری ذخیره نشده است.
              </p>
            ) : (
              <div className="space-y-1.5">
                {savedProfiles.map((profile) => {
                  const isActive = activeProfileId === profile.id;
                  return (
                    <div
                      key={profile.id}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors ${
                        isActive
                          ? "border-desktop-accent/50 bg-desktop-accent/10"
                          : "border-desktop-border bg-desktop-bg/40"
                      }`}
                    >
                      <Layers className="w-4 h-4 text-desktop-text-muted shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-desktop-text truncate">{profile.name}</p>
                        <p className="text-2xs text-desktop-text-muted">
                          {Object.keys(profile.windows).length} پنجره
                          {isActive && (
                            <span className="inline-flex items-center gap-1 mr-2 text-desktop-success">
                              <Check className="w-3 h-3" /> فعال
                            </span>
                          )}
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          loadProfile(profile.id);
                          toast.success(`فضای کاری "${profile.name}" بازیابی شد`);
                        }}
                        className="h-7 px-2.5 rounded-md text-xs bg-desktop-surface border border-desktop-border text-desktop-text hover:border-desktop-accent/50 transition-colors"
                      >
                        بازیابی
                      </button>
                      <button
                        onClick={() => {
                          deleteProfile(profile.id);
                          toast.info(`فضای کاری "${profile.name}" حذف شد`);
                        }}
                        className="p-1.5 rounded-md text-desktop-text-muted hover:bg-desktop-error/15 hover:text-desktop-error transition-colors"
                        aria-label={`حذف ${profile.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Notifications toggle */}
          <div className="flex items-center justify-between bg-desktop-surface border border-desktop-border rounded-xl p-4">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-desktop-accent" />
              <div>
                <p className="font-medium">اعلان‌ها</p>
                <p className="text-sm text-desktop-text-muted">دریافت اعلان‌های سیستم</p>
              </div>
            </div>
            <button
              onClick={() => setNotifications(!notifications)}
              className={`w-12 h-6 rounded-full transition-colors relative ${
                notifications ? "bg-desktop-accent" : "bg-desktop-border"
              }`}
              aria-pressed={notifications}
              aria-label="فعال‌سازی اعلان‌ها"
            >
              <span
                className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                  notifications ? "right-0.5" : "right-6"
                }`}
              />
            </button>
          </div>

          {/* RTL toggle (display-only for the current fixed RTL shell) */}
          <div className="flex items-center justify-between bg-desktop-surface border border-desktop-border rounded-xl p-4">
            <div className="flex items-center gap-3">
              <Globe className="w-5 h-5 text-desktop-accent" />
              <div>
                <p className="font-medium">راست به چپ (RTL)</p>
                <p className="text-sm text-desktop-text-muted">جهت نمایش رابط کاربری</p>
              </div>
            </div>
            <button
              onClick={() => setRtl(!rtl)}
              className={`w-12 h-6 rounded-full transition-colors relative ${
                rtl ? "bg-desktop-accent" : "bg-desktop-border"
              }`}
              aria-pressed={rtl}
              aria-label="فعال‌سازی چیدمان راست‌به‌چپ"
            >
              <span
                className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                  rtl ? "right-0.5" : "right-6"
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
