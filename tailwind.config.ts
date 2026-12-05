/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        desktop: {
          bg: "var(--color-bg)",
          surface: "var(--color-surface)",
          "surface-2": "var(--color-surface-2)",
          "surface-hover": "var(--color-surface-hover)",
          window: "var(--color-window)",
          "window-header": "var(--color-window-header)",
          border: "var(--color-border)",
          "border-strong": "var(--color-border-strong)",
          accent: "var(--color-accent)",
          "accent-hover": "var(--color-accent-hover)",
          taskbar: "var(--color-taskbar)",
          sidebar: "var(--color-sidebar)",
          text: "var(--color-text)",
          "text-muted": "var(--color-text-muted)",
          "text-subtle": "var(--color-text-subtle)",
          danger: "var(--color-error)",
          error: "var(--color-error)",
          success: "var(--color-success)",
          warning: "var(--color-warning)",
          focus: "var(--color-focus)",
          overlay: "var(--color-overlay)",
        },
      },
      boxShadow: {
        window: "0 12px 34px -12px rgba(0, 0, 0, 0.45), 0 3px 10px -4px rgba(0, 0, 0, 0.35)",
        "window-active":
          "0 22px 60px -18px rgba(0, 0, 0, 0.6), 0 6px 18px -8px rgba(0, 0, 0, 0.45), 0 0 0 1px color-mix(in srgb, var(--color-accent) 45%, transparent)",
        panel: "0 16px 44px -16px rgba(0, 0, 0, 0.5)",
        taskbar: "0 -12px 30px -18px rgba(0, 0, 0, 0.5)",
      },
      borderRadius: {
        window: "12px",
      },
      fontSize: {
        "2xs": ["10.5px", "14px"],
      },
      transitionTimingFunction: {
        desktop: "cubic-bezier(0.2, 0.8, 0.2, 1)",
      },
      zIndex: {
        window: "10",
        "window-active": "100",
        taskbar: "1000",
        sidebar: "1000",
        palette: "2000",
      },
    },
  },
  plugins: [],
};
