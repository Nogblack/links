"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isAllowedAdmin } from "@/lib/auth";
import {
  ALLOWED_AVATAR_TYPES,
  AVATAR_MAX_BYTES,
  BANNER_MAX_BYTES,
} from "@/lib/constants";
import {
  linkSchema,
  profileSchema,
  reorderLinksSchema,
  uuidSchema,
} from "@/lib/validations";
import type { ActionResult, LinkItem, Profile } from "@/types/database";

const EXTENSION_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

async function requireAuth() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user || !isAllowedAdmin(user)) {
    return { supabase, user: null };
  }
  return { supabase, user };
}

export async function signOutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function updateProfileAction(input: {
  username: string;
  display_name: string;
  bio: string;
  theme_preset: string;
}): Promise<ActionResult<Profile>> {
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Datos de perfil inválidos.",
    };
  }

  const { supabase, user } = await requireAuth();
  if (!user) {
    return { success: false, error: "Debes iniciar sesión para continuar." };
  }

  const { data: currentProfile } = await supabase
    .from("profiles")
    .select("username")
    .eq("id", user.id)
    .maybeSingle();

  const { data, error } = await supabase
    .from("profiles")
    .update({
      username: parsed.data.username,
      display_name: parsed.data.display_name,
      bio: parsed.data.bio,
      theme_preset: parsed.data.theme_preset,
    })
    .eq("id", user.id)
    .select("*")
    .single();

  if (error) {
    if (error.code === "23505") {
      return {
        success: false,
        error: "Ese nombre de usuario ya está ocupado. Elige otro.",
      };
    }
    return {
      success: false,
      error: "No se pudo actualizar tu perfil. Intenta de nuevo.",
    };
  }

  revalidatePath("/");
  revalidatePath("/dashboard");
  revalidatePath(`/${parsed.data.username}`);
  if (currentProfile?.username && currentProfile.username !== parsed.data.username) {
    revalidatePath(`/${currentProfile.username}`);
  }

  return { success: true, data: data as Profile };
}

export async function uploadAvatarAction(
  formData: FormData
): Promise<ActionResult<{ avatar_url: string }>> {
  const { supabase, user } = await requireAuth();
  if (!user) {
    return { success: false, error: "Debes iniciar sesión para subir imágenes." };
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { success: false, error: "Selecciona una imagen válida." };
  }

  if (
    !ALLOWED_AVATAR_TYPES.includes(
      file.type as (typeof ALLOWED_AVATAR_TYPES)[number]
    )
  ) {
    return {
      success: false,
      error: "Formato no soportado. Usa JPG, PNG, WebP o GIF.",
    };
  }

  if (file.size > AVATAR_MAX_BYTES) {
    return {
      success: false,
      error: "La imagen supera el límite de 2 MB.",
    };
  }

  const extension = EXTENSION_BY_MIME[file.type] ?? "png";
  const filePath = `${user.id}/avatar-${Date.now()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(filePath, file, {
      contentType: file.type,
      cacheControl: "3600",
      upsert: true,
    });

  if (uploadError) {
    return {
      success: false,
      error: "No se pudo subir la imagen. Verifica el bucket 'avatars' en Supabase.",
    };
  }

  const { data: publicUrlData } = supabase.storage
    .from("avatars")
    .getPublicUrl(filePath);

  const avatarUrl = publicUrlData.publicUrl;

  const { data: profile, error: updateError } = await supabase
    .from("profiles")
    .update({ avatar_url: avatarUrl })
    .eq("id", user.id)
    .select("username")
    .single();

  if (updateError) {
    return {
      success: false,
      error: "La imagen se subió, pero no se pudo guardar en tu perfil.",
    };
  }

  revalidatePath("/");
  revalidatePath("/dashboard");
  if (profile?.username) {
    revalidatePath(`/${profile.username}`);
  }

  return { success: true, data: { avatar_url: avatarUrl } };
}

export async function uploadBannerAction(
  formData: FormData
): Promise<ActionResult<{ banner_url: string }>> {
  const { supabase, user } = await requireAuth();
  if (!user) {
    return { success: false, error: "Debes iniciar sesión para subir imágenes." };
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { success: false, error: "Selecciona una imagen válida." };
  }

  if (
    !ALLOWED_AVATAR_TYPES.includes(
      file.type as (typeof ALLOWED_AVATAR_TYPES)[number]
    )
  ) {
    return {
      success: false,
      error: "Formato no soportado. Usa JPG, PNG, WebP o GIF.",
    };
  }

  if (file.size > BANNER_MAX_BYTES) {
    return {
      success: false,
      error: "La portada supera el límite de 4 MB.",
    };
  }

  const extension = EXTENSION_BY_MIME[file.type] ?? "png";
  const filePath = `${user.id}/banner-${Date.now()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(filePath, file, {
      contentType: file.type,
      cacheControl: "3600",
      upsert: true,
    });

  if (uploadError) {
    return {
      success: false,
      error: "No se pudo subir la portada. Verifica el bucket 'avatars' en Supabase.",
    };
  }

  const { data: publicUrlData } = supabase.storage
    .from("avatars")
    .getPublicUrl(filePath);

  const bannerUrl = publicUrlData.publicUrl;

  const { data: profile, error: updateError } = await supabase
    .from("profiles")
    .update({ banner_url: bannerUrl })
    .eq("id", user.id)
    .select("username")
    .single();

  if (updateError) {
    return {
      success: false,
      error:
        "La portada se subió, pero falta la columna banner_url en profiles. Ejecuta supabase/schema.sql.",
    };
  }

  revalidatePath("/");
  revalidatePath("/dashboard");
  if (profile?.username) {
    revalidatePath(`/${profile.username}`);
  }

  return { success: true, data: { banner_url: bannerUrl } };
}

export async function removeBannerAction(): Promise<ActionResult> {
  const { supabase, user } = await requireAuth();
  if (!user) {
    return { success: false, error: "Debes iniciar sesión para continuar." };
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .update({ banner_url: null })
    .eq("id", user.id)
    .select("username")
    .single();

  if (error) {
    return { success: false, error: "No se pudo quitar la portada." };
  }

  revalidatePath("/");
  revalidatePath("/dashboard");
  if (profile?.username) {
    revalidatePath(`/${profile.username}`);
  }

  return { success: true };
}

export async function createLinkAction(input: {
  title: string;
  url: string;
  is_active: boolean;
}): Promise<ActionResult<LinkItem>> {
  const parsed = linkSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Datos del enlace inválidos.",
    };
  }

  const { supabase, user } = await requireAuth();
  if (!user) {
    return { success: false, error: "Debes iniciar sesión para continuar." };
  }

  const { data: lastLink } = await supabase
    .from("links")
    .select("position")
    .eq("user_id", user.id)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();

  const nextPosition = (lastLink?.position ?? -1) + 1;

  const { data, error } = await supabase
    .from("links")
    .insert({
      user_id: user.id,
      title: parsed.data.title,
      url: parsed.data.url,
      is_active: parsed.data.is_active,
      position: nextPosition,
    })
    .select("*")
    .single();

  if (error) {
    return { success: false, error: "No se pudo crear el enlace." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("username")
    .eq("id", user.id)
    .maybeSingle();

  revalidatePath("/");
  revalidatePath("/dashboard");
  if (profile?.username) {
    revalidatePath(`/${profile.username}`);
  }

  return { success: true, data: data as LinkItem };
}

export async function updateLinkAction(
  linkId: string,
  input: { title: string; url: string; is_active: boolean }
): Promise<ActionResult<LinkItem>> {
  const parsedId = uuidSchema.safeParse(linkId);
  if (!parsedId.success) {
    return { success: false, error: "Identificador de enlace inválido." };
  }

  const parsed = linkSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Datos del enlace inválidos.",
    };
  }

  const { supabase, user } = await requireAuth();
  if (!user) {
    return { success: false, error: "Debes iniciar sesión para continuar." };
  }

  const { data, error } = await supabase
    .from("links")
    .update({
      title: parsed.data.title,
      url: parsed.data.url,
      is_active: parsed.data.is_active,
    })
    .eq("id", parsedId.data)
    .eq("user_id", user.id)
    .select("*")
    .single();

  if (error) {
    return { success: false, error: "No se pudo actualizar el enlace." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("username")
    .eq("id", user.id)
    .maybeSingle();

  revalidatePath("/");
  revalidatePath("/dashboard");
  if (profile?.username) {
    revalidatePath(`/${profile.username}`);
  }

  return { success: true, data: data as LinkItem };
}

export async function toggleLinkActiveAction(
  linkId: string,
  isActive: boolean
): Promise<ActionResult> {
  const parsedId = uuidSchema.safeParse(linkId);
  if (!parsedId.success) {
    return { success: false, error: "Identificador de enlace inválido." };
  }

  const { supabase, user } = await requireAuth();
  if (!user) {
    return { success: false, error: "Debes iniciar sesión para continuar." };
  }

  const { error } = await supabase
    .from("links")
    .update({ is_active: Boolean(isActive) })
    .eq("id", parsedId.data)
    .eq("user_id", user.id);

  if (error) {
    return { success: false, error: "No se pudo actualizar el estado." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("username")
    .eq("id", user.id)
    .maybeSingle();

  revalidatePath("/");
  revalidatePath("/dashboard");
  if (profile?.username) {
    revalidatePath(`/${profile.username}`);
  }

  return { success: true };
}

export async function deleteLinkAction(linkId: string): Promise<ActionResult> {
  const parsedId = uuidSchema.safeParse(linkId);
  if (!parsedId.success) {
    return { success: false, error: "Identificador de enlace inválido." };
  }

  const { supabase, user } = await requireAuth();
  if (!user) {
    return { success: false, error: "Debes iniciar sesión para continuar." };
  }

  const { error } = await supabase
    .from("links")
    .delete()
    .eq("id", parsedId.data)
    .eq("user_id", user.id);

  if (error) {
    return { success: false, error: "No se pudo eliminar el enlace." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("username")
    .eq("id", user.id)
    .maybeSingle();

  revalidatePath("/");
  revalidatePath("/dashboard");
  if (profile?.username) {
    revalidatePath(`/${profile.username}`);
  }

  return { success: true };
}

export async function reorderLinksAction(
  orderedIds: string[]
): Promise<ActionResult> {
  const parsed = reorderLinksSchema.safeParse({ orderedIds });
  if (!parsed.success) {
    return { success: false, error: "Orden de enlaces inválido." };
  }

  const { supabase, user } = await requireAuth();
  if (!user) {
    return { success: false, error: "Debes iniciar sesión para continuar." };
  }

  const updates = parsed.data.orderedIds.map((id, index) =>
    supabase
      .from("links")
      .update({ position: index })
      .eq("id", id)
      .eq("user_id", user.id)
  );

  const results = await Promise.all(updates);
  if (results.some((res) => res.error)) {
    return { success: false, error: "No se pudo guardar el nuevo orden." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("username")
    .eq("id", user.id)
    .maybeSingle();

  revalidatePath("/");
  revalidatePath("/dashboard");
  if (profile?.username) {
    revalidatePath(`/${profile.username}`);
  }

  return { success: true };
}
