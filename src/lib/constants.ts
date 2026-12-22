import type { ThemePreset } from "@/types/database";

export const RESERVED_USERNAMES = new Set([
  "admin",
  "api",
  "app",
  "auth",
  "callback",
  "dashboard",
  "demo",
  "favicon",
  "help",
  "login",
  "logout",
  "pricing",
  "privacy",
  "profile",
  "r",
  "register",
  "robots",
  "settings",
  "signup",
  "sitemap",
  "support",
  "terms",
]);

export interface ThemePresetConfig {
  id: ThemePreset;
  label: string;
  swatch: string;
  bgClass: string;
  cardClass: string;
  ringClass: string;
  accentTextClass: string;
}

export const THEME_PRESETS: Record<ThemePreset, ThemePresetConfig> = {
  violet: {
    id: "violet",
    label: "Violeta",
    swatch: "bg-gradient-to-br from-violet-500 to-fuchsia-500",
    bgClass:
      "bg-gradient-to-b from-violet-50 via-background to-fuchsia-50/40 dark:from-violet-950/40 dark:via-zinc-950 dark:to-fuchsia-950/20",
    cardClass:
      "border-violet-200/70 bg-white/80 hover:border-violet-400 hover:bg-violet-50/80 dark:border-violet-500/20 dark:bg-zinc-900/70 dark:hover:border-violet-400/60 dark:hover:bg-violet-950/40",
    ringClass: "ring-violet-500/30",
    accentTextClass: "text-violet-600 dark:text-violet-400",
  },
  emerald: {
    id: "emerald",
    label: "Esmeralda",
    swatch: "bg-gradient-to-br from-emerald-500 to-teal-500",
    bgClass:
      "bg-gradient-to-b from-emerald-50 via-background to-teal-50/40 dark:from-emerald-950/40 dark:via-zinc-950 dark:to-teal-950/20",
    cardClass:
      "border-emerald-200/70 bg-white/80 hover:border-emerald-400 hover:bg-emerald-50/80 dark:border-emerald-500/20 dark:bg-zinc-900/70 dark:hover:border-emerald-400/60 dark:hover:bg-emerald-950/40",
    ringClass: "ring-emerald-500/30",
    accentTextClass: "text-emerald-600 dark:text-emerald-400",
  },
  sunset: {
    id: "sunset",
    label: "Atardecer",
    swatch: "bg-gradient-to-br from-orange-500 to-rose-500",
    bgClass:
      "bg-gradient-to-b from-orange-50 via-background to-rose-50/40 dark:from-orange-950/35 dark:via-zinc-950 dark:to-rose-950/25",
    cardClass:
      "border-orange-200/70 bg-white/80 hover:border-orange-400 hover:bg-orange-50/80 dark:border-orange-500/20 dark:bg-zinc-900/70 dark:hover:border-orange-400/60 dark:hover:bg-orange-950/40",
    ringClass: "ring-orange-500/30",
    accentTextClass: "text-orange-600 dark:text-orange-400",
  },
  ocean: {
    id: "ocean",
    label: "Océano",
    swatch: "bg-gradient-to-br from-sky-500 to-indigo-500",
    bgClass:
      "bg-gradient-to-b from-sky-50 via-background to-indigo-50/40 dark:from-sky-950/40 dark:via-zinc-950 dark:to-indigo-950/25",
    cardClass:
      "border-sky-200/70 bg-white/80 hover:border-sky-400 hover:bg-sky-50/80 dark:border-sky-500/20 dark:bg-zinc-900/70 dark:hover:border-sky-400/60 dark:hover:bg-sky-950/40",
    ringClass: "ring-sky-500/30",
    accentTextClass: "text-sky-600 dark:text-sky-400",
  },
  mono: {
    id: "mono",
    label: "Monocromo",
    swatch: "bg-gradient-to-br from-zinc-700 to-zinc-950",
    bgClass:
      "bg-gradient-to-b from-zinc-100 via-background to-zinc-50 dark:from-zinc-900 dark:via-zinc-950 dark:to-black",
    cardClass:
      "border-zinc-200 bg-white/90 hover:border-zinc-500 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/80 dark:hover:border-zinc-500 dark:hover:bg-zinc-800/80",
    ringClass: "ring-zinc-500/30",
    accentTextClass: "text-zinc-700 dark:text-zinc-300",
  },
};

export const AVATAR_MAX_BYTES = 2 * 1024 * 1024; // 2 MB
export const ALLOWED_AVATAR_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;
