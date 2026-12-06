import Link from "next/link";
import type { SiteContent } from "@/data/siteContent";

export default function InformationPage({ label, content }: { label: string; content: SiteContent["references"] }) {
  return (
    <div className="relative overflow-hidden bg-slate-50 py-14 sm:py-16">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-brand-50 to-transparent" />
      <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
        <div className="relative rounded-[2rem] border border-slate-200 bg-white p-10 shadow-sm sm:p-12">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-500">{label}</p>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">{content.title}</h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">{content.description}</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {content.highlights.map((item) => (
              <div key={item.label} className="rounded-3xl border border-slate-200 bg-slate-50 p-5 text-left">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">{item.label}</p>
                <p className="mt-3 text-lg font-semibold text-slate-950">{item.value}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link href="/contact" className="inline-flex items-center justify-center rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white">Nous contacter</Link>
            <Link href="/" className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700">Retour à l’accueil</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
