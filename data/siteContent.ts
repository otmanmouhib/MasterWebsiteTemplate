export type TextCard = {
  title: string;
  description: string;
};

export type PageIntroduction = {
  title: string;
  description: string;
};

export type SiteContent = {
  site: {
    name: string;
    description: string;
    email: string;
    phones: string[];
    addressLines: string[];
    fax?: string;
  };
  home: {
    eyebrow: string;
    title: string;
    description: string;
    strengths: TextCard[];
    offers: Array<TextCard & { label: string; bullets: string[]; href: string; linkLabel: string }>;
    approachTitle: string;
    approachDescription: string;
    steps: TextCard[];
  };
  about: {
    title: string;
    description: string;
    mission: string;
    values: string[];
    expertiseTitle: string;
    expertiseDescription: string;
    sectors: string[];
    approach: string;
  };
  contact: {
    title: string;
    description: string;
    highlights: string[];
    commitments: string[];
    projectTypes: string[];
  };
  services: PageIntroduction;
  products: PageIntroduction;
  boutique: PageIntroduction;
  news: PageIntroduction;
  references: PageIntroduction & { highlights: Array<{ label: string; value: string }> };
  certifications: PageIntroduction & { highlights: Array<{ label: string; value: string }> };
};
