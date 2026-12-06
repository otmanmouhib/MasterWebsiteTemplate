export type ContentStatus = "draft" | "published" | "archived";

export type SeoMetadata = {
  title?: string;
  description?: string;
};

export type TaxonomyItem = {
  id: string;
  label: string;
  description: string;
  group?: string;
};

export type AuditFields = {
  createdAt?: string;
  updatedAt?: string;
  author?: string;
  tags?: string[];
  status?: ContentStatus;
};

export type CatalogEntity = {
  slug: string;
  title: string;
  shortDescription: string;
  poleId: string;
  domainId?: string;
  status?: ContentStatus;
  tags?: string[];
  seo?: SeoMetadata;
  meta?: {
    featured?: boolean;
    priority?: number;
  };
};

export type CollectionSchema = {
  name: string;
  description: string;
  entityType: string;
  fields: Array<{ name: string; type: string; required: boolean; description?: string }>;
};

export const collectionSchemas: CollectionSchema[] = [
  {
    name: "siteContent",
    description: "Published company and page content, keyed by page.",
    entityType: "SiteContent",
    fields: [
      { name: "key", type: "string", required: true },
      { name: "status", type: "string", required: true },
      { name: "content", type: "object", required: true },
    ],
  },
  {
    name: "serviceCategories",
    description: "Service categories with optional subcategories (domains). Independent from product categories.",
    entityType: "Taxonomy",
    fields: [
      { name: "slug", type: "string", required: true },
      { name: "label", type: "string", required: true },
      { name: "shortDescription", type: "string", required: true },
      { name: "status", type: "string", required: true },
      { name: "domains", type: "object[]", required: false },
    ],
  },
  {
    name: "productCategories",
    description: "Product categories with optional subcategories (domains). Independent from service categories.",
    entityType: "Taxonomy",
    fields: [
      { name: "slug", type: "string", required: true },
      { name: "label", type: "string", required: true },
      { name: "shortDescription", type: "string", required: true },
      { name: "status", type: "string", required: true },
      { name: "domains", type: "object[]", required: false },
    ],
  },
  {
    name: "services",
    description: "Service offerings with structured delivery, methodology and category references.",
    entityType: "Service",
    fields: [
      { name: "slug", type: "string", required: true },
      { name: "title", type: "string", required: true },
      { name: "shortDescription", type: "string", required: true },
      { name: "description", type: "string", required: true },
      { name: "poleId", type: "string", required: true },
      { name: "domainId", type: "string", required: false },
      { name: "methodology", type: "string[]", required: true },
      { name: "deliverable", type: "string", required: true },
      { name: "status", type: "string", required: true },
      { name: "imageId", type: "string", required: false },
      { name: "tags", type: "string[]", required: false },
    ],
  },
  {
    name: "products",
    description: "Product catalog items with SKU, pricing, availability and taxonomy.",
    entityType: "Product",
    fields: [
      { name: "slug", type: "string", required: true },
      { name: "title", type: "string", required: true },
      { name: "shortDescription", type: "string", required: true },
      { name: "description", type: "string", required: true },
      { name: "specs", type: "object[]", required: true },
      { name: "performance", type: "string", required: true },
      { name: "sku", type: "string", required: false },
      { name: "unitPrice", type: "number", required: false },
      { name: "currency", type: "string", required: false },
      { name: "poleId", type: "string", required: true },
      { name: "domainId", type: "string", required: false },
      { name: "status", type: "string", required: true },
      { name: "imageId", type: "string", required: false },
      { name: "pdfLink", type: "string", required: false },
    ],
  },
  {
    name: "boutique",
    description: "Boutique inventory with product details, stock metadata and gallery assets.",
    entityType: "BoutiqueItem",
    fields: [
      { name: "slug", type: "string", required: true },
      { name: "title", type: "string", required: true },
      { name: "shortDescription", type: "string", required: true },
      { name: "description", type: "string", required: true },
      { name: "details", type: "string[]", required: true },
      { name: "specs", type: "object[]", required: true },
      { name: "price", type: "number", required: true },
      { name: "currency", type: "string", required: true },
      { name: "availability", type: "string", required: true },
      { name: "inStock", type: "boolean", required: true },
      { name: "inventoryCount", type: "number", required: false },
      { name: "sku", type: "string", required: false },
      { name: "featured", type: "boolean", required: false },
      { name: "status", type: "string", required: true },
      { name: "tags", type: "string[]", required: false },
      { name: "imageId", type: "string", required: false },
      { name: "galleryImageIds", type: "string[]", required: false },
      { name: "boutiqueCategoryId", type: "string", required: false },
      { name: "boutiqueSubcategoryId", type: "string", required: false },
      { name: "poleId", type: "string", required: false },
      { name: "domainId", type: "string", required: false },
    ],
  },
  {
    name: "news",
    description: "News and journal entries with author, categoryId taxonomy references and publication metadata.",
    entityType: "NewsArticle",
    fields: [
      { name: "slug", type: "string", required: true },
      { name: "title", type: "string", required: true },
      { name: "date", type: "string", required: true },
      { name: "publishedAt", type: "string", required: true },
      { name: "categoryId", type: "string", required: true },
      { name: "summary", type: "string", required: true },
      { name: "content", type: "string[]", required: true },
      { name: "status", type: "string", required: true },
      { name: "imageId", type: "string", required: false },
      { name: "category", type: "string", required: false },
      { name: "author", type: "string", required: false },
      { name: "tags", type: "string[]", required: false },
    ],
  },
];
