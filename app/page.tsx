import Rail from "@/components/Rail";
import { supabase, fileUrl } from "@/lib/supabase";

type Entry = { id: string; category: string; number: number | null; title: string; description: string; completed_on: string | null;
  links: string[]; files: { name: string; type: string; path: string }[]; details: Record<string, string>; featured: boolean };
const LABELS: Record<string, string> = { tech: "Technologies", problem: "Problem", objectives: "Objectives", method: "Approach", findings: "Findings", conclusion: "Conclusion" };

function Row({ e, id }: { e: Entry; id?: string }) {
  const img = e.files.find((f) => f.type?.startsWith("image/"));
  return (
    <details id={id} className="border-t border-bone/25">
      <summary className="grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-4 py-6 hover:text-amber focus-visible:text-amber transition-colors">
        <span className="text-sm opacity-60">{e.number != null ? String(e.number).padStart(2, "0") : ""}</span>
        <span className="font-display font-bold text-3xl md:text-5xl leading-none tracking-tight">{e.title}</span>
        <span className="text-sm opacity-60">{e.completed_on ?? ""}</span>
      </summary>
      <div className="grid md:grid-cols-[2.5rem_minmax(0,1fr)_minmax(0,22rem)] gap-x-4 gap-y-6 pb-10">
        <div className="md:col-start-2 space-y-5 max-w-[68ch]">
          {e.description && <p className="whitespace-pre-line">{e.description}</p>}
          {Object.keys(LABELS).filter((k) => e.details?.[k]).map((k) => (
            <div key={k}><h4 className="font-display font-semibold text-amber">{LABELS[k]}</h4><p className="whitespace-pre-line opacity-85">{e.details[k]}</p></div>
          ))}
        </div>
        <div className="space-y-2">
          {img && <img src={fileUrl(img.path)} alt={`${e.title} preview`} loading="lazy" className="w-full mb-4 border border-bone/25" />}
          {e.links.map((l) => <a key={l} href={l} target="_blank" rel="noopener noreferrer" className="block underline underline-offset-4 break-all hover:text-amber">{l.replace(/^https?:\/\//, "")}</a>)}
          {e.files.map((f) => <a key={f.path} href={fileUrl(f.path)} download={f.name} className="block border border-bone/30 px-3 py-2 hover:border-amber hover:text-amber">{f.name}</a>)}
        </div>
      </div>
    </details>
  );
}

function Section({ id, title, n, children }: { id: string; title: string; n?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="px-6 md:px-14 py-24 scroll-mt-0">
      <header className="flex items-end justify-between gap-6 mb-10">
        <h2 className="font-display font-extrabold text-[clamp(2.75rem,8vw,7rem)] leading-[.9] tracking-tighter">{title}</h2>
        {n && <p className="opacity-60 pb-2">{n}</p>}
      </header>
      {children}
    </section>
  );
}
const Empty = ({ text }: { text: string }) => <p className="border-t border-bone/25 pt-6 opacity-70">{text}</p>;

export default async function Home() {
  const { data } = await supabase().from("entries").select("*").eq("published", true)
    .order("number", { nullsFirst: false }).order("completed_on", { ascending: false });
  const all = (data ?? []) as Entry[];
  const by = (c: string) => all.filter((e) => e.category === c);
  const acts = by("activity"), quizzes = by("quiz"), projects = by("project"), portfolio = by("portfolio"), cases = by("case_study");
  const weeks = Array.from({ length: 17 }, (_, i) => i + 2);
  const done = weeks.filter((w) => acts.some((a) => a.number === w)).length;

  return (
    <>
      <Rail />
      <main className="md:pl-16 pb-20 md:pb-0">
        <section id="overview" className="min-h-screen px-6 md:px-14 pt-16 pb-12 grid md:grid-cols-[1fr_17rem] gap-x-12 gap-y-12 content-between">
          <div className="self-center">
            <h1 className="font-display font-extrabold text-[clamp(3.5rem,13vw,12rem)] leading-[.82] tracking-tighter">
              <span className="hero-in block" style={{ "--i": 0 } as React.CSSProperties}>Academic</span>
              <span className="hero-in block md:pl-[12vw] text-amber" style={{ "--i": 1 } as React.CSSProperties}>compilation</span>
            </h1>
            <p className="hero-in mt-10 max-w-[44ch] text-xl" style={{ "--i": 2 } as React.CSSProperties}>
              Every activity, quiz, project and case study from this course, with the files and links behind each one.
            </p>
            <a href="#activities" className="hero-in fill-btn inline-block mt-8 border border-amber px-6 py-3 font-display font-semibold" style={{ "--i": 3 } as React.CSSProperties}>Open the compilation</a>
          </div>
          <dl className="hero-in self-end border-l border-bone/30 pl-6 space-y-5" style={{ "--i": 4 } as React.CSSProperties}>
            {[["Activities", acts.length], ["Quizzes", quizzes.length], ["Projects", projects.length], ["Case studies", `${cases.length} of 5`]].map(([k, v]) => (
              <div key={k as string}><dd className="font-display font-extrabold text-6xl leading-none">{v}</dd><dt className="opacity-70">{k}</dt></div>
            ))}
          </dl>
          <div className="md:col-span-2 hero-in" style={{ "--i": 5 } as React.CSSProperties}>
            <p className="mb-2">Weeks 2 to 18: {done} of 17 submitted</p>
            <ol className="grid grid-cols-17 gap-1" style={{ gridTemplateColumns: "repeat(17, minmax(0, 1fr))" }}>
              {weeks.map((w) => { const has = acts.some((a) => a.number === w);
                return <li key={w}>{has
                  ? <a href={`#wk-${w}`} aria-label={`Week ${w}, submitted`} className="block h-9 bg-amber text-pine text-xs font-display font-bold grid place-items-center hover:-translate-y-1 transition-transform">{w}</a>
                  : <span aria-label={`Week ${w}, not yet added`} className="block h-9 border border-bone/30 text-xs opacity-60 grid place-items-center">{w}</span>}</li>; })}
            </ol>
          </div>
        </section>

        <Section id="activities" title="Hands-on activities" n="Weeks 2 to 18">
          {acts.length ? acts.map((e) => <Row key={e.id} e={e} id={`wk-${e.number}`} />) : <Empty text="No activities published yet. Add them from the admin dashboard." />}
        </Section>
        <Section id="quizzes" title="Quizzes">
          {quizzes.length ? quizzes.map((e) => <Row key={e.id} e={e} />) : <Empty text="No quizzes published yet." />}
        </Section>
        <Section id="projects" title="Projects">
          {projects.length ? projects.map((e) => <Row key={e.id} e={e} />) : <Empty text="No projects published yet." />}
        </Section>
        <Section id="portfolio" title="Portfolio">
          {portfolio.length ? portfolio.map((e) => <Row key={e.id} e={e} />) : <Empty text="Portfolio details are not filled in yet." />}
        </Section>
        <Section id="case-studies" title="Case studies" n="Five slots">
          {[1, 2, 3, 4, 5].map((n) => { const e = cases.find((c) => c.number === n);
            return e ? <Row key={n} e={e} /> : <div key={n} className="grid grid-cols-[2.5rem_1fr] gap-4 border-t border-bone/25 py-6 opacity-50"><span className="text-sm">{String(n).padStart(2, "0")}</span><span className="font-display text-2xl">Not published yet</span></div>; })}
        </Section>
      </main>
    </>
  );
}
