import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { LinkItem, Profile } from "@/types/database";
import { PublicProfileView } from "@/components/public/public-profile-view";

export const dynamic = "force-dynamic";

async function getPublicProfile(username: string) {
  const normalized = username.toLowerCase();
  const supabase = await createClient();

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", normalized)
    .maybeSingle();

  if (!profile) {
    return null;
  }

  const { data: links } = await supabase
    .from("links")
    .select("id, user_id, title, url, position, is_active, clicks, created_at, updated_at")
    .eq("user_id", profile.id)
    .eq("is_active", true)
    .order("position", { ascending: true })
    .order("created_at", { ascending: true });

  return {
    profile: profile as Profile,
    links: (links ?? []) as LinkItem[],
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const result = await getPublicProfile(username);

  if (!result) {
    return { title: "Perfil no encontrado" };
  }

  const { profile } = result;
  const title = `${profile.display_name || profile.username} (@${profile.username})`;
  const description =
    profile.bio || `Encuentra todos los enlaces de @${profile.username}.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "profile",
      images: profile.avatar_url ? [{ url: profile.avatar_url }] : undefined,
    },
  };
}

export default async function UserPublicPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const result = await getPublicProfile(username);

  if (!result) {
    notFound();
  }

  return <PublicProfileView profile={result.profile} links={result.links} />;
}
