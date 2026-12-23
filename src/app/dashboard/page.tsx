import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isAllowedAdmin } from "@/lib/auth";
import type { LinkItem, Profile } from "@/types/database";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export const metadata: Metadata = {
  title: "Panel de control",
};

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/dashboard");
  }

  if (!isAllowedAdmin(user)) {
    redirect("/login?error=unauthorized");
  }

  let { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  // Safety net in case the user existed before the handle_new_user trigger was created.
  if (!profile) {
    const fallbackBase = (user.email?.split("@")[0] ?? "user")
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "")
      .slice(0, 20);
    const fallbackUsername = `${fallbackBase || "user"}-${user.id.slice(0, 6)}`;

    const { data: createdProfile, error: insertError } = await supabase
      .from("profiles")
      .insert({
        id: user.id,
        username: fallbackUsername,
        display_name:
          (user.user_metadata?.display_name as string | undefined) ??
          (user.user_metadata?.full_name as string | undefined) ??
          fallbackUsername,
        avatar_url: (user.user_metadata?.avatar_url as string | undefined) ?? null,
      })
      .select("*")
      .single();

    if (insertError || !createdProfile) {
      console.error("[dashboard] Failed to ensure owner profile:", insertError);
      const isDev = process.env.NODE_ENV !== "production";

      return (
        <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-6 text-center">
          <h1 className="text-2xl font-bold">Falta configurar la base de datos</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Ejecuta el script{" "}
            <code className="rounded bg-muted px-1.5 py-0.5">
              supabase/schema.sql
            </code>{" "}
            en el SQL Editor de tu proyecto de Supabase y recarga esta página.
          </p>
          {isDev && insertError && (
            <pre className="mt-4 w-full overflow-x-auto rounded-lg border bg-muted/60 p-3 text-left text-xs text-muted-foreground">
              {`[${insertError.code ?? "ERROR"}] ${insertError.message}`}
            </pre>
          )}
        </main>
      );
    }

    profile = createdProfile;
  }

  const { data: links } = await supabase
    .from("links")
    .select("*")
    .eq("user_id", user.id)
    .order("position", { ascending: true })
    .order("created_at", { ascending: true });

  const normalizedProfile: Profile = {
    ...(profile as Profile),
    username: (profile as Profile).username ?? "",
    display_name: (profile as Profile).display_name ?? "",
    bio: (profile as Profile).bio ?? "",
    banner_url: (profile as Profile).banner_url ?? null,
    theme_preset: (profile as Profile).theme_preset ?? "violet",
  };

  return (
    <DashboardShell
      initialProfile={normalizedProfile}
      initialLinks={(links ?? []) as LinkItem[]}
    />
  );
}
