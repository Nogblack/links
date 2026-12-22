"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  createLinkAction,
  updateLinkAction,
} from "@/app/dashboard/actions";
import type { LinkItem } from "@/types/database";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

interface LinkFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingLink: LinkItem | null;
  onSaved: (link: LinkItem, isEdit: boolean) => void;
}

export function LinkFormDialog({
  open,
  onOpenChange,
  editingLink,
  onSaved,
}: LinkFormDialogProps) {
  const [title, setTitle] = React.useState("");
  const [url, setUrl] = React.useState("");
  const [isActive, setIsActive] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      setTitle(editingLink?.title ?? "");
      setUrl(editingLink?.url ?? "");
      setIsActive(editingLink?.is_active ?? true);
    }
  }, [open, editingLink]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { title, url, is_active: isActive };
      const result = editingLink
        ? await updateLinkAction(editingLink.id, payload)
        : await createLinkAction(payload);

      if (!result.success || !result.data) {
        toast.error(result.error ?? "No se pudo guardar el enlace.");
        return;
      }

      onSaved(result.data, Boolean(editingLink));
      toast.success(editingLink ? "Enlace actualizado" : "Enlace agregado");
      onOpenChange(false);
    } catch {
      toast.error("Ocurrió un error al guardar el enlace.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {editingLink ? "Editar enlace" : "Agregar nuevo enlace"}
          </DialogTitle>
          <DialogDescription>
            {editingLink
              ? "Actualiza el título, la dirección o su visibilidad."
              : "Añade un enlace para mostrarlo en tu página pública."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="link-title">Título</Label>
            <Input
              id="link-title"
              placeholder="Ej. Mi portafolio en GitHub"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={80}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="link-url">URL de destino</Label>
            <Input
              id="link-url"
              placeholder="https://github.com/tu-usuario"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              required
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border border-border/70 px-3.5 py-2.5">
            <div>
              <Label htmlFor="link-active" className="text-sm font-medium">
                Visible en tu página
              </Label>
              <p className="text-xs text-muted-foreground">
                Desactívalo si deseas ocultarlo temporalmente.
              </p>
            </div>
            <Switch
              id="link-active"
              checked={isActive}
              onCheckedChange={setIsActive}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="size-4 animate-spin" />}
              {editingLink ? "Guardar cambios" : "Crear enlace"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
