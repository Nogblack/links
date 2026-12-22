import type { Metadata } from "next";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Iniciar sesión",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <Card className="w-full max-w-md border-border/70 shadow-lg">
      <CardHeader className="space-y-1 text-center">
        <CardTitle className="text-2xl font-bold">Bienvenido de vuelta</CardTitle>
        <CardDescription>
          Inicia sesión para editar tu perfil y administrar tus enlaces.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <LoginForm initialError={error} />
      </CardContent>
    </Card>
  );
}
