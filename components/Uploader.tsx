"use client";
import { createBrowserClient } from "@supabase/ssr";
import { useState } from "react";

type F = { name: string; type: string; path: string; at: string };
const OK = /\.(pdf|docx?|pptx?|xlsx?|zip|png|jpe?g|txt|md|sql|php|js|ts|py|java)$/i;
const MAX = 25 * 1024 * 1024;

export default function Uploader({ initial }: { initial: F[] }) {
  const [files, setFiles] = useState<F[]>(initial);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const sb = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
    setBusy(true); setMsg("");
    for (const f of Array.from(e.target.files ?? [])) {
      if (!OK.test(f.name)) { setMsg(`${f.name}: file type not allowed.`); continue; }
      if (f.size > MAX) { setMsg(`${f.name}: larger than 25 MB.`); continue; }
      const path = `${crypto.randomUUID()}-${f.name.replace(/[^\w.-]/g, "_")}`;
      const { error } = await sb.storage.from("academic-files").upload(path, f, { contentType: f.type || undefined });
      if (error) setMsg(`${f.name}: ${error.message}`);
      else setFiles((x) => [...x, { name: f.name, type: f.type, path, at: new Date().toISOString() }]);
    }
    setBusy(false); e.target.value = "";
  }
  return (
    <div className="mb-4">
      <p className="text-sm mb-1">Files (PDF, Office, ZIP, images, text, code; 25 MB each)</p>
      <input type="file" multiple onChange={pick} disabled={busy} />
      <input type="hidden" name="files" value={JSON.stringify(files)} />
      <ul className="mt-2 text-sm">{files.map((f, i) => (
        <li key={f.path} className="flex justify-between border-b border-bone/20 py-1">{f.name}
          <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} className="underline">Remove</button></li>))}</ul>
      <p role="status" className="text-sm text-amber">{busy ? "Uploading…" : msg}</p>
    </div>
  );
}
