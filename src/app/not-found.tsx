import Link from "next/link";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <Compass className="size-7" />
      </div>
      <h1 className="text-3xl font-bold tracking-tight">Página no encontrada</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        La ruta que buscas no existe o fue movida. Revisa el enlace o vuelve al
        inicio.
      </p>
      <Button asChild className="mt-6">
        <Link href="/">Volver al inicio</Link>
      </Button>
    </main>
  );
}
