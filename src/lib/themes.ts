/**
 * Theme definitions — each theme maps to a set of CSS custom properties.
 * Colors are applied via a `data-theme` attribute on the root element.
 */
export type ThemeMode = "dark" | "light";

export interface ThemeDefinition {
  id: string;
  name: string;
  nameEn: string;
  /** Dark or light — drives native controls, AG Grid and theme toggling */
  mode: ThemeMode;
  /** Preview color shown in the picker */
  preview: string;
  /** CSS variable values */
  colors: Record<string, string>;
}

export const themes: ThemeDefinition[] = [
  {
    id: "midnight",
    name: "نیمه‌شب بنفش",
    nameEn: "Midnight Purple",
    mode: "dark",
    preview: "#7965e8",
    colors: {
      "--color-bg": "#171827",
      "--color-surface": "#202137",
      "--color-border": "#393a55",
      "--color-accent": "#7965e8",
      "--color-accent-hover": "#8b79f0",
      "--color-taskbar": "#1b1c2e",
      "--color-sidebar": "#202137",
      "--color-text": "#f1f0fa",
      "--color-text-muted": "#9899b2",
      "--color-scrollbar-thumb": "#393a55",
      "--color-scrollbar-thumb-hover": "#7965e8",
      "--color-cmdk-bg": "#222338",
      "--color-cmdk-border": "#393a55",
      "--color-cmdk-selected": "#7965e8",
      "--color-cmdk-hover": "#2b2c45",
      "--color-dot-grid": "#7965e8",
      "--color-toast-bg": "#27283f",
      "--color-toast-text": "#f1f0fa",
      "--color-toast-border": "#393a55",
    },
  },
  {
    id: "ocean",
    name: "اقیانوس آبی",
    nameEn: "Ocean Blue",
    mode: "dark",
    preview: "#0984e3",
    colors: {
      "--color-bg": "#0c1929",
      "--color-surface": "#132f4c",
      "--color-border": "#1e4976",
      "--color-accent": "#0984e3",
      "--color-accent-hover": "#3498db",
      "--color-taskbar": "#0a1f33",
      "--color-sidebar": "#0f2844",
      "--color-text": "#e3f2fd",
      "--color-text-muted": "#7eb8da",
      "--color-scrollbar-thumb": "#1e4976",
      "--color-scrollbar-thumb-hover": "#0984e3",
      "--color-cmdk-bg": "#132f4c",
      "--color-cmdk-border": "#1e4976",
      "--color-cmdk-selected": "#0984e3",
      "--color-cmdk-hover": "#1e4976",
      "--color-dot-grid": "#0984e3",
      "--color-toast-bg": "#132f4c",
      "--color-toast-text": "#e3f2fd",
      "--color-toast-border": "#1e4976",
    },
  },
  {
    id: "forest",
    name: "جنگل سبز",
    nameEn: "Forest Green",
    mode: "dark",
    preview: "#00b894",
    colors: {
      "--color-bg": "#0d1f17",
      "--color-surface": "#163d2e",
      "--color-border": "#1e5c43",
      "--color-accent": "#00b894",
      "--color-accent-hover": "#55efc4",
      "--color-taskbar": "#0b1a13",
      "--color-sidebar": "#112e22",
      "--color-text": "#d8f3dc",
      "--color-text-muted": "#7db89c",
      "--color-scrollbar-thumb": "#1e5c43",
      "--color-scrollbar-thumb-hover": "#00b894",
      "--color-cmdk-bg": "#163d2e",
      "--color-cmdk-border": "#1e5c43",
      "--color-cmdk-selected": "#00b894",
      "--color-cmdk-hover": "#1e5c43",
      "--color-dot-grid": "#00b894",
      "--color-toast-bg": "#163d2e",
      "--color-toast-text": "#d8f3dc",
      "--color-toast-border": "#1e5c43",
    },
  },
  {
    id: "sunset",
    name: "غروب نارنجی",
    nameEn: "Sunset Orange",
    mode: "dark",
    preview: "#e17055",
    colors: {
      "--color-bg": "#1f1210",
      "--color-surface": "#3d221a",
      "--color-border": "#5c3528",
      "--color-accent": "#e17055",
      "--color-accent-hover": "#fab1a0",
      "--color-taskbar": "#1a0f0d",
      "--color-sidebar": "#2d1a14",
      "--color-text": "#fde8e0",
      "--color-text-muted": "#c49380",
      "--color-scrollbar-thumb": "#5c3528",
      "--color-scrollbar-thumb-hover": "#e17055",
      "--color-cmdk-bg": "#3d221a",
      "--color-cmdk-border": "#5c3528",
      "--color-cmdk-selected": "#e17055",
      "--color-cmdk-hover": "#5c3528",
      "--color-dot-grid": "#e17055",
      "--color-toast-bg": "#3d221a",
      "--color-toast-text": "#fde8e0",
      "--color-toast-border": "#5c3528",
    },
  },
  {
    id: "rose",
    name: "رز صورتی",
    nameEn: "Rose Pink",
    mode: "dark",
    preview: "#e84393",
    colors: {
      "--color-bg": "#1c0f18",
      "--color-surface": "#3a1d32",
      "--color-border": "#5a2d4e",
      "--color-accent": "#e84393",
      "--color-accent-hover": "#fd79a8",
      "--color-taskbar": "#170c14",
      "--color-sidebar": "#2b1524",
      "--color-text": "#fce4ec",
      "--color-text-muted": "#c07b9a",
      "--color-scrollbar-thumb": "#5a2d4e",
      "--color-scrollbar-thumb-hover": "#e84393",
      "--color-cmdk-bg": "#3a1d32",
      "--color-cmdk-border": "#5a2d4e",
      "--color-cmdk-selected": "#e84393",
      "--color-cmdk-hover": "#5a2d4e",
      "--color-dot-grid": "#e84393",
      "--color-toast-bg": "#3a1d32",
      "--color-toast-text": "#fce4ec",
      "--color-toast-border": "#5a2d4e",
    },
  },
  {
    id: "arctic",
    name: "یخچالی روشن",
    nameEn: "Arctic Light",
    mode: "light",
    preview: "#0077b6",
    colors: {
      "--color-bg": "#e8ecf1",
      "--color-surface": "#ffffff",
      "--color-border": "#bfc9d9",
      "--color-accent": "#0077b6",
      "--color-accent-hover": "#005f8a",
      "--color-taskbar": "#dde3eb",
      "--color-sidebar": "#f0f3f7",
      "--color-text": "#0f172a",
      "--color-text-muted": "#475569",
      "--color-scrollbar-thumb": "#b0bac9",
      "--color-scrollbar-thumb-hover": "#0077b6",
      "--color-cmdk-bg": "#ffffff",
      "--color-cmdk-border": "#bfc9d9",
      "--color-cmdk-selected": "#0077b6",
      "--color-cmdk-hover": "#dde3eb",
      "--color-dot-grid": "#94a3b8",
      "--color-toast-bg": "#ffffff",
      "--color-toast-text": "#0f172a",
      "--color-toast-border": "#bfc9d9",
    },
  },
  {
    id: "daylight",
    name: "روز روشن",
    nameEn: "Daylight",
    mode: "light",
    preview: "#6a5ae0",
    colors: {
      "--color-bg": "#eef0f6",
      "--color-surface": "#ffffff",
      "--color-border": "#d7dae6",
      "--color-accent": "#6a5ae0",
      "--color-accent-hover": "#5a4bd0",
      "--color-taskbar": "#f6f7fb",
      "--color-sidebar": "#f9fafc",
      "--color-text": "#1c1e2e",
      "--color-text-muted": "#6b6e85",
      "--color-scrollbar-thumb": "#c9cddd",
      "--color-scrollbar-thumb-hover": "#6a5ae0",
      "--color-cmdk-bg": "#ffffff",
      "--color-cmdk-border": "#d7dae6",
      "--color-cmdk-selected": "#6a5ae0",
      "--color-cmdk-hover": "#f1f2f8",
      "--color-dot-grid": "#6a5ae0",
      "--color-toast-bg": "#ffffff",
      "--color-toast-text": "#1c1e2e",
      "--color-toast-border": "#d7dae6",
    },
  },
];

/** Get a theme by ID, fallback to midnight */
export function getThemeById(id: string): ThemeDefinition {
  return themes.find((t) => t.id === id) ?? themes[0];
}

/** The dark theme used when toggling from a light theme */
export const DEFAULT_DARK_THEME = "midnight";
/** The light theme used when toggling from a dark theme */
export const DEFAULT_LIGHT_THEME = "daylight";

/** Resolve the matching theme for the opposite mode (used by the theme toggle) */
export function getOppositeModeTheme(currentId: string): string {
  const current = getThemeById(currentId);
  return current.mode === "dark" ? DEFAULT_LIGHT_THEME : DEFAULT_DARK_THEME;
}
