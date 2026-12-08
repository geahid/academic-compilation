import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export function supabase() {
  const jar = cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (list: { name: string; value: string; options: any }[]) => { try { list.forEach(({ name, value, options }) => jar.set(name, value, options)); } catch {} },
    },
  });
}
export const fileUrl = (path: string) =>
  `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/academic-files/${path}`;
export const adminEmail = () => (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
export const isAdmin = (email?: string | null) =>
  !!email && !!adminEmail() && email.trim().toLowerCase() === adminEmail();