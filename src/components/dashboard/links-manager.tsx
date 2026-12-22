"use client";

import * as React from "react";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Link2, Plus } from "lucide-react";
import { toast } from "sonner";
import {
  deleteLinkAction,
  reorderLinksAction,
  toggleLinkActiveAction,
} from "@/app/dashboard/actions";
import type { LinkItem } from "@/types/database";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LinkFormDialog } from "@/components/dashboard/link-form-dialog";
import { SortableLinkItem } from "@/components/dashboard/sortable-link-item";

interface LinksManagerProps {
  links: LinkItem[];
  onLinksChange: (next: LinkItem[]) => void;
}

export function LinksManager({ links, onLinksChange }: LinksManagerProps) {
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingLink, setEditingLink] = React.useState<LinkItem | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleOpenCreate = () => {
    setEditingLink(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (link: LinkItem) => {
    setEditingLink(link);
    setDialogOpen(true);
  };

  const handleSaved = (saved: LinkItem, isEdit: boolean) => {
    if (isEdit) {
      onLinksChange(
        links.map((item) => (item.id === saved.id ? saved : item))
      );
    } else {
      onLinksChange([...links, saved]);
    }
  };

  const handleToggleActive = async (linkId: string, nextValue: boolean) => {
    const previous = links;
    onLinksChange(
      links.map((item) =>
        item.id === linkId ? { ...item, is_active: nextValue } : item
      )
    );

    const result = await toggleLinkActiveAction(linkId, nextValue);
    if (!result.success) {
      onLinksChange(previous);
      toast.error(result.error ?? "No se pudo actualizar el enlace.");
    }
  };

  const handleDelete = async (linkId: string) => {
    const previous = links;
    onLinksChange(links.filter((item) => item.id !== linkId));

    const result = await deleteLinkAction(linkId);
    if (!result.success) {
      onLinksChange(previous);
      toast.error(result.error ?? "No se pudo eliminar el enlace.");
      return;
    }

    toast.success("Enlace eliminado");
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = links.findIndex((item) => item.id === active.id);
    const newIndex = links.findIndex((item) => item.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const previous = links;
    const reordered = arrayMove(links, oldIndex, newIndex).map((item, idx) => ({
      ...item,
      position: idx,
    }));

    onLinksChange(reordered);

    const result = await reorderLinksAction(reordered.map((item) => item.id));
    if (!result.success) {
      onLinksChange(previous);
      toast.error(result.error ?? "No se pudo guardar el nuevo orden.");
      return;
    }

    toast.success("Orden actualizado");
  };

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
          <div>
            <CardTitle>Tus enlaces</CardTitle>
            <CardDescription>
              Arrastra desde el ícono izquierdo para cambiar el orden.
            </CardDescription>
          </div>
          <Button type="button" onClick={handleOpenCreate} size="sm">
            <Plus className="size-4" />
            Nuevo enlace
          </Button>
        </CardHeader>

        <CardContent>
          {links.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-12 text-center">
              <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <Link2 className="size-5" />
              </div>
              <p className="text-sm font-medium">Aún no tienes enlaces</p>
              <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                Agrega tu sitio web, redes sociales o portafolio para comenzar a
                compartir tu página.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={handleOpenCreate}
              >
                <Plus className="size-4" />
                Agregar primer enlace
              </Button>
            </div>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={links.map((item) => item.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-2.5">
                  {links.map((link) => (
                    <SortableLinkItem
                      key={link.id}
                      link={link}
                      onEdit={handleOpenEdit}
                      onDelete={handleDelete}
                      onToggleActive={handleToggleActive}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}
        </CardContent>
      </Card>

      <LinkFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editingLink={editingLink}
        onSaved={handleSaved}
      />
    </>
  );
}
