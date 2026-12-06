import { getSiteContent } from "@/lib/db";

export default async function AboutPage() {
  const content = await getSiteContent("about");

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-12 xl:px-16">
      <div className="grid gap-12 lg:grid-cols-[1.25fr_0.9fr]">
        <section className="space-y-10 rounded-[2.25rem] border border-slate-200 bg-white p-8 shadow-sm lg:p-10">
          <div className="max-w-3xl space-y-6">
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Qui nous sommes</p>
            <h1 className="text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">{content.title}</h1>
            <p className="text-base leading-8 text-slate-700">{content.description}</p>
          </div>
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="rounded-[2rem] border border-slate-200 bg-slate-50 p-7">
              <h2 className="text-xl font-semibold text-slate-950">Notre mission</h2>
              <p className="mt-4 text-sm leading-7 text-slate-700">{content.mission}</p>
            </div>
            <div className="rounded-[2rem] border border-slate-200 bg-white p-7">
              <h2 className="text-xl font-semibold text-slate-950">Nos valeurs</h2>
              <ul className="mt-4 space-y-3 text-sm text-slate-700">
                {content.values.map((value) => <li key={value}>{value}</li>)}
              </ul>
            </div>
          </div>
        </section>
        <aside className="grid gap-8">
          <div className="rounded-[2.25rem] border border-slate-200 bg-white p-8 shadow-sm lg:p-10">
            <h2 className="text-xl font-semibold text-slate-950">{content.expertiseTitle}</h2>
            <p className="mt-4 text-sm leading-7 text-slate-700">{content.expertiseDescription}</p>
            <ul className="mt-7 space-y-3 text-sm text-slate-700">
              {content.sectors.map((sector) => <li key={sector}>{sector}</li>)}
            </ul>
          </div>
          <div className="rounded-[2.25rem] border border-brand-200 bg-brand-50 p-8 shadow-sm lg:p-10">
            <h2 className="text-xl font-semibold text-slate-950">Notre approche</h2>
            <p className="mt-4 text-sm leading-7 text-slate-700">{content.approach}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
