"use client";

import { ExternalLink } from "lucide-react";
import { THEME_PRESETS } from "@/lib/constants";
import { cn, getInitials } from "@/lib/utils";
import type { LinkItem, Profile } from "@/types/database";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SocialIcon } from "@/components/social-icon";

interface MobilePreviewProps {
  profile: Profile;
  links: LinkItem[];
}

export function MobilePreview({ profile, links }: MobilePreviewProps) {
  const theme = THEME_PRESETS[profile.theme_preset] ?? THEME_PRESETS.violet;
  const activeLinks = links.filter((link) => link.is_active);

  return (
    <div className="sticky top-24 space-y-3">
      <p className="text-center text-xs font-medium uppercase tracking-wider text-muted-foreground">
        Vista previa en vivo
      </p>

      <div className="mx-auto w-full max-w-[300px] rounded-[2.25rem] border-[6px] border-zinc-900 bg-background p-1.5 shadow-2xl dark:border-zinc-800">
        <div
          className={cn(
            "relative min-h-[500px] max-h-[560px] overflow-y-auto rounded-[1.7rem] pb-6 transition-colors",
            theme.bgClass
          )}
        >
          {/* Banner */}
          <div className={cn("relative h-24 w-full", theme.bannerGradient)}>
            {profile.banner_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.banner_url}
                alt="Portada"
                className="size-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          </div>

          <div className="flex flex-col items-center px-3.5 text-center">
            <Avatar
              className={cn(
                "-mt-10 size-20 border-4 border-background ring-2",
                theme.avatarRingClass
              )}
            >
              <AvatarImage
                src={profile.avatar_url ?? undefined}
                alt={profile.display_name || profile.username}
              />
              <AvatarFallback className="text-lg">
                {getInitials(profile.display_name || profile.username)}
              </AvatarFallback>
            </Avatar>

            <h3 className="mt-2.5 text-base font-extrabold leading-tight">
              {profile.display_name || profile.username}
            </h3>
            <span
              className={cn(
                "mt-1 inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold",
                theme.badgeClass
              )}
            >
              @{profile.username}
            </span>
            {profile.bio && (
              <p className="mt-2 line-clamp-3 text-[11px] text-muted-foreground">
                {profile.bio}
              </p>
            )}
          </div>

          <div className="mt-4 space-y-2 px-3.5">
            {activeLinks.length === 0 ? (
              <p className="rounded-xl border border-dashed px-3 py-6 text-center text-xs text-muted-foreground">
                Tus enlaces activos aparecerán aquí.
              </p>
            ) : (
              activeLinks.map((link) => (
                <div
                  key={link.id}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-xs font-semibold shadow-xs backdrop-blur-xs transition-all",
                    theme.cardClass
                  )}
                >
                  <span
                    className={cn(
                      "flex size-6 shrink-0 items-center justify-center rounded-md border",
                      theme.iconBoxClass
                    )}
                  >
                    <SocialIcon url={link.url} className="size-3.5" />
                  </span>
                  <span className="flex-1 truncate">{link.title}</span>
                  <ExternalLink className="size-3.5 shrink-0 opacity-60" />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
