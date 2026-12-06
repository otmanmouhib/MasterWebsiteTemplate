# Business Website Template

A production-ready Next.js website template with MongoDB database integration. Deploy a separate copy and database for each client. The supplied content is fictional and must be replaced before launching a client site.

**Status:** ✅ Ready for production deployment
- GitHub: https://github.com/otmanmouhib/MasterWebsiteTemplate
- Contact verification with email validation ✓
- Styled HTML email notifications ✓
- Multi-client cluster deployment ✓
- GitHub Actions CI/CD ✓
- Vercel deployment ready ✓

## Quick Start

### Local Development

```bash
# Install dependencies
npm install

# Start MongoDB (if not running)
# mongod &

# Configure environment (copy from .env.example)
cp .env.example .env.local
# Edit .env.local with your credentials

# Seed template data
MONGODB_URI=mongodb://127.0.0.1:27017 MONGODB_DB=master_website_template_dummy npm run seed:template

# Start development server
npm run dev

# Visit http://localhost:3000
```

### Production Deployment

**To Vercel (recommended):**
See [docs/VERCEL_QUICKSTART.md](docs/VERCEL_QUICKSTART.md) for step-by-step instructions.

```bash
# 1. Create MongoDB database (Atlas or self-hosted)
# 2. Configure Gmail SMTP
# 3. Deploy to Vercel (via dashboard or CLI)
# 4. Set environment variables in Vercel
# 5. Add custom domain (optional)
```

**For multiple clients:**
See [docs/CLUSTER_DEPLOYMENT.md](docs/CLUSTER_DEPLOYMENT.md) for architecture and automation.

```bash
# Onboard new client (interactive setup)
npm run onboard
```

## Project Structure

```
├── app/                    # Next.js app router
│   ├── api/                # API routes (contact form, images)
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Home page
│   ├── about/              # About page
│   ├── services/           # Services catalog
│   ├── products/           # Products catalog
│   ├── contact/            # Contact form
│   ├── boutique/           # E-commerce (optional)
│   ├── news/               # News/blog (optional)
│   └── ...                 # Other pages
├── components/             # React components
│   ├── ContactForm.tsx     # Email verification + form
│   ├── Header.tsx          # Navigation
│   ├── Footer.tsx
│   └── ...
├── lib/                    # Utilities
│   ├── mongodb.ts          # Database connection
│   ├── contact.ts          # Email verification logic
│   ├── contactEmails.ts    # Email templates
│   └── db.ts               # Database helpers
├── data/                   # Data models & seed
│   ├── template.json       # Example documents
│   ├── contentSchema.ts    # Type definitions
│   └── ...
├── scripts/                # Utilities
│   ├── seedTemplate.js     # Seed template database
│   ├── onboard-client.js   # Client setup automation
│   └── ...
├── tests/                  # Test suite
│   ├── contact.test.js     # Email verification tests
│   └── template.test.js    # Content tests
├── docs/                   # Documentation
│   ├── DEPLOYMENT.md
│   ├── CLUSTER_DEPLOYMENT.md
│   ├── VERCEL_QUICKSTART.md
│   ├── DEPLOYMENT_SUMMARY.md
│   └── ...
├── .github/workflows/      # GitHub Actions
│   └── test.yml            # CI/CD pipeline
└── ...
```

## Documentation

| Document | Purpose |
|----------|---------|
| [docs/VERCEL_QUICKSTART.md](docs/VERCEL_QUICKSTART.md) | Quick start for single Vercel deployment |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Comprehensive deployment guide (GitHub, Vercel, cluster) |
| [docs/CLUSTER_DEPLOYMENT.md](docs/CLUSTER_DEPLOYMENT.md) | Multi-client architecture & onboarding (50+ clients) |
| [docs/DEPLOYMENT_SUMMARY.md](docs/DEPLOYMENT_SUMMARY.md) | Infrastructure summary & checklist |
| [README_COMPREHENSIVE.md](README_COMPREHENSIVE.md) | Full technical documentation (database, API, components) |

## Features

### ✅ Implemented

- **Email Verification** — 6-digit codes, 10-min expiry, 5 attempt limit
- **Rate Limiting** — 3 codes/email/hour, 100 global/hour
- **Contact Form** — Three-step workflow (email → code → details → confirmation)
- **Email Notifications** — Styled HTML emails to visitor + business
- **Multi-Client Support** — Separate database per client, isolated credentials
- **GitHub Integration** — Automated testing & deployment
- **Vercel Ready** — Configuration & quick-start guides
- **MongoDB Integration** — Atlas support, TTL cleanup, GridFS images
- **Content Management** — Template-based seeding, published status filtering

### 🔄 In Progress

- CMS integration (database schema defined, UI pending)
- Contact submission status tracking (new/pending_confirmation/failed)

### 📋 Future

- Client branding/color customization
- Module toggles (News, Boutique optional)
- Internationalization (i18n)
- SEO optimization (meta tags, structured data)
- Production hardening (CAPTCHA, rate limiting, backups)

## Environment Variables

**Required:**
```
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net
MONGODB_DB=database-name
GMAIL_USER=business@gmail.com
GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx
CONTACT_NOTIFICATION_EMAIL=admin@example.com
```

**Optional:**
```
NEXT_PUBLIC_VERCEL_ANALYTICS_ID=
NODE_ENV=production
```

See [.env.example](.env.example) for details and setup instructions.

## Running Tests

```bash
# Contact form verification tests (3 codes/email, rate limiting, HTML escaping)
npm run test:contact

# Template content tests (seed data, published filtering, relationships)
npm run test:template

# Type checking
npx tsc --noEmit

# Linting
npm run lint

# Production build
npm run build
```

## Database Schema

All collections are defined in [data/contentSchema.ts](data/contentSchema.ts) and seeded with examples from [data/template.json](data/template.json).

**Core collections:**
- `siteContent` — Page content (home, about, services, products, etc.)
- `serviceCategories` & `productCategories` — Taxonomies
- `services`, `products` — Catalog items
- `contacts` — Contact form submissions
- `contactVerifications` — Temporary verification records (TTL 10 min)
- `contactRateLimits` — Rate limit tracking (TTL 1 hour)
- `newsCategories`, `news` — Blog/news (optional)
- `boutiqueCategories`, `boutique` — E-commerce (optional)

## Deployment Workflow

```
GitHub (master branch)
    ↓
GitHub Actions (lint, test, build)
    ↓
✅ Tests pass
    ↓
Vercel auto-deploy
    ↓
Live site (global CDN)
```

**For multi-client:**
Each client gets separate GitHub repo → separate Vercel project → separate MongoDB database.

## Client Onboarding

Automate new client setup:

```bash
npm run onboard
# Prompts for:
# - Client name & domain
# - Business name
# - MongoDB URI
# - Gmail address & password
# 
# Generates:
# - .env.production.local
# - vercel.client.json
# - README.md
# - ONBOARDING.md checklist
```

## Security

- ✅ No secrets in Git (`.env.local` ignored)
- ✅ Credentials in Vercel environment variables
- ✅ Gmail app passwords (requires 2FA)
- ✅ MongoDB client isolation per deployment
- ✅ HTML escaping in email templates
- ✅ HTTPS auto-provisioned by Vercel
- ✅ Request body size limits (16KB)
- ✅ Timing-safe code verification
- ✅ httpOnly, sameSite=strict cookies

## Support & Resources

- **GitHub Issues:** https://github.com/otmanmouhib/MasterWebsiteTemplate/issues
- **Vercel Docs:** https://vercel.com/docs
- **MongoDB Docs:** https://docs.mongodb.com
- **Next.js Docs:** https://nextjs.org/docs

## License

Provided as-is for use with Atlantic Dunes and licensed clients. Modify branding and content before deploying to any other client.

---

**Setup Instructions:**
1. Local: See "Local Development" above
2. Production: Read [docs/VERCEL_QUICKSTART.md](docs/VERCEL_QUICKSTART.md)
3. Multi-client: Read [docs/CLUSTER_DEPLOYMENT.md](docs/CLUSTER_DEPLOYMENT.md)

**Next steps:** Choose deployment path and follow the appropriate documentation.

## Content contract

See [data/template.json](data/template.json) for example documents and [data/siteContent.ts](data/siteContent.ts) for the page-content shape.

- `siteContent`: one document per key (`site`, `home`, `about`, `contact`, `services`, `products`, `boutique`, `news`, `references`, `certifications`), with `key`, `status`, and `content`. The site and page keys must have a published document.
- `serviceCategories` and `productCategories`: two independent taxonomies. Each category has `slug`, `label`, `shortDescription`, `status` and optional `domains` (subcategories). Services reference `serviceCategories` and products reference `productCategories` through `poleId` and an optional `domainId`; the two trees need not match.
- `services`, `products`, `products`, `boutiqueCategories`, `boutique`, `newsCategories`, and `news`: examples and relationships are in the seed file. Category and catalog records require `status: "published"` to be visible.
- Catalog images use `imageId` referencing the GridFS `images` bucket by filename. Images are optional in the example data.
- Contact submissions are stored in the `contacts` collection of the configured database.

## Contact verification and notifications

Configure `GMAIL_USER`, `GMAIL_APP_PASSWORD` (a Gmail app password), and `CONTACT_NOTIFICATION_EMAIL` (the business inbox) as server-side environment variables alongside the MongoDB settings. Do not commit credentials. App passwords require an eligible Google account with two-step verification. The application connects to Gmail over SMTP; check that your hosting provider allows outbound SMTP.

Contact emails include both styled HTML and plain text. Their business name comes from the published `site` document in `siteContent`.

Visitors must verify their email with a six-digit code before completing the form. Codes expire after 10 minutes and allow five attempts; verified sessions expire after 30 minutes. Code requests are limited to three per email and 100 total per hour across the deployment. These limits are not a substitute for deployment-level bot and rate protection; configure those before publishing.

Verification records and rate-limit counters use MongoDB TTL indexes, which the application creates on first use; the database credentials must permit creating indexes. Expired records may remain briefly until MongoDB's TTL cleanup runs. Successful inquiries are saved in `contacts` with `projectType` and email notification statuses. A `new` contact has had its confirmation accepted by SMTP; `pending_confirmation` means it was saved but confirmation is pending or failed. Check `confirmationStatus` and `notificationStatus` (`pending`, `sent`, or `failed`) and server logs for delivery problems. SMTP acceptance does not guarantee inbox delivery. There is no automatic retry yet: staff must monitor these statuses and follow up manually. The future CMS must show pending and failed records as well as new contacts and restrict access to authorized staff. Choose a retention policy for contact data before launch.

Public queries only return documents whose status is `published`; a direct URL to a draft or archived catalog item returns 404. Existing records without a status are not public. Review and migrate existing data explicitly before using this code with an existing database; do not blindly publish legacy content.
Publication is controlled by `status`; `publishedAt` does not schedule future publication.

The existing CMS has not yet been integrated or checked against this contract. A status on a single record does not preserve the published version while a new draft is edited; the CMS needs a separate revision or draft mechanism for that workflow.

## Client deployment

Create a separate database and appropriately restricted credentials for every client and environment. Set `MONGODB_URI` and `MONGODB_DB` on the deployment, initialize only an empty database, and replace the example records through your content-management process. Back up data before any migration. Site branding controls, configurable modules, internationalization and full SEO remain future work.

## Checks

```bash
npx tsc --noEmit --incremental false
npm run build
```

To test the contact flow with a temporary local MongoDB and simulated email delivery, install `mongod` and run `npm run test:contact`. This does not verify real Gmail credentials or delivery.

With the dummy database and site running locally, the read-only integration checks can be run with:

```bash
MONGODB_URI=mongodb://127.0.0.1:27017 MONGODB_DB=master_website_template_dummy TEMPLATE_BASE_URL=http://127.0.0.1:3000 npm run test:template
```
