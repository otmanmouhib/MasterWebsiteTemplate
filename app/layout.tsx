import { Suspense } from "react";
import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getMenuCategories, getSiteContent, getNewsCategories } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteContent("site");
  return { title: site.name, description: site.description };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [{ serviceCategories, productCategories, boutiqueCategories }, site, newsCategories] = await Promise.all([
    getMenuCategories(),
    getSiteContent("site"),
    getNewsCategories(),
  ]);

  return (
    <html lang="fr" data-scroll-behavior="smooth">
      <body className="min-h-screen bg-slate-50 text-slate-900">
        <Suspense fallback={<div className="h-20 bg-slate-50" />}>
          <Header
            siteName={site.name}
            serviceCategories={serviceCategories}
            productCategories={productCategories}
            boutiqueCategories={boutiqueCategories}
            newsCategories={newsCategories}
          />
        </Suspense>
        <main>{children}</main>
        <Footer serviceCategories={serviceCategories} productCategories={productCategories} site={site} />
      </body>
    </html>
  );
}
