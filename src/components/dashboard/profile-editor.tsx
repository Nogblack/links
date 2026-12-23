"use client";

import * as React from "react";
import { Camera, ImagePlus, Loader2, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  removeBannerAction,
  updateProfileAction,
  uploadAvatarAction,
  uploadBannerAction,
} from "@/app/dashboard/actions";
import {
  ALLOWED_AVATAR_TYPES,
  AVATAR_MAX_BYTES,
  BANNER_MAX_BYTES,
  THEME_PRESETS,
} from "@/lib/constants";
import { cn, getInitials } from "@/lib/utils";
import type { Profile, ThemePreset } from "@/types/database";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  ImageCropDialog,
  type CropMode,
} from "@/components/dashboard/image-crop-dialog";

interface ProfileEditorProps {
  profile: Profile;
  onProfileChange: (next: Profile) => void;
}

export function ProfileEditor({ profile, onProfileChange }: ProfileEditorProps) {
  const [username, setUsername] = React.useState(profile.username ?? "");
  const [displayName, setDisplayName] = React.useState(profile.display_name ?? "");
  const [bio, setBio] = React.useState(profile.bio ?? "");
  const [themePreset, setThemePreset] = React.useState<ThemePreset>(
    profile.theme_preset ?? "violet"
  );
  const [saving, setSaving] = React.useState(false);
  const [uploadingAvatar, setUploadingAvatar] = React.useState(false);
  const [uploadingBanner, setUploadingBanner] = React.useState(false);
  const [removingBanner, setRemovingBanner] = React.useState(false);
  const [cropOpen, setCropOpen] = React.useState(false);
  const [cropMode, setCropMode] = React.useState<CropMode>("avatar");
  const [cropSrc, setCropSrc] = React.useState<string | null>(null);
  const avatarInputRef = React.useRef<HTMLInputElement>(null);
  const bannerInputRef = React.useRef<HTMLInputElement>(null);

  const activeTheme = THEME_PRESETS[themePreset] ?? THEME_PRESETS.violet;

  const closeCropDialog = React.useCallback((open: boolean) => {
    setCropOpen(open);
    if (!open) {
      setCropSrc((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    }
  }, []);

  const uploadCroppedFile = async (file: File, mode: CropMode) => {
    const isAvatar = mode === "avatar";
    if (isAvatar) {
      setUploadingAvatar(true);
    } else {
      setUploadingBanner(true);
    }

    try {
      const formData = new FormData();
      formData.append("file", file);

      if (isAvatar) {
        const result = await uploadAvatarAction(formData);
        if (!result.success || !result.data) {
          toast.error(result.error ?? "Error al subir tu foto.");
          return;
        }
        onProfileChange({
          ...profile,
          avatar_url: result.data.avatar_url,
        });
        toast.success("Foto de perfil actualizada");
      } else {
        const result = await uploadBannerAction(formData);
        if (!result.success || !result.data) {
          toast.error(result.error ?? "Error al subir la portada.");
          return;
        }
        onProfileChange({
          ...profile,
          banner_url: result.data.banner_url,
        });
        toast.success("Foto de portada actualizada");
      }

      closeCropDialog(false);
    } catch {
      toast.error(
        isAvatar
          ? "Ocurrió un error al subir tu foto."
          : "Ocurrió un error al subir la portada."
      );
    } finally {
      if (isAvatar) {
        setUploadingAvatar(false);
      } else {
        setUploadingBanner(false);
      }
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (avatarInputRef.current) {
      avatarInputRef.current.value = "";
    }
    if (!file) return;

    if (
      !ALLOWED_AVATAR_TYPES.includes(
        file.type as (typeof ALLOWED_AVATAR_TYPES)[number]
      )
    ) {
      toast.error("Formato no válido. Usa JPG, PNG, WebP o GIF.");
      return;
    }

    // Keep animated GIFs intact without re-encoding on canvas.
    if (file.type === "image/gif") {
      if (file.size > AVATAR_MAX_BYTES) {
        toast.error("La imagen debe pesar menos de 2 MB.");
        return;
      }
      await uploadCroppedFile(file, "avatar");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setCropMode("avatar");
    setCropSrc((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return objectUrl;
    });
    setCropOpen(true);
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (bannerInputRef.current) {
      bannerInputRef.current.value = "";
    }
    if (!file) return;

    if (
      !ALLOWED_AVATAR_TYPES.includes(
        file.type as (typeof ALLOWED_AVATAR_TYPES)[number]
      )
    ) {
      toast.error("Formato no válido. Usa JPG, PNG, WebP o GIF.");
      return;
    }

    // Keep animated GIFs intact without re-encoding on canvas.
    if (file.type === "image/gif") {
      if (file.size > BANNER_MAX_BYTES) {
        toast.error("La portada debe pesar menos de 4 MB.");
        return;
      }
      await uploadCroppedFile(file, "banner");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setCropMode("banner");
    setCropSrc((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return objectUrl;
    });
    setCropOpen(true);
  };

  const handleRemoveBanner = async () => {
    setRemovingBanner(true);
    try {
      const result = await removeBannerAction();
      if (!result.success) {
        toast.error(result.error ?? "No se pudo quitar la portada.");
        return;
      }
      onProfileChange({
        ...profile,
        banner_url: null,
      });
      toast.success("Portada eliminada");
    } catch {
      toast.error("Error de red al quitar la portada.");
    } finally {
      setRemovingBanner(false);
    }
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    try {
      const result = await updateProfileAction({
        username,
        display_name: displayName,
        bio,
        theme_preset: themePreset,
      });

      if (!result.success || !result.data) {
        toast.error(result.error ?? "No se pudo guardar el perfil.");
        return;
      }

      onProfileChange(result.data);
      setUsername(result.data.username ?? "");
      setDisplayName(result.data.display_name ?? "");
      setBio(result.data.bio ?? "");
      setThemePreset(result.data.theme_preset ?? "violet");
      toast.success("Perfil guardado");
    } catch {
      toast.error("Error de red al guardar el perfil.");
    } finally {
      setSaving(false);
    }
  };

  const presetList = Object.values(THEME_PRESETS);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Perfil público</CardTitle>
        <CardDescription>
          Personaliza tu foto de portada, avatar, biografía y tema gamer.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Banner + Overlapping Avatar editor */}
        <div className="space-y-3">
          <div className="relative overflow-hidden rounded-xl border">
            <div className={cn("relative h-36 w-full", activeTheme.bannerGradient)}>
              {profile.banner_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.banner_url}
                  alt="Portada de perfil"
                  className="size-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

              <div className="absolute right-3 top-3 flex items-center gap-2">
                <input
                  ref={bannerInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={handleBannerUpload}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  className="h-8 bg-black/65 text-white backdrop-blur-sm hover:bg-black/80"
                  disabled={uploadingBanner}
                  onClick={() => bannerInputRef.current?.click()}
                >
                  {uploadingBanner ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <ImagePlus className="size-3.5" />
                  )}
                  {uploadingBanner
                    ? "Subiendo..."
                    : profile.banner_url
                      ? "Cambiar portada"
                      : "Subir portada"}
                </Button>

                {profile.banner_url && (
                  <Button
                    type="button"
                    size="icon"
                    variant="secondary"
                    className="size-8 bg-black/65 text-white backdrop-blur-sm hover:bg-red-600"
                    disabled={removingBanner}
                    onClick={handleRemoveBanner}
                    aria-label="Quitar portada"
                    title="Quitar portada"
                  >
                    {removingBanner ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="size-3.5" />
                    )}
                  </Button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-3 bg-card px-4 pb-4">
              <div className="-mt-10 flex items-end gap-3">
                <Avatar
                  className={cn(
                    "size-20 border-4 border-card ring-2",
                    activeTheme.avatarRingClass
                  )}
                >
                  <AvatarImage
                    src={profile.avatar_url ?? undefined}
                    alt={displayName || username}
                  />
                  <AvatarFallback className="text-lg">
                    {getInitials(displayName || username)}
                  </AvatarFallback>
                </Avatar>

                <div className="pb-1">
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={handleAvatarUpload}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={uploadingAvatar}
                    onClick={() => avatarInputRef.current?.click()}
                  >
                    {uploadingAvatar ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Camera className="size-3.5" />
                    )}
                    {uploadingAvatar ? "Subiendo..." : "Cambiar foto"}
                  </Button>
                </div>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Portada: máx. 4 MB · Avatar: máx. 2 MB (JPG, PNG, WebP o GIF)
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="profile-display-name">Nombre / Gamertag</Label>
              <Input
                id="profile-display-name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={80}
                placeholder="Tu gamertag o nombre"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-username">Usuario público</Label>
              <div className="flex items-center rounded-lg border border-input bg-background focus-within:ring-2 focus-within:ring-ring">
                <span className="pl-3 text-sm text-muted-foreground select-none">
                  /
                </span>
                <input
                  id="profile-username"
                  className="h-9 flex-1 bg-transparent pr-3 text-sm outline-none placeholder:text-muted-foreground"
                  value={username}
                  onChange={(e) =>
                    setUsername(
                      e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, "")
                    )
                  }
                  maxLength={30}
                  required
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="profile-bio">Biografía</Label>
              <span className="text-xs text-muted-foreground">
                {bio.length}/240
              </span>
            </div>
            <Textarea
              id="profile-bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={240}
              placeholder="Streamer, creador, jugador de..."
            />
          </div>

          <div className="space-y-2">
            <Label>Estilo neón / gamer</Label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {presetList.map((preset) => {
                const isSelected = themePreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setThemePreset(preset.id)}
                    className={cn(
                      "flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs font-medium transition-all cursor-pointer",
                      isSelected
                        ? "border-primary bg-primary/10 text-foreground ring-2 ring-primary/30"
                        : "border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                    )}
                  >
                    <span
                      className={cn("size-4 shrink-0 rounded-full", preset.swatch)}
                    />
                    <span className="truncate">{preset.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" disabled={saving}>
              {saving ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Save className="size-4" />
              )}
              Guardar cambios
            </Button>
          </div>
        </form>
      </CardContent>

      <ImageCropDialog
        open={cropOpen}
        onOpenChange={closeCropDialog}
        imageSrc={cropSrc}
        mode={cropMode}
        uploading={cropMode === "avatar" ? uploadingAvatar : uploadingBanner}
        onConfirm={(file) => uploadCroppedFile(file, cropMode)}
      />
    </Card>
  );
}
