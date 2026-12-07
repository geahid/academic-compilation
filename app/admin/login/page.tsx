import { redirect } from "next/navigation";
import { supabase } from "@/lib/supabase";

async function login(f: FormData) {
  "use server";
  const { data, error } = await supabase().auth.signInWithPassword({
    email: String(f.get("email")).trim().toLowerCase(),
    password: String(f.get("password")),
  });
  if (error) redirect("/admin/login?error=" + encodeURIComponent(error.message));
  if (data.user?.email !== process.env.ADMIN_EMAIL)
    redirect("/admin/login?error=" + encodeURIComponent("Signed in, but ADMIN_EMAIL in .env.local does not match this account."));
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