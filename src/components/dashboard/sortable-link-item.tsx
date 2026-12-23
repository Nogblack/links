"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  BarChart3,
  ExternalLink,
  GripVertical,
  Pencil,
  Trash2,
} from "lucide-react";
import { cn, formatClickCount, getHostname } from "@/lib/utils";
import type { LinkItem } from "@/types/database";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SocialIcon } from "@/components/social-icon";
import { Switch } from "@/components/ui/switch";

interface SortableLinkItemProps {
  link: LinkItem;
  onEdit: (link: LinkItem) => void;
  onDelete: (linkId: string) => void;
  onToggleActive: (linkId: string, nextValue: boolean) => void;
}

export function SortableLinkItem({
  link,
  onEdit,
  onDelete,
  onToggleActive,
}: SortableLinkItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: link.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group flex items-center gap-3 rounded-xl border bg-card p-3.5 shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-md",
        isDragging &&
          "z-20 scale-[1.03] border-primary bg-card shadow-[0_0_28px_rgba(139,92,246,0.45)] ring-2 ring-primary/50 opacity-95",
        !link.is_active && "opacity-65"
      )}
    >
      <button
        type="button"
        aria-label="Arrastrar para reordenar"
        className="flex size-8 shrink-0 cursor-grab items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground active:cursor-grabbing"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="size-4" />
      </button>

      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-muted/40 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3">
        <SocialIcon url={link.url} className="size-4" />
      </div>

      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate text-sm font-semibold">{link.title}</p>
          <Badge variant="secondary" className="gap-1 text-[11px] font-medium">
            <BarChart3 className="size-3" />
            {formatClickCount(link.clicks)}{" "}
            {link.clicks === 1 ? "click" : "clicks"}
          </Badge>
        </div>

        <a
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex max-w-full items-center gap-1 truncate text-xs text-muted-foreground transition-colors hover:text-primary"
        >
          <span className="truncate">{getHostname(link.url)}</span>
          <ExternalLink className="size-3 shrink-0" />
        </a>
      </div>

      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <Switch
          checked={link.is_active}
          onCheckedChange={(checked) => onToggleActive(link.id, checked)}
          aria-label={link.is_active ? "Ocultar enlace" : "Mostrar enlace"}
        />

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => onEdit(link)}
          aria-label="Editar enlace"
        >
          <Pencil className="size-4" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => onDelete(link.id)}
          aria-label="Eliminar enlace"
          className="text-muted-foreground hover:text-destructive"
        >
          <Trash2 className="size-4" />
        </Button>
      </div>
    </div>
  );
}
