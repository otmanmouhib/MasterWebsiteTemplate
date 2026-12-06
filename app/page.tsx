import Link from "next/link";
import QuoteButton from "@/components/QuoteButton";
import { getSiteContent } from "@/lib/db";

export default async function HomePage() {
  const content = await getSiteContent("home");

  return (
    <div>
      <div className="border-b border-slate-100 bg-gradient-to-b from-brand-50 to-white">
        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">
          <div className="grid items-stretch gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-brand-700">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                {content.eyebrow}
              </span>
              <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-5xl">{content.title}</h1>
              <p className="mt-5 text-base leading-7 text-slate-600 sm:text-lg">{content.description}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <QuoteButton href="/contact#quote" label="Demander un devis" />
                <Link href="/services" className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand-200 hover:text-brand-700">
                  Nos services <span aria-hidden>→</span>
                </Link>
              </div>
              <div className="mt-10 grid gap-3 sm:grid-cols-2">
                {content.strengths.map((item) => (
                  <div key={item.title} className="flex gap-3 rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                    <span className="mt-1 h-4 w-1 shrink-0 rounded-full bg-brand-500" />
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                      <p className="mt-1 text-xs leading-5 text-slate-500">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex h-full flex-col gap-4">
              {content.offers.map((offer, index) => (
                <div key={offer.href} className={`flex flex-1 flex-col rounded-2xl p-7 ${index === 0 ? "bg-brand-900 text-white" : "border border-slate-200 bg-white text-slate-950"}`}>
                  <p className={`text-[10px] font-semibold uppercase tracking-[0.25em] ${index === 0 ? "text-brand-300" : "text-accent-600"}`}>{offer.label}</p>
                  <h2 className="mt-2 text-xl font-bold">{offer.title}</h2>
                  <p className={`mt-2 text-sm leading-6 ${index === 0 ? "text-brand-200" : "text-slate-500"}`}>{offer.description}</p>
                  <ul className={`mt-4 space-y-1.5 text-sm ${index === 0 ? "text-brand-200" : "text-slate-500"}`}>
                    {offer.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                  </ul>
                  <Link href={offer.href} className={`mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold ${index === 0 ? "text-brand-300 hover:text-white" : "text-brand-700 hover:text-brand-500"}`}>
                    {offer.linkLabel} <span aria-hidden>→</span>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <section className="flex min-h-screen flex-col justify-center bg-slate-950 py-24">
        <div className="mx-auto w-full max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex rounded-full border border-accent-700 bg-accent-950/60 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-accent-400">Notre approche</span>
            <h2 className="mt-6 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">{content.approachTitle}</h2>
            <p className="mt-6 text-lg leading-8 text-slate-200 sm:text-xl">{content.approachDescription}</p>
          </div>
          <div className="mt-16 grid gap-5 sm:grid-cols-3">
            {content.steps.map((item, index) => (
              <div key={item.title} className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900 p-8">
                <span className="text-4xl font-extrabold text-accent-400 opacity-80">{String(index + 1).padStart(2, "0")}</span>
                <h3 className="mt-6 text-xl font-bold text-white">{item.title}</h3>
                <div className="my-4 h-px w-10 rounded-full bg-accent-500" />
                <p className="text-sm leading-7 text-slate-300">{item.description}</p>
              </div>
            ))}
          </div>
          <div className="mt-16 flex justify-center">
            <QuoteButton href="/contact#quote" label="Démarrer votre projet" />
          </div>
        </div>
      </section>
    </div>
  );
}
