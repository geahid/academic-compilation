import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Uploader from "@/components/Uploader";

export const dynamic = "force-dynamic";
const CATS: Record<string, string> = { activity: "Hands-on activity", quiz: "Quiz", project: "Project", portfolio: "Portfolio", case_study: "Case study" };

async function guard() {
  const sb = supabase();
  const { data: { user } } = await sb.auth.getUser();
  if (user?.email !== process.env.ADMIN_EMAIL) throw new Error("Not authorized");
  return sb;
}
async function save(f: FormData) {
  "use server";
  const sb = await guard();
  const s = (k: string) => String(f.get(k) ?? "").trim();
  const id = s("id");
  if (!s("title") || !CATS[s("category")]) throw new Error("Title and category are required.");
  const row = {
    category: s("category"), title: s("title"), description: s("description"),
    number: s("number") ? Number(s("number")) : null, completed_on: s("completed_on") || null,
    links: s("links").split("\n").map((x) => x.trim()).filter(Boolean),
    files: JSON.parse(s("files") || "[]"),
    details: { tech: s("tech"), problem: s("problem"), objectives: s("objectives"), method: s("method"), findings: s("findings"), conclusion: s("conclusion") },
    published: f.get("published") === "on", featured: f.get("featured") === "on", updated_at: new Date().toISOString(),
  };
  const { error } = id ? await sb.from("entries").update(row).eq("id", id) : await sb.from("entries").insert(row);
  if (error) throw new Error(error.message);
  revalidatePath("/"); redirect("/admin");
}
async function remove(f: FormData) {
  "use server";
  const sb = await guard();
  await sb.from("entries").delete().eq("id", String(f.get("id")));
  revalidatePath("/"); redirect("/admin");
}
async function signOut() { "use server"; await supabase().auth.signOut(); redirect("/admin/login"); }

export default async function Admin({ searchParams }: { searchParams: { edit?: string } }) {
  const sb = await guard();
  const { data } = await sb.from("entries").select("*").order("updated_at", { ascending: false });
  const rows = data ?? [];
  const cur = rows.find((r) => r.id === searchParams.edit);
  const d = cur?.details ?? {};
  const count = (c: string) => rows.filter((r) => r.category === c).length;

  return (
    <main className="admin px-6 md:px-14 py-12 max-w-6xl">
      <header className="flex items-end justify-between mb-10">
        <h1 className="font-display font-extrabold text-5xl">Dashboard</h1>
        <div className="flex gap-6"><a href="/" className="underline">View site</a><form action={signOut}><button className="underline">Sign out</button></form></div>
      </header>
      <p className="mb-10">{Object.entries(CATS).map(([k, v]) => `${v}: ${count(k)}`).join("   ")}</p>

      <form action={save} key={cur?.id ?? "new"} className="grid md:grid-cols-2 gap-x-8 mb-16">
        <h2 className="md:col-span-2 font-display font-bold text-3xl mb-4">{cur ? "Edit entry" : "New entry"}</h2>
        <input type="hidden" name="id" defaultValue={cur?.id ?? ""} />
        <label>Title<input name="title" required defaultValue={cur?.title} /></label>
        <label>Category<select name="category" defaultValue={cur?.category ?? "activity"}>{Object.entries(CATS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label>Week or number (case studies use 1 to 5)<input name="number" type="number" min={1} max={99} defaultValue={cur?.number ?? ""} /></label>
        <label>Date completed<input name="completed_on" type="date" defaultValue={cur?.completed_on ?? ""} /></label>
        <label className="md:col-span-2">Description<textarea name="description" rows={4} defaultValue={cur?.description} /></label>
        <label className="md:col-span-2">External links, one per line<textarea name="links" rows={3} defaultValue={(cur?.links ?? []).join("\n")} /></label>
        <label className="md:col-span-2">Technologies used<input name="tech" defaultValue={d.tech} /></label>
        {(["problem", "objectives", "method", "findings", "conclusion"] as const).map((k) => (
          <label key={k} className="md:col-span-2 capitalize">{k === "method" ? "Methodology or approach" : k}<textarea name={k} rows={3} defaultValue={d[k]} /></label>))}
        <div className="md:col-span-2"><Uploader initial={cur?.files ?? []} /></div>
        <label><input type="checkbox" name="published" defaultChecked={cur?.published} /> Published (unchecked keeps it as a draft)</label>
        <label><input type="checkbox" name="featured" defaultChecked={cur?.featured} /> Featured</label>
        <div className="md:col-span-2 flex gap-4"><button className="fill-btn border border-amber px-6 py-3 font-display font-semibold">Save entry</button>{cur && <a href="/admin" className="px-6 py-3 underline">Cancel</a>}</div>
      </form>

      <h2 className="font-display font-bold text-3xl mb-4">All entries</h2>
      {rows.length === 0 && <p className="opacity-70">No entries yet. Use the form above to add the first one.</p>}
      {rows.map((r) => (
        <div key={r.id} className="grid grid-cols-[1fr_auto] gap-4 items-center border-t border-bone/25 py-4">
          <div><p className="font-display font-semibold text-xl">{r.title}</p>
            <p className="text-sm opacity-70">{CATS[r.category]}{r.number != null ? ` ${r.number}` : ""} · {r.published ? "Published" : "Draft"}{r.featured ? " · Featured" : ""} · {r.files.length} files</p></div>
          <div className="flex gap-5 items-center"><a className="underline" href={`/admin?edit=${r.id}`}>Edit</a>
            <details><summary className="underline">Delete</summary>
              <form action={remove} className="mt-2"><input type="hidden" name="id" value={r.id} /><button className="border border-amber px-3 py-1">Yes, delete permanently</button></form></details></div>
        </div>))}
    </main>
  );
}
