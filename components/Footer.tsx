import Link from "next/link";
import type { SiteContent } from "@/data/siteContent";

type FooterProps = {
  serviceCategories: Array<{ pole: { slug: string; label: string } }>;
  productCategories: Array<{ pole: { slug: string; label: string } }>;
  site: SiteContent["site"];
};

export default function Footer({ serviceCategories, productCategories, site }: FooterProps) {
  return (
    <footer className="bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl space-y-10 px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">{site.name}</h3>
            <p className="mt-4 max-w-md text-sm leading-7 text-slate-300">
              {site.description}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-8 text-sm">
            {[
              { title: "Services", section: "services", items: serviceCategories },
              { title: "Produits", section: "products", items: productCategories },
            ]
              .filter((group) => group.items.length > 0)
              .map((group) => (
                <div key={group.section}>
                  <h4 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">{group.title}</h4>
                  <div className="mt-4 space-y-2">
                    {group.items.map(({ pole }) => (
                      <Link
                        key={pole.slug}
                        href={`/${group.section}?pole=${pole.slug}`}
                        className="block text-slate-300 transition hover:text-white"
                      >
                        {pole.label}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
          </div>
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">Contact</h4>
            <div className="mt-4 text-sm leading-7 text-slate-300">
              <p>{site.email}</p>
              {site.phones.map((phone) => (
                <p key={phone}>{phone}</p>
              ))}
              {site.fax ? <p>Fax : {site.fax}</p> : null}
              <div className="mt-3 text-slate-400">
                {site.addressLines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-slate-800 pt-6 text-sm text-slate-500">
          © {new Date().getFullYear()} {site.name}. Tous droits réservés.
        </div>
      </div>
    </footer>
  );
}
