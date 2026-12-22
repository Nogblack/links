"use client";

import * as React from "react";
import Link from "next/link";
import { Check, ExternalLink, Link2, Share2 } from "lucide-react";
import { toast } from "sonner";
import { THEME_PRESETS } from "@/lib/constants";
import { cn, getInitials } from "@/lib/utils";
import type { LinkItem, Profile } from "@/types/database";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";

interface PublicProfileViewProps {
  profile: Profile;
  links: LinkItem[];
}

export function PublicProfileView({ profile, links }: PublicProfileViewProps) {
  const [copied, setCopied] = React.useState(false);
  const theme = THEME_PRESETS[profile.theme_preset] ?? THEME_PRESETS.violet;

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

  return (
    <div
      className={cn(
        "relative flex min-h-screen flex-col items-center px-4 py-10 sm:py-16 transition-colors",
        theme.bgClass
      )}
    >
      {/* Floating top actions */}
      <div className="fixed right-4 top-4 z-20 flex items-center gap-1.5 rounded-full border bg-background/80 p-1 shadow-sm backdrop-blur-md">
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

      <main className="flex w-full max-w-md flex-1 flex-col items-center">
        <Avatar className={cn("size-24 shadow-lg ring-4", theme.ringClass)}>
          <AvatarImage
            src={profile.avatar_url ?? undefined}
            alt={profile.display_name || profile.username}
          />
          <AvatarFallback className="text-2xl font-bold">
            {getInitials(profile.display_name || profile.username)}
          </AvatarFallback>
        </Avatar>

        <h1 className="mt-5 text-center text-2xl font-bold tracking-tight">
          {profile.display_name || profile.username}
        </h1>
        <p className={cn("mt-1 text-sm font-medium", theme.accentTextClass)}>
          @{profile.username}
        </p>

        {profile.bio && (
          <p className="mt-3 max-w-sm text-center text-sm leading-relaxed text-muted-foreground">
            {profile.bio}
          </p>
        )}

        <div className="mt-8 w-full space-y-3">
          {links.length === 0 ? (
            <div className="rounded-2xl border border-dashed bg-background/60 px-6 py-10 text-center text-sm text-muted-foreground backdrop-blur-xs">
              Este usuario aún no ha publicado enlaces.
            </div>
          ) : (
            links.map((link) => (
              <a
                key={link.id}
                href={`/r/${link.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  "group flex w-full items-center justify-between gap-3 rounded-2xl border px-5 py-4 text-sm font-semibold shadow-sm backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  theme.cardClass
                )}
              >
                <span className="truncate">{link.title}</span>
                <ExternalLink className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
              </a>
            ))
          )}
        </div>
      </main>

      <footer className="mt-14 pt-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border bg-background/75 px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-xs backdrop-blur-md transition-colors hover:text-foreground"
        >
          <Link2 className="size-3.5 text-primary" />
          Crea tu propio EnlaceBio
        </Link>
      </footer>
    </div>
  );
}
