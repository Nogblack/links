"use client";

import { ExternalLink } from "lucide-react";
import { THEME_PRESETS } from "@/lib/constants";
import { cn, getInitials } from "@/lib/utils";
import type { LinkItem, Profile } from "@/types/database";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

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
            "min-h-[500px] max-h-[560px] overflow-y-auto rounded-[1.7rem] px-4 py-8 transition-colors",
            theme.bgClass
          )}
        >
          <div className="flex flex-col items-center text-center">
            <Avatar className={cn("size-20 ring-4", theme.ringClass)}>
              <AvatarImage
                src={profile.avatar_url ?? undefined}
                alt={profile.display_name || profile.username}
              />
              <AvatarFallback className="text-lg">
                {getInitials(profile.display_name || profile.username)}
              </AvatarFallback>
            </Avatar>

            <h3 className="mt-3 text-base font-bold leading-tight">
              {profile.display_name || profile.username}
            </h3>
            <p className={cn("mt-0.5 text-xs font-medium", theme.accentTextClass)}>
              @{profile.username}
            </p>
            {profile.bio && (
              <p className="mt-2 line-clamp-3 text-xs text-muted-foreground">
                {profile.bio}
              </p>
            )}
          </div>

          <div className="mt-6 space-y-2.5">
            {activeLinks.length === 0 ? (
              <p className="rounded-xl border border-dashed px-3 py-6 text-center text-xs text-muted-foreground">
                Tus enlaces activos aparecerán aquí.
              </p>
            ) : (
              activeLinks.map((link) => (
                <div
                  key={link.id}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-xl border px-3.5 py-3 text-xs font-medium shadow-xs backdrop-blur-xs transition-all",
                    theme.cardClass
                  )}
                >
                  <span className="truncate">{link.title}</span>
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
