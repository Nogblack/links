import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Iniciar sesión",
};

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Buenos días";
  if (hour < 19) return "Buenas tardes";
  return "Buenas noches";
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const greeting = getGreeting();

  return (
    <main className="grid min-h-screen w-full lg:grid-cols-2">
      {/* Left decorative gradient wave panel */}
      <section className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-white dark:bg-zinc-950 lg:flex">
        {/* Background gradient & layered organic SVG waves */}
        <svg
          viewBox="0 0 720 900"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 size-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0095ff" />
              <stop offset="48%" stopColor="#5b5af7" />
              <stop offset="100%" stopColor="#c04bf7" />
            </linearGradient>
            <linearGradient id="waveGrad1" x1="0%" y1="0%" x2="100%" y2="80%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#e879f9" stopOpacity="0.65" />
            </linearGradient>
            <linearGradient id="waveGrad2" x1="0%" y1="20%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2563eb" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#a855f7" stopOpacity="0.75" />
            </linearGradient>
            <linearGradient id="orbGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00b4ff" />
              <stop offset="100%" stopColor="#c04bf7" />
            </linearGradient>
            <linearGradient id="orbGrad2" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1d4ed8" />
              <stop offset="100%" stopColor="#d946ef" />
            </linearGradient>
          </defs>

          {/* Main colorful canvas */}
          <rect width="720" height="900" fill="url(#bgGrad)" />

          {/* Top subtle translucent wave */}
          <path
            d="M0,190 C140,260 220,90 380,140 C520,185 610,70 720,0 L720,0 L0,0 Z"
            fill="url(#waveGrad1)"
          />

          {/* Center-right sweeping organic blob */}
          <path
            d="M0,490 C110,360 155,210 315,235 C475,260 565,180 655,300 C720,390 660,570 530,625 C390,685 180,750 0,620 Z"
            fill="url(#waveGrad2)"
          />

          {/* Soft translucent pink ribbon */}
          <path
            d="M0,250 C140,220 180,430 310,490 C440,550 560,400 720,450 L720,760 C550,620 420,730 280,680 C150,635 80,690 0,640 Z"
            fill="#e879f9"
            fillOpacity="0.28"
          />

          {/* Floating gradient spheres */}
          <circle cx="295" cy="235" r="56" fill="url(#orbGrad1)" />
          <circle cx="228" cy="642" r="76" fill="url(#orbGrad2)" />
          <circle cx="622" cy="705" r="34" fill="url(#orbGrad1)" opacity="0.9" />

          {/* Bottom white curved cutout */}
          <path
            d="M0,610 C75,650 110,775 245,765 C370,755 435,695 555,730 C645,755 685,825 720,900 L0,900 Z"
            className="fill-white dark:fill-zinc-950"
          />
        </svg>

        {/* Centered welcome copy */}
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-12 pb-20 text-center text-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt="NB Logo"
            className="mb-6 size-24 rounded-full object-cover ring-4 ring-white/30 shadow-2xl"
          />
          <h1 className="text-4xl font-semibold tracking-tight drop-shadow-sm xl:text-5xl">
            Bienvenido
          </h1>
          <p className="mt-3 text-sm font-light tracking-wide text-white/90 xl:text-base">
            Inicia sesión para administrar tus enlaces
          </p>
        </div>

        {/* Bottom brand link */}
        <div className="relative z-10 pb-8 text-center">
          <Link
            href="/"
            className="text-xs font-semibold uppercase tracking-[0.28em] text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
          >
            ENLACEBIO
          </Link>
        </div>
      </section>

      {/* Right clean login panel */}
      <section className="flex min-h-screen flex-col items-center justify-center bg-white px-6 py-12 dark:bg-zinc-950 sm:px-12">
        <div className="w-full max-w-sm">
          {/* Greeting */}
          <div className="mb-10">
            <p className="text-2xl font-normal text-zinc-600 dark:text-zinc-400">
              ¡Hola!
            </p>
            <p className="text-2xl font-bold text-[#a855f7] dark:text-[#c084fc]">
              {greeting}
            </p>
          </div>

          {/* Section title */}
          <h2 className="mb-8 text-center text-lg font-medium text-zinc-700 dark:text-zinc-200">
            <span className="font-semibold text-[#a855f7] dark:text-[#c084fc]">
              Inicia sesión
            </span>{" "}
            en tu cuenta
          </h2>

          <LoginForm initialError={error} />

          <div className="mt-8 text-center">
            <Link
              href="/"
              className="text-xs text-zinc-500 transition-colors hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
            >
              ← Volver a mi página de enlaces
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
