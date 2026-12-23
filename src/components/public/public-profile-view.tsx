"use client";

import * as React from "react";
import { Check, ExternalLink, Share2 } from "lucide-react";
import { toast } from "sonner";
import { THEME_PRESETS } from "@/lib/constants";
import { cn, getInitials } from "@/lib/utils";
import type { LinkItem, Profile } from "@/types/database";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  getSocialPlatformMeta,
  SocialIcon,
} from "@/components/social-icon";
import { ThemeToggle } from "@/components/theme-toggle";

interface PublicProfileViewProps {
  profile: Profile;
  links: LinkItem[];
}

interface RippleState {
  id: number;
  x: number;
  y: number;
}

const PARTICLES = [
  { left: "6%", size: 5, duration: "10s", delay: "0s", color: "bg-violet-400 text-violet-400" },
  { left: "15%", size: 4, duration: "14s", delay: "-4s", color: "bg-cyan-400 text-cyan-400" },
  { left: "26%", size: 6, duration: "12s", delay: "-2s", color: "bg-fuchsia-400 text-fuchsia-400" },
  { left: "38%", size: 4, duration: "16s", delay: "-8s", color: "bg-violet-300 text-violet-300" },
  { left: "52%", size: 5, duration: "11s", delay: "-6s", color: "bg-cyan-300 text-cyan-300" },
  { left: "65%", size: 4, duration: "15s", delay: "-3s", color: "bg-fuchsia-400 text-fuchsia-400" },
  { left: "77%", size: 6, duration: "13s", delay: "-9s", color: "bg-emerald-400 text-emerald-400" },
  { left: "88%", size: 5, duration: "9s", delay: "-5s", color: "bg-violet-400 text-violet-400" },
  { left: "94%", size: 3, duration: "12s", delay: "-1s", color: "bg-cyan-400 text-cyan-400" },
];

function LinkCard({
  link,
  index,
  themeCardClass,
  themeIconBoxClass,
}: {
  link: LinkItem;
  index: number;
  themeCardClass: string;
  themeIconBoxClass: string;
}) {
  const [hovered, setHovered] = React.useState(false);
  const [spot, setSpot] = React.useState({ x: "50%", y: "50%" });
  const [ripples, setRipples] = React.useState<RippleState[]>([]);
  const meta = getSocialPlatformMeta(link.url);

  const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = `${Math.round(((e.clientX - rect.left) / rect.width) * 100)}%`;
    const y = `${Math.round(((e.clientY - rect.top) / rect.height) * 100)}%`;
    setSpot({ x, y });
  };

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const id = Date.now() + Math.random();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setRipples((prev) => [...prev, { id, x, y }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((item) => item.id !== id));
    }, 700);
  };

  return (
    <a
      href={`/r/${link.id}`}
      target="_blank"
      rel="noopener noreferrer"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onMouseMove={handleMouseMove}
      onClick={handleClick}
      style={
        {
          animationDelay: `${120 + index * 70}ms`,
          "--spot-x": spot.x,
          "--spot-y": spot.y,
          boxShadow: hovered ? `0 0 24px ${meta.glowColor}` : undefined,
        } as React.CSSProperties
      }
      className={cn(
        "animate-gamer-item gamer-link-shimmer gamer-link-spotlight group relative flex w-full items-center gap-3.5 rounded-2xl border px-4 py-3.5 text-sm font-semibold shadow-sm backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        themeCardClass
      )}
    >
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          className="gamer-ripple-dot"
          style={{ left: r.x, top: r.y }}
        />
      ))}

      <span
        style={{
          boxShadow: hovered ? `0 0 14px ${meta.glowColor}` : undefined,
        }}
        className={cn(
          "relative z-10 flex size-9 shrink-0 items-center justify-center rounded-xl border transition-all duration-200 group-hover:scale-110 group-hover:-rotate-6",
          themeIconBoxClass
        )}
      >
        <SocialIcon url={link.url} className="size-4" />
      </span>

      <span className="relative z-10 flex-1 truncate">{link.title}</span>

      <ExternalLink className="relative z-10 size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
    </a>
  );
}

export function PublicProfileView({ profile, links }: PublicProfileViewProps) {
  const [copied, setCopied] = React.useState(false);
  const [tilt, setTilt] = React.useState({ rx: 0, ry: 0 });
  const theme = THEME_PRESETS[profile.theme_preset] ?? THEME_PRESETS.violet;

  const handleCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(pointer: coarse)").matches
    ) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-py * 4.5).toFixed(2)),
      ry: Number((px * 4.5).toFixed(2)),
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: profile.display_name || profile.username,
          text: profile.bio || `Mira los enlaces de @${profile.username}`,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled share sheet or browser rejected; fall back to clipboard.
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success("Enlace copiado al portapapeles");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("No se pudo copiar el enlace");
    }
  };

  const displayTitle = profile.display_name || profile.username;

  return (
    <div
      className={cn(
        "relative isolate flex min-h-screen flex-col items-center overflow-x-clip px-4 py-8 sm:py-12 transition-colors",
        theme.bgClass
      )}
    >
      {/* City skyline background image */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[url('/bg-city.jpg')] bg-cover bg-center bg-no-repeat scale-[1.02]"
      />
      {/* Theme-tinted gradient overlay over the background image */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none fixed inset-0 z-0 backdrop-blur-[1px] transition-colors duration-500",
          theme.bgOverlayClass
        )}
      />
      {/* Cyber grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[linear-gradient(to_right,rgba(139,92,246,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(139,92,246,0.08)_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_20%,#000_60%,transparent_100%)]"
      />
      {/* Top neon radial glow */}
      <div
        aria-hidden="true"
        className={cn(
          "animate-gamer-glow pointer-events-none fixed inset-x-0 top-0 z-0 h-[460px] bg-[radial-gradient(ellipse_at_top,var(--tw-gradient-stops))]",
          theme.glowClass
        )}
      />
      {/* Floating ambient particles (negative delays so they are immediately visible on load) */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {PARTICLES.map((p, i) => (
          <span
            key={i}
            className={cn("gamer-particle", p.color)}
            style={{
              left: p.left,
              width: `${p.size}px`,
              height: `${p.size}px`,
              animationDuration: p.duration,
              animationDelay: p.delay,
            }}
          />
        ))}
      </div>

      {/* Floating top actions */}
      <div className="fixed right-4 top-4 z-20 flex items-center gap-1.5 rounded-full border border-border/70 bg-background/80 p-1 shadow-md backdrop-blur-md">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={handleShare}
          aria-label="Compartir perfil"
          className="rounded-full"
        >
          {copied ? (
            <Check className="size-4 text-emerald-500" />
          ) : (
            <Share2 className="size-4" />
          )}
        </Button>
        <ThemeToggle className="rounded-full" />
      </div>

      <main className="relative z-10 flex w-full max-w-md flex-1 flex-col items-center [perspective:1100px]">
        {/* Gamer profile card with continuous spinning RGB border + 3D tilt */}
        <div
          onMouseMove={handleCardMove}
          onMouseLeave={resetTilt}
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            transition:
              tilt.rx === 0 && tilt.ry === 0
                ? "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)"
                : "transform 0.12s ease-out",
          }}
          className="animate-gamer-card relative w-full overflow-hidden rounded-3xl p-[2.5px] shadow-[0_0_40px_rgba(139,92,246,0.35)] will-change-transform"
        >
          <span aria-hidden="true" className="gamer-rgb-spinner" />
          <div className="relative z-10 w-full overflow-hidden rounded-[calc(1.5rem-2.5px)] bg-white/95 backdrop-blur-xl dark:bg-zinc-950/95">
            {/* Cover / Banner photo with subtle scanline */}
            <div
              className={cn(
                "relative h-40 w-full overflow-hidden",
                theme.bannerGradient
              )}
            >
              {profile.banner_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.banner_url}
                  alt={`Portada de ${displayTitle}`}
                  className="size-full object-cover"
                />
              )}
              <div aria-hidden="true" className="gamer-scanline" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
            </div>

            {/* Profile header */}
            <div className="flex flex-col items-center px-6 pb-7 text-center">
              <Avatar
                className={cn(
                  "animate-avatar-pulse -mt-14 size-28 border-4 border-white ring-2 transition-transform duration-300 hover:scale-105 dark:border-zinc-950",
                  theme.avatarRingClass
                )}
              >
                <AvatarImage
                  src={profile.avatar_url ?? undefined}
                  alt={displayTitle}
                />
                <AvatarFallback className="text-2xl font-bold">
                  {getInitials(displayTitle)}
                </AvatarFallback>
              </Avatar>

              <h1
                data-text={displayTitle}
                className="gamer-glitch mt-4 cursor-default text-2xl font-extrabold tracking-tight"
              >
                {displayTitle}
              </h1>

              <span
                className={cn(
                  "mt-1.5 inline-flex items-center rounded-full border px-3 py-0.5 font-mono text-xs font-semibold",
                  theme.badgeClass
                )}
              >
                @{profile.username}
              </span>

              {profile.bio && (
                <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
                  {profile.bio}
                </p>
              )}

              {/* Links list */}
              <div className="mt-7 w-full space-y-3 text-left">
                {links.length === 0 ? (
                  <div className="rounded-2xl border border-dashed px-6 py-10 text-center text-sm text-muted-foreground">
                    Aún no hay enlaces publicados.
                  </div>
                ) : (
                  links.map((link, index) => (
                    <LinkCard
                      key={link.id}
                      link={link}
                      index={index}
                      themeCardClass={theme.cardClass}
                      themeIconBoxClass={theme.iconBoxClass}
                    />
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
