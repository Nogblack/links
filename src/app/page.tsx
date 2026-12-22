import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  GripVertical,
  Link2,
  Moon,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";

const FEATURES = [
  {
    icon: GripVertical,
    title: "Orden con Drag & Drop",
    description:
      "Arrastra y suelta tus enlaces para priorizar lo más importante al instante.",
  },
  {
    icon: BarChart3,
    title: "Contador de clicks real",
    description:
      "Redirección en servidor con incremento atómico en PostgreSQL para métricas confiables.",
  },
  {
    icon: ShieldCheck,
    title: "Seguridad con RLS",
    description:
      "Autenticación con Supabase Auth y Row Level Security en cada tabla y bucket.",
  },
  {
    icon: Moon,
    title: "Dark mode y temas",
    description:
      "Diseño responsivo con modo oscuro automático y paletas listas para personalizar.",
  },
];

const DEMO_LINKS = [
  { label: "Portafolio personal", clicks: "1,248" },
  { label: "Canal de YouTube", clicks: "894" },
  { label: "Proyectos en GitHub", clicks: "612" },
  { label: "Agenda una llamada", clicks: "319" },
];

export default async function HomePage() {
  let isLoggedIn = false;

  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    isLoggedIn = Boolean(user);
  }

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-background">
      {/* Subtle gradient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] bg-gradient-to-b from-violet-100/80 via-fuchsia-50/40 to-transparent dark:from-violet-950/45 dark:via-fuchsia-950/15 dark:to-transparent"
      />

      <header className="sticky top-0 z-20 border-b border-border/60 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-base font-bold tracking-tight"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
              <Link2 className="size-4" />
            </span>
            EnlaceBio
          </Link>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            {isLoggedIn ? (
              <Button asChild size="sm">
                <Link href="/dashboard">
                  Ir al panel
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm">
                  <Link href="/login">Iniciar sesión</Link>
                </Button>
                <Button asChild size="sm">
                  <Link href="/signup">Crear cuenta</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:py-24">
          <div className="space-y-6 lg:col-span-7">
            <Badge variant="secondary" className="gap-1.5 px-3 py-1">
              <Sparkles className="size-3.5 text-primary" />
              Next.js 15 + Supabase + shadcn/ui
            </Badge>

            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Todos tus enlaces en{" "}
              <span className="bg-gradient-to-r from-violet-600 to-fuchsia-500 bg-clip-text text-transparent dark:from-violet-400 dark:to-fuchsia-400">
                un solo lugar
              </span>
            </h1>

            <p className="max-w-xl text-base text-muted-foreground sm:text-lg">
              Crea tu página pública personalizada en{" "}
              <code className="rounded bg-muted px-1.5 py-0.5 text-sm font-medium text-foreground">
                /tu-usuario
              </code>
              , sube tu foto de perfil, ordena tus links con drag & drop y mide
              cada click en tiempo real.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button asChild size="lg">
                <Link href={isLoggedIn ? "/dashboard" : "/signup"}>
                  {isLoggedIn ? "Abrir mi panel" : "Crear mi página gratis"}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              {!isLoggedIn && (
                <Button asChild variant="outline" size="lg">
                  <Link href="/login">Ya tengo cuenta</Link>
                </Button>
              )}
            </div>
          </div>

          {/* Interactive-style visual mockup */}
          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <div className="w-full max-w-[320px] rounded-[2rem] border bg-card p-6 shadow-2xl ring-1 ring-border/50">
              <div className="flex flex-col items-center text-center">
                <div className="flex size-20 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-2xl font-bold text-white shadow-lg ring-4 ring-violet-500/20">
                  AR
                </div>
                <h2 className="mt-4 text-lg font-bold">Alex Rivera</h2>
                <p className="text-xs text-muted-foreground">@alexrivera</p>
                <p className="mt-2 text-xs text-muted-foreground">
                  Desarrollador full-stack compartiendo proyectos, guías y
                  recursos cada semana.
                </p>
              </div>

              <div className="mt-5 space-y-2.5">
                {DEMO_LINKS.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between rounded-xl border border-violet-200/70 bg-violet-50/50 px-4 py-3 text-sm font-medium transition-colors hover:border-violet-400 dark:border-violet-500/25 dark:bg-violet-950/30"
                  >
                    <span>{item.label}</span>
                    <span className="text-xs font-normal text-muted-foreground">
                      {item.clicks} clicks
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-border/60 bg-muted/30 py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map(({ icon: Icon, title, description }) => (
                <div
                  key={title}
                  className="rounded-xl border bg-card p-5 shadow-xs transition-shadow hover:shadow-md"
                >
                  <div className="mb-3 flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/60 py-6 text-center text-xs text-muted-foreground">
        EnlaceBio — Construido con Next.js 15, Tailwind CSS, shadcn/ui y
        Supabase.
      </footer>
    </div>
  );
}
