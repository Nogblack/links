"use client";

import * as React from "react";
import Cropper, { type Area } from "react-easy-crop";
import { Loader2, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { getCroppedImageFile } from "@/lib/crop-image";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export type CropMode = "avatar" | "banner";

interface ImageCropDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  imageSrc: string | null;
  mode: CropMode;
  uploading: boolean;
  onConfirm: (croppedFile: File) => Promise<void>;
}

export function ImageCropDialog({
  open,
  onOpenChange,
  imageSrc,
  mode,
  uploading,
  onConfirm,
}: ImageCropDialogProps) {
  const [crop, setCrop] = React.useState({ x: 0, y: 0 });
  const [zoom, setZoom] = React.useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = React.useState<Area | null>(
    null
  );
  const [processing, setProcessing] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setCroppedAreaPixels(null);
    }
  }, [open, imageSrc, mode]);

  const handleCropComplete = React.useCallback(
    (_croppedArea: Area, pixels: Area) => {
      setCroppedAreaPixels(pixels);
    },
    []
  );

  const handleReset = () => {
    setCrop({ x: 0, y: 0 });
    setZoom(1);
  };

  const handleApply = async () => {
    if (!imageSrc || !croppedAreaPixels) return;
    setProcessing(true);
    try {
      const isAvatar = mode === "avatar";
      const file = await getCroppedImageFile(imageSrc, croppedAreaPixels, {
        fileName: isAvatar ? "avatar.webp" : "banner.webp",
        mimeType: "image/webp",
        quality: 0.9,
        maxWidth: isAvatar ? 600 : 1400,
      });
      await onConfirm(file);
    } finally {
      setProcessing(false);
    }
  };

  const isBusy = processing || uploading;
  const isAvatar = mode === "avatar";

  return (
    <Dialog open={open} onOpenChange={(next) => !isBusy && onOpenChange(next)}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>
            {isAvatar ? "Ajustar foto de perfil" : "Ajustar foto de portada"}
          </DialogTitle>
          <DialogDescription>
            Arrastra la imagen para encuadrarla y usa el zoom para ajustar el
            recorte.
          </DialogDescription>
        </DialogHeader>

        <div className="relative h-72 w-full overflow-hidden rounded-xl bg-zinc-950 sm:h-80">
          {imageSrc && (
            <Cropper
              image={imageSrc}
              crop={crop}
              zoom={zoom}
              aspect={isAvatar ? 1 : 2.8 / 1}
              cropShape={isAvatar ? "round" : "rect"}
              showGrid={!isAvatar}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={handleCropComplete}
            />
          )}
        </div>

        <div className="flex items-center gap-3 pt-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 shrink-0"
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.15).toFixed(2))))}
            aria-label="Alejar"
            disabled={isBusy}
          >
            <ZoomOut className="size-4" />
          </Button>

          <input
            type="range"
            min={1}
            max={3}
            step={0.01}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            aria-label="Zoom"
            disabled={isBusy}
            className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-muted accent-primary"
          />

          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 shrink-0"
            onClick={() => setZoom((z) => Math.min(3, Number((z + 0.15).toFixed(2))))}
            aria-label="Acercar"
            disabled={isBusy}
          >
            <ZoomIn className="size-4" />
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleReset}
            disabled={isBusy}
            className="shrink-0"
          >
            <RotateCcw className="size-3.5" />
            Restablecer
          </Button>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={isBusy}
            onClick={() => onOpenChange(false)}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            disabled={isBusy || !croppedAreaPixels}
            onClick={handleApply}
          >
            {isBusy && <Loader2 className="size-4 animate-spin" />}
            Recortar y subir
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
