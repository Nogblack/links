"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { loginSchema } from "@/lib/validations";

const REMEMBER_EMAIL_KEY = "enlacebio_remember_email";

export function LoginForm({ initialError }: { initialError?: string }) {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [remember, setRemember] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    try {
      const savedEmail = localStorage.getItem(REMEMBER_EMAIL_KEY);
      if (savedEmail) {
        setEmail(savedEmail);
        setRemember(true);
      }
    } catch {
      // Ignore storage access errors.
    }
  }, []);

  React.useEffect(() => {
    if (initialError === "auth_callback_failed") {
      toast.error("No se pudo completar la autenticación. Intenta de nuevo.");
    } else if (initialError === "unauthorized") {
      toast.error("Esta cuenta no tiene permiso para editar el panel.");
    }
  }, [initialError]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Revisa tus datos.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: parsed.data.email,
        password: parsed.data.password,
      });

      if (error) {
        toast.error("Credenciales inválidas.", {
          description: "Verifica tu correo y contraseña e intenta de nuevo.",
        });
        return;
      }

      try {
        if (remember) {
          localStorage.setItem(REMEMBER_EMAIL_KEY, parsed.data.email);
        } else {
          localStorage.removeItem(REMEMBER_EMAIL_KEY);
        }
      } catch {
        // Ignore storage access errors.
      }

      toast.success("Sesión iniciada");
      router.push("/dashboard");
      router.refresh();
    } catch {
      toast.error("No se pudo iniciar sesión. Intenta más tarde.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-1">
        <label htmlFor="email" className="sr-only">
          Correo electrónico
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="Correo electrónico"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full bg-transparent py-2.5 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-zinc-100 dark:placeholder:text-zinc-500"
        />
        <div className="h-[2px] w-full rounded-full bg-gradient-to-r from-[#a855f7] via-[#6366f1] to-[#0095ff]" />
      </div>

      <div className="space-y-1">
        <label htmlFor="password" className="sr-only">
          Contraseña
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          placeholder="Contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="w-full bg-transparent py-2.5 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-zinc-100 dark:placeholder:text-zinc-500"
        />
        <div className="h-[2px] w-full rounded-full bg-gradient-to-r from-[#a855f7] via-[#6366f1] to-[#0095ff]" />
      </div>

      <div className="flex items-center justify-between pt-1">
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-zinc-600 select-none dark:text-zinc-400">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="size-3.5 rounded border-zinc-300 accent-[#7c3aed]"
          />
          Recordar correo
        </label>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-[4px] bg-gradient-to-r from-[#0095ff] via-[#5b5af7] to-[#b24bf3] text-sm font-semibold uppercase tracking-widest text-white shadow-md transition-all hover:opacity-95 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7c3aed] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading && <Loader2 className="size-4 animate-spin" />}
        Entrar
      </button>
    </form>
  );
}
