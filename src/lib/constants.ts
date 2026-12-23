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
  bgOverlayClass: string;
  bannerGradient: string;
  glowClass: string;
  avatarRingClass: string;
  cardClass: string;
  iconBoxClass: string;
  accentTextClass: string;
  badgeClass: string;
}

export const THEME_PRESETS: Record<ThemePreset, ThemePresetConfig> = {
  violet: {
    id: "violet",
    label: "Cyber",
    swatch: "bg-gradient-to-br from-violet-500 to-fuchsia-500",
    bgClass:
      "bg-[#f5f3ff] dark:bg-[#07060f]",
    bgOverlayClass:
      "bg-gradient-to-b from-violet-900/65 via-purple-950/72 to-[#07060f]/92 dark:from-violet-950/72 dark:via-fuchsia-950/65 dark:to-[#05030c]/92",
    bannerGradient:
      "bg-gradient-to-br from-violet-700 via-fuchsia-600 to-cyan-500",
    glowClass: "from-violet-600/35 via-fuchsia-500/20 to-transparent",
    avatarRingClass:
      "ring-violet-500 shadow-[0_0_24px_rgba(139,92,246,0.65)]",
    cardClass:
      "border-violet-300/70 bg-white/85 hover:border-violet-500 hover:shadow-[0_0_20px_rgba(139,92,246,0.3)] dark:border-violet-500/30 dark:bg-zinc-900/80 dark:hover:border-violet-400 dark:hover:bg-violet-950/40 dark:hover:shadow-[0_0_24px_rgba(167,139,250,0.35)]",
    iconBoxClass:
      "border-violet-200 bg-violet-50 dark:border-violet-500/30 dark:bg-violet-500/10",
    accentTextClass: "text-violet-600 dark:text-violet-400",
    badgeClass:
      "border-violet-300/70 bg-violet-100/80 text-violet-700 dark:border-violet-500/35 dark:bg-violet-500/15 dark:text-violet-300",
  },
  emerald: {
    id: "emerald",
    label: "Matrix",
    swatch: "bg-gradient-to-br from-emerald-400 to-lime-500",
    bgClass:
      "bg-[#ecfdf5] dark:bg-[#040b08]",
    bgOverlayClass:
      "bg-gradient-to-b from-emerald-950/70 via-teal-950/72 to-[#030b07]/92",
    bannerGradient:
      "bg-gradient-to-br from-emerald-600 via-teal-500 to-lime-400",
    glowClass: "from-emerald-500/30 via-lime-400/15 to-transparent",
    avatarRingClass:
      "ring-emerald-400 shadow-[0_0_24px_rgba(16,185,129,0.65)]",
    cardClass:
      "border-emerald-300/70 bg-white/85 hover:border-emerald-500 hover:shadow-[0_0_20px_rgba(16,185,129,0.3)] dark:border-emerald-500/30 dark:bg-zinc-900/80 dark:hover:border-emerald-400 dark:hover:bg-emerald-950/40 dark:hover:shadow-[0_0_24px_rgba(52,211,153,0.35)]",
    iconBoxClass:
      "border-emerald-200 bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-500/10",
    accentTextClass: "text-emerald-600 dark:text-emerald-400",
    badgeClass:
      "border-emerald-300/70 bg-emerald-100/80 text-emerald-700 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300",
  },
  sunset: {
    id: "sunset",
    label: "Magma",
    swatch: "bg-gradient-to-br from-orange-500 to-rose-500",
    bgClass:
      "bg-[#fff7ed] dark:bg-[#0d0608]",
    bgOverlayClass:
      "bg-gradient-to-b from-rose-950/70 via-orange-950/68 to-[#0d0507]/92",
    bannerGradient:
      "bg-gradient-to-br from-rose-600 via-orange-500 to-amber-400",
    glowClass: "from-rose-500/30 via-orange-500/20 to-transparent",
    avatarRingClass:
      "ring-rose-500 shadow-[0_0_24px_rgba(244,63,94,0.6)]",
    cardClass:
      "border-orange-300/70 bg-white/85 hover:border-rose-500 hover:shadow-[0_0_20px_rgba(244,63,94,0.28)] dark:border-rose-500/30 dark:bg-zinc-900/80 dark:hover:border-orange-400 dark:hover:bg-rose-950/40 dark:hover:shadow-[0_0_24px_rgba(251,146,60,0.35)]",
    iconBoxClass:
      "border-orange-200 bg-orange-50 dark:border-rose-500/30 dark:bg-rose-500/10",
    accentTextClass: "text-rose-600 dark:text-orange-400",
    badgeClass:
      "border-orange-300/70 bg-orange-100/80 text-orange-700 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-orange-300",
  },
  ocean: {
    id: "ocean",
    label: "Tron",
    swatch: "bg-gradient-to-br from-cyan-400 to-blue-600",
    bgClass:
      "bg-[#f0f9ff] dark:bg-[#040812]",
    bgOverlayClass:
      "bg-gradient-to-b from-blue-950/72 via-cyan-950/68 to-[#030711]/92",
    bannerGradient:
      "bg-gradient-to-br from-blue-700 via-cyan-500 to-sky-400",
    glowClass: "from-cyan-500/30 via-blue-600/20 to-transparent",
    avatarRingClass:
      "ring-cyan-400 shadow-[0_0_24px_rgba(6,182,212,0.65)]",
    cardClass:
      "border-sky-300/70 bg-white/85 hover:border-cyan-500 hover:shadow-[0_0_20px_rgba(6,182,212,0.3)] dark:border-cyan-500/30 dark:bg-zinc-900/80 dark:hover:border-cyan-400 dark:hover:bg-sky-950/40 dark:hover:shadow-[0_0_24px_rgba(34,211,238,0.35)]",
    iconBoxClass:
      "border-sky-200 bg-sky-50 dark:border-cyan-500/30 dark:bg-cyan-500/10",
    accentTextClass: "text-sky-600 dark:text-cyan-400",
    badgeClass:
      "border-sky-300/70 bg-sky-100/80 text-sky-700 dark:border-cyan-500/35 dark:bg-cyan-500/15 dark:text-cyan-300",
  },
  mono: {
    id: "mono",
    label: "Stealth",
    swatch: "bg-gradient-to-br from-zinc-600 to-zinc-950",
    bgClass:
      "bg-zinc-100 dark:bg-[#060608]",
    bgOverlayClass:
      "bg-gradient-to-b from-zinc-900/75 via-zinc-950/80 to-black/94",
    bannerGradient:
      "bg-gradient-to-br from-zinc-800 via-zinc-700 to-zinc-950",
    glowClass: "from-zinc-400/20 via-zinc-500/10 to-transparent",
    avatarRingClass:
      "ring-zinc-400 shadow-[0_0_20px_rgba(161,161,170,0.45)]",
    cardClass:
      "border-zinc-300 bg-white/90 hover:border-zinc-600 hover:shadow-[0_0_18px_rgba(113,113,122,0.22)] dark:border-zinc-700 dark:bg-zinc-900/85 dark:hover:border-zinc-400 dark:hover:bg-zinc-800/85 dark:hover:shadow-[0_0_20px_rgba(212,212,216,0.2)]",
    iconBoxClass:
      "border-zinc-200 bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800",
    accentTextClass: "text-zinc-700 dark:text-zinc-300",
    badgeClass:
      "border-zinc-300 bg-zinc-200/70 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  },
};

export const AVATAR_MAX_BYTES = 2 * 1024 * 1024; // 2 MB
export const BANNER_MAX_BYTES = 4 * 1024 * 1024; // 4 MB
export const ALLOWED_AVATAR_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;
