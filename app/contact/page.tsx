import ContactForm from "@/components/ContactForm";
import { getSiteContent } from "@/lib/db";

export default async function ContactPage() {
  const [site, content] = await Promise.all([getSiteContent("site"), getSiteContent("contact")]);

  return (
    <div id="quote" className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 xl:px-10">
      <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Contact</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">{content.title}</h1>
          <p className="mt-4 text-sm leading-6 text-slate-600 sm:text-base">{content.description}</p>
          <ContactForm projectTypes={content.projectTypes} />
        </section>
        <aside className="rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-950">Informations</h2>
          <div className="mt-5 grid gap-3 text-sm leading-6 text-slate-700 sm:grid-cols-2">
            {content.highlights.map((highlight) => <p key={highlight} className="rounded-2xl bg-white p-4 font-semibold text-slate-900 shadow-sm">{highlight}</p>)}
          </div>
          <dl className="mt-5 space-y-4 text-sm leading-6 text-slate-700">
            <div><dt className="font-semibold text-slate-900">Email</dt><dd>{site.email}</dd></div>
            <div><dt className="font-semibold text-slate-900">Téléphone</dt>{site.phones.map((phone) => <dd key={phone}>{phone}</dd>)}</div>
            <div><dt className="font-semibold text-slate-900">Adresse</dt>{site.addressLines.map((line) => <dd key={line}>{line}</dd>)}</div>
          </dl>
          <div className="mt-5 rounded-2xl bg-white p-4 shadow-sm">
            <p className="font-semibold text-slate-900">Engagements</p>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-700">
              {content.commitments.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
