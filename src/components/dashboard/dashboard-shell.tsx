"use client";

import * as React from "react";
import { BarChart3, Eye, Link2, User } from "lucide-react";
import type { LinkItem, Profile } from "@/types/database";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AnimatedCounter } from "@/components/dashboard/animated-counter";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { LinksManager } from "@/components/dashboard/links-manager";
import { MobilePreview } from "@/components/dashboard/mobile-preview";
import { ProfileEditor } from "@/components/dashboard/profile-editor";

interface DashboardShellProps {
  initialProfile: Profile;
  initialLinks: LinkItem[];
}

export function DashboardShell({
  initialProfile,
  initialLinks,
}: DashboardShellProps) {
  const [profile, setProfile] = React.useState<Profile>(initialProfile);
  const [links, setLinks] = React.useState<LinkItem[]>(initialLinks);

  const totalClicks = React.useMemo(
    () => links.reduce((sum, item) => sum + Number(item.clicks || 0), 0),
    [links]
  );

  const activeCount = React.useMemo(
    () => links.filter((item) => item.is_active).length,
    [links]
  );

  return (
    <div className="min-h-screen bg-muted/25">
      <DashboardHeader username={profile.username} />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-xl border bg-card p-4 shadow-xs">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <BarChart3 className="size-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Clicks totales</p>
              <p className="text-2xl font-bold leading-tight tabular-nums">
                <AnimatedCounter value={totalClicks} />
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border bg-card p-4 shadow-xs">
            <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Eye className="size-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Enlaces activos</p>
              <p className="text-2xl font-bold leading-tight tabular-nums">
                <AnimatedCounter value={activeCount} />
                <span className="ml-1 text-sm font-normal text-muted-foreground">
                  / {links.length}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border bg-card p-4 shadow-xs">
            <div className="flex size-10 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400">
              <Link2 className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Tu URL pública</p>
              <p className="truncate text-sm font-semibold">
                /{profile.username}
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 xl:col-span-8">
            <Tabs defaultValue="links">
              <TabsList className="grid w-full grid-cols-2 sm:w-auto sm:inline-grid">
                <TabsTrigger value="links">
                  <Link2 className="size-4" />
                  Enlaces
                </TabsTrigger>
                <TabsTrigger value="profile">
                  <User className="size-4" />
                  Perfil y apariencia
                </TabsTrigger>
              </TabsList>

              <TabsContent value="links">
                <LinksManager links={links} onLinksChange={setLinks} />
              </TabsContent>

              <TabsContent value="profile">
                <ProfileEditor
                  profile={profile}
                  onProfileChange={setProfile}
                />
              </TabsContent>
            </Tabs>
          </div>

          <div className="lg:col-span-5 xl:col-span-4">
            <MobilePreview profile={profile} links={links} />
          </div>
        </div>
      </main>
    </div>
  );
}
