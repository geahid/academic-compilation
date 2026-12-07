import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  const sb = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list: { name: string; value: string; options: any }[]) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  const { data: { user } } = await sb.auth.getUser();
  if (req.nextUrl.pathname !== "/admin/login") {
    const admin = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    let why = "";
    if (!admin) why = "ADMIN_EMAIL is empty. Save .env.local, then restart npm run dev.";
    else if (!user) why = "Not signed in (no session found).";
    else if (user.email?.toLowerCase() !== admin) why = "Signed in, but this account's email does not match ADMIN_EMAIL.";
    if (why) return NextResponse.redirect(new URL("/admin/login?error=" + encodeURIComponent(why), req.url));
  }
  return res;
}
export const config = { matcher: ["/admin/:path*"] };