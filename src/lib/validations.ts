import { z } from "zod";
import { RESERVED_USERNAMES } from "@/lib/constants";
import { normalizeUrl } from "@/lib/utils";

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "El usuario debe tener al menos 3 caracteres.")
  .max(30, "El usuario no puede superar los 30 caracteres.")
  .regex(
    /^[a-z0-9][a-z0-9_-]{2,29}$/,
    "Solo letras minúsculas, números, guiones y guion bajo."
  )
  .refine(
    (val) => !RESERVED_USERNAMES.has(val),
    "Este nombre de usuario está reservado."
  );

export const profileSchema = z.object({
  username: usernameSchema,
  display_name: z
    .string()
    .trim()
    .min(1, "El nombre es obligatorio.")
    .max(80, "El nombre no puede superar los 80 caracteres."),
  bio: z
    .string()
    .trim()
    .max(240, "La biografía no puede superar los 240 caracteres."),
  theme_preset: z.enum(["violet", "emerald", "sunset", "ocean", "mono"]),
});

export const linkSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "El título es obligatorio.")
    .max(80, "El título no puede superar los 80 caracteres."),
  url: z
    .string()
    .trim()
    .min(1, "La URL es obligatoria.")
    .transform((val) => normalizeUrl(val))
    .refine((val) => {
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    }, "Ingresa una URL válida (ej. https://tusitio.com)."),
  is_active: z.boolean().default(true),
});

export const reorderLinksSchema = z.object({
  orderedIds: z.array(z.string().uuid()).min(1),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Ingresa un correo válido."),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres."),
});

export const signupSchema = z.object({
  username: usernameSchema,
  displayName: z
    .string()
    .trim()
    .min(1, "Tu nombre es obligatorio.")
    .max(80, "Tu nombre no puede superar los 80 caracteres."),
  email: z.string().trim().email("Ingresa un correo válido."),
  password: z
    .string()
    .min(6, "La contraseña debe tener al menos 6 caracteres.")
    .max(72, "La contraseña es demasiado larga."),
});

export const uuidSchema = z.string().uuid();
