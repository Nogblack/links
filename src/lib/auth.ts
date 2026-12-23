import type { User } from "@supabase/supabase-js";

export function isAllowedAdmin(user: User | null): boolean {
  if (!user) return false;
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!adminEmail) return true;
  return user.email?.toLowerCase() === adminEmail;
}
