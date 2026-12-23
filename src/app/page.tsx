import type { Metadata } from "next";
import Link from "next/link";
import { Lock } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { LinkItem, Profile } from "@/types/database";
import { Button } from "@/components/ui/button";
import { PublicProfileView } from "@/components/public/public-profile-view";

export const dynamic = "force-dynamic";

async function getOwnerProfile() {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return null;
  }

  const supabase = await createClient();
  const ownerUsername = process.env.OWNER_USERNAME?.trim().toLowerCase();

  let profileQuery = supabase.from("profiles").select("*");
  if (ownerUsername) {
    profileQuery = profileQuery.eq("username", ownerUsername);
  } else {
    profileQuery = profileQuery.order("created_at", { ascending: true }).limit(1);
  }

  const { data: profile } = await profileQuery.maybeSingle();

  if (!profile) {
    return null;
  }

  const { data: links } = await supabase
    .from("links")
    .select(
      "id, user_id, title, url, position, is_active, clicks, created_at, updated_at"
    )
    .eq("user_id", profile.id)
    .eq("is_active", true)
    .order("position", { ascending: true })
    .order("created_at", { ascending: true });

  return {
    profile: profile as Profile,
    links: (links ?? []) as LinkItem[],
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const result = await getOwnerProfile();
  if (!result) {
    return {
      title: "EnlaceBio",
      description: "Mis enlaces y redes sociales en un solo lugar.",
    };
  }

  const { profile } = result;
  const title = profile.display_name || `@${profile.username}`;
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

export default async function HomePage() {
  const result = await getOwnerProfile();

  if (!result) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Lock className="size-7" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">
          Configura tu página de enlaces
        </h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Aún no hay un perfil configurado. Inicia sesión con tu cuenta para
          personalizar tu perfil y agregar tus redes.
        </p>
        <Button asChild className="mt-6">
          <Link href="/login">Iniciar sesión</Link>
        </Button>
      </main>
    );
  }

  return <PublicProfileView profile={result.profile} links={result.links} />;
}
