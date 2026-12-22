"use client";

import * as React from "react";
import { Camera, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import {
  updateProfileAction,
  uploadAvatarAction,
} from "@/app/dashboard/actions";
import {
  ALLOWED_AVATAR_TYPES,
  AVATAR_MAX_BYTES,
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

interface ProfileEditorProps {
  profile: Profile;
  onProfileChange: (next: Profile) => void;
}

export function ProfileEditor({ profile, onProfileChange }: ProfileEditorProps) {
  const [username, setUsername] = React.useState(profile.username);
  const [displayName, setDisplayName] = React.useState(profile.display_name);
  const [bio, setBio] = React.useState(profile.bio);
  const [themePreset, setThemePreset] = React.useState<ThemePreset>(
    profile.theme_preset
  );
  const [saving, setSaving] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (
      !ALLOWED_AVATAR_TYPES.includes(
        file.type as (typeof ALLOWED_AVATAR_TYPES)[number]
      )
    ) {
      toast.error("Formato no válido. Usa JPG, PNG, WebP o GIF.");
      return;
    }

    if (file.size > AVATAR_MAX_BYTES) {
      toast.error("La imagen debe pesar menos de 2 MB.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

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
    } catch {
      toast.error("Ocurrió un error al subir tu foto.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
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
      setUsername(result.data.username);
      setDisplayName(result.data.display_name);
      setBio(result.data.bio);
      setThemePreset(result.data.theme_preset);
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
          Personaliza cómo te ven los visitantes en tu página pública.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <Avatar className="size-20 ring-2 ring-border">
            <AvatarImage
              src={profile.avatar_url ?? undefined}
              alt={displayName || username}
            />
            <AvatarFallback className="text-lg">
              {getInitials(displayName || username)}
            </AvatarFallback>
          </Avatar>

          <div className="space-y-1.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={handleAvatarUpload}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
            >
              {uploading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Camera className="size-4" />
              )}
              {uploading ? "Subiendo..." : "Cambiar foto"}
            </Button>
            <p className="text-xs text-muted-foreground">
              JPG, PNG, WebP o GIF. Máximo 2 MB.
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="profile-display-name">Nombre visible</Label>
              <Input
                id="profile-display-name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={80}
                placeholder="Tu nombre"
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
              placeholder="Cuéntale a tus visitantes quién eres o qué haces..."
            />
          </div>

          <div className="space-y-2">
            <Label>Tema visual de tu página</Label>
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
    </Card>
  );
}
