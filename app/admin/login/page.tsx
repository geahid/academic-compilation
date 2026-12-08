import { redirect } from "next/navigation";
import { supabase, adminEmail, isAdmin } from "@/lib/supabase";

async function login(f: FormData) {
  "use server";
  const { data, error } = await supabase().auth.signInWithPassword({
    email: String(f.get("email")).trim().toLowerCase(),
    password: String(f.get("password")),
  });
  if (error) redirect("/admin/login?error=" + encodeURIComponent(error.message));
  if (!adminEmail())
    redirect("/admin/login?error=" + encodeURIComponent("ADMIN_EMAIL is not set on this deployment. Add it in Vercel, redeploy, and open the newest deployment."));
  if (!isAdmin(data.user?.email))
    redirect("/admin/login?error=" + encodeURIComponent("Signed in, but this account is not the admin account."));
  redirect("/admin");
}

export default function Login({ searchParams }: { searchParams: { error?: string } }) {
  return (
    <main className="admin min-h-screen grid place-items-center px-6">
      <form action={login} className="w-full max-w-sm">
        <h1 className="font-display font-extrabold text-5xl mb-8">Admin sign in</h1>
        <label>Email<input name="email" type="email" required autoComplete="email" /></label>
        <label>Password<input name="password" type="password" required autoComplete="current-password" /></label>
        {searchParams.error && <p role="alert" className="mb-4 text-amber">{searchParams.error}</p>}
        <button className="fill-btn border border-amber px-6 py-3 font-display font-semibold">Sign in</button>
      </form>
    </main>
  );
}