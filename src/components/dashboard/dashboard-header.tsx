"use client";

import Link from "next/link";
import { Check, Copy, ExternalLink, LogOut } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";
import { signOutAction } from "@/app/dashboard/actions";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";

interface DashboardHeaderProps {
  username: string;
}

export function DashboardHeader({ username }: DashboardHeaderProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopyLink = async () => {
    const publicUrl = `${window.location.origin}/`;
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      toast.success("Enlace público copiado al portapapeles");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("No se pudo copiar el enlace");
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5 text-base font-bold tracking-tight"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt="EnlaceBio logo"
            className="size-9 rounded-full object-cover ring-2 ring-primary/40 shadow-sm"
          />
          <span className="hidden sm:inline">EnlaceBio</span>
        </Link>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopyLink}
            className="hidden sm:inline-flex"
          >
            {copied ? (
              <Check className="size-3.5 text-emerald-500" />
            ) : (
              <Copy className="size-3.5" />
            )}
            /{username}
          </Button>

          <Button asChild variant="secondary" size="sm">
            <Link href="/" target="_blank" rel="noopener noreferrer">
              <ExternalLink className="size-3.5" />
              <span className="hidden sm:inline">Ver página</span>
            </Link>
          </Button>

          <ThemeToggle />

          <form action={signOutAction}>
            <Button
              type="submit"
              variant="ghost"
              size="icon"
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
            >
              <LogOut className="size-4" />
            </Button>
          </form>
        </div>
      </div>
    </header>
  );
}
