# Business website template

A French-language Next.js website with MongoDB-backed example content. Deploy a separate copy and database for each client. The supplied content is fictional and must be replaced before launching a client site.

## Local setup

Install dependencies and start a local MongoDB server. Choose a **new, empty** database name; the example below uses `master_website_template_dummy`.

```bash
npm install
MONGODB_URI=mongodb://127.0.0.1:27017 MONGODB_DB=master_website_template_dummy npm run seed:template
MONGODB_URI=mongodb://127.0.0.1:27017 MONGODB_DB=master_website_template_dummy npm run dev
```

Alternatively, configure `MONGODB_URI` and `MONGODB_DB` in `.env.local` for Next.js. The template seed command requires these variables explicitly in its environment; it does not read `.env.local`.

The seed command refuses any database containing collections and does not delete or overwrite existing data. It is for initial setup only, not for applying updates. If initialization fails partway through, inspect the target database before deciding how to recover.

**Do not use the legacy `seed:db` and `seed:db:reset` commands for the template.** They seed Atlantic Dunes data, and reset deletes existing data, including contact submissions and images.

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
