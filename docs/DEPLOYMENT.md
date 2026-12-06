# Deployment Guide: Master Website Template

This guide covers deploying the template to GitHub, Vercel, and multi-client cluster environments.

## Table of Contents

1. [GitHub Setup](#github-setup)
2. [Vercel Deployment](#vercel-deployment)
3. [Multi-Client Cluster Deployment](#multi-client-cluster-deployment)
4. [Environment Variables](#environment-variables)
5. [Database Management](#database-management)
6. [Monitoring & Logs](#monitoring--logs)

---

## GitHub Setup

### 1. Create a GitHub Repository

✓ Repository already created at: https://github.com/otmanmouhib/MasterWebsiteTemplate

```bash
# Already configured:
git remote: https://github.com/otmanmouhib/MasterWebsiteTemplate.git
branch: master
```

### 2. Branch Strategy

**Production deployment:**
- `master` → Vercel production (deployed automatically on push)
- Feature branches → Pull requests with previews

**Clone and modify for each client:**
1. `git clone https://github.com/otmanmouhib/MasterWebsiteTemplate.git client-name`
2. Update `package.json`: `"name": "client-name-website"`
3. Modify branding, content, and `.env` for the client
4. Push to new client-specific repository (or private fork)

---

## Vercel Deployment

### 1. Connect Repository to Vercel

```bash
# Install Vercel CLI (optional but recommended)
npm i -g vercel

# Login and deploy
vercel login
vercel --prod
```

**OR via Vercel Dashboard:**
1. Go to https://vercel.com/import
2. Select your GitHub repository
3. Configure environment variables (see [Environment Variables](#environment-variables))
4. Click "Deploy"

### 2. Environment Variables in Vercel

Set these in Vercel > Settings > Environment Variables:

**For production:**
```
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB=client-name-production
GMAIL_USER=business@gmail.com
GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx
CONTACT_NOTIFICATION_EMAIL=admin@client.com
NODE_ENV=production
```

**For preview/staging:**
```
MONGODB_URI=mongodb+srv://user:pass@cluster-staging.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB=client-name-staging
GMAIL_USER=business@gmail.com
GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx
CONTACT_NOTIFICATION_EMAIL=admin@client.com
NODE_ENV=development
```

### 3. Custom Domain

1. Add domain in Vercel > Settings > Domains
2. Update DNS records (Vercel provides instructions)
3. Enable HTTPS (automatic)

### 4. First Deployment

After connecting, Vercel automatically builds on each push to `main`:

```bash
# See deployment status
vercel ls
vercel logs --follow

# View deployment URL
# https://[project-name].vercel.app
```

---

## Multi-Client Cluster Deployment

### Architecture Overview

Each client gets:
- **Separate MongoDB database** (isolated credentials)
- **Separate Vercel project** OR shared Vercel with environment switching
- **Separate domain** (or subdomain for shared Vercel)
- **Dedicated secrets/credentials** in Vercel/hosting platform

```
Master Template (GitHub)
  ├── Client 1 (Vercel project 1)
  │   ├── MongoDB: client1-prod
  │   ├── Domain: client1.com
  │   └── Emails: notifications@client1.com
  ├── Client 2 (Vercel project 2)
  │   ├── MongoDB: client2-prod
  │   ├── Domain: client2.com
  │   └── Emails: notifications@client2.com
  └── Client 3 (Vercel project 3)
      ├── MongoDB: client3-prod
      ├── Domain: client3.com
      └── Emails: notifications@client3.com
```

### Option A: Separate Vercel Projects (Recommended)

**Best for:** Different branding, complete isolation, no shared resources.

```bash
# For each client:
1. Clone template: git clone ... client-name
2. Create new GitHub repo: client-name-website
3. Push to new repo: git remote set-url origin [new-repo-url] && git push
4. Create Vercel project: vercel link
5. Set environment variables in Vercel
6. Deploy: git push (automatic)
```

**Advantages:**
- Complete isolation (no cross-client data leaks)
- Independent scaling
- Easy to pause/archive a client
- Clear billing per client

**Disadvantages:**
- More Vercel projects to manage
- Duplicate costs (small)

### Option B: Single Vercel Project with Environment Switching

**Best for:** Many clients with identical branding, cost-sensitive.

Create a client selector middleware:

```typescript
// middleware.ts
import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const host = request.headers.get('host') || '';
  
  // Map domain to database
  const dbMap: Record<string, string> = {
    'client1.com': 'client1-prod',
    'client2.com': 'client2-prod',
    'localhost:3000': 'master_website_template_dummy',
  };
  
  const clientDb = dbMap[host] || 'master_website_template_dummy';
  
  // Inject into request headers or use context
  const response = NextResponse.next();
  response.headers.set('x-client-db', clientDb);
  return response;
}

export const config = {
  matcher: ['/:path*'],
};
```

Update API routes to use dynamic database:

```typescript
// app/api/contact/route.ts
import { headers } from 'next/headers';

export async function POST(request: Request) {
  const headersList = await headers();
  const clientDb = headersList.get('x-client-db') || process.env.MONGODB_DB!;
  
  // Use clientDb instead of hardcoded MONGODB_DB
  const db = client.db(clientDb);
  // ... rest of logic
}
```

**Advantages:**
- Single Vercel project
- Lower costs
- Easier DNS management (wildcard subdomain)

**Disadvantages:**
- Risk of database mix-up
- Requires careful testing
- Harder to debug client-specific issues

---

## Environment Variables

### Template Variables

```bash
# MongoDB (required)
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net
MONGODB_DB=database_name

# Gmail SMTP (required for contact form)
GMAIL_USER=business-email@gmail.com
GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx  # 16-char app password
CONTACT_NOTIFICATION_EMAIL=admin@example.com

# Optional: Analytics
NEXT_PUBLIC_VERCEL_ANALYTICS_ID=
```

### Generating Gmail App Password

1. Go to https://myaccount.google.com/apppasswords
2. Select "Mail" and "Windows Computer" (or appropriate device)
3. Google generates a 16-character password
4. Copy it (spaces optional) to `GMAIL_APP_PASSWORD`

**Note:** Requires 2-step verification on the Google account.

### Securing Secrets

**DO NOT:**
- Commit `.env.local` to Git
- Share passwords in chat/email
- Use personal Gmail accounts in production

**DO:**
- Use Vercel Secrets or GitHub Secrets
- Use managed services (Vercel, GitHub) to inject at deploy time
- Rotate passwords quarterly
- Use separate Gmail accounts per environment (staging, production)

---

## Database Management

### Initial Setup for a New Client

```bash
# 1. Create MongoDB database (Atlas or local)
# Note the connection URI and database name

# 2. Seed template data
MONGODB_URI=mongodb+srv://... MONGODB_DB=client-prod npm run seed:template

# 3. Verify in MongoDB Atlas or CLI
mongo "mongodb+srv://..." --authenticationDatabase admin
> use client-prod
> db.siteContent.findOne({key: "site"})
```

### Updating a Client's Database (Post-Deployment)

The seed command is **non-destructive** (refuses non-empty databases). To update:

**Option 1: Direct MongoDB update (for small changes)**
```bash
# Use MongoDB Atlas UI or mongosh CLI
db.productCategories.updateOne(
  {slug: "general"},
  {$set: {label: "New Label"}}
)
```

**Option 2: CMS (future)**
Once the CMS is integrated, staff can manage content via web UI.

### Backup & Restore

**Backup (Atlas):**
```bash
# Automated in Atlas (Cluster > Backups > Create Backup)
# Or manual snapshot before major changes
```

**Manual backup with mongodump:**
```bash
mongodump \
  --uri="mongodb+srv://user:pass@cluster.mongodb.net/client-prod" \
  --out=./backups/client-prod-$(date +%Y%m%d)
```

**Restore:**
```bash
mongorestore \
  --uri="mongodb+srv://user:pass@cluster.mongodb.net/client-prod" \
  ./backups/client-prod-20240101
```

---

## Monitoring & Logs

### Vercel Logs

```bash
# Real-time logs
vercel logs --follow

# View past deployments
vercel ls

# Check specific deployment
vercel inspect [deployment-url]
```

### Database Monitoring (MongoDB Atlas)

1. Go to Cluster > Monitoring
2. Watch:
   - Query Performance
   - Replication Lag
   - Connection Count

### Application Monitoring

**Recommended tools:**
- Vercel Analytics (built-in)
- Sentry (error tracking)
- New Relic or Datadog (APM)

### Contact Form Issues

Check these logs if emails aren't sending:

```bash
# 1. Vercel logs (see above)
# 2. MongoDB: db.contacts.find({status: "pending_confirmation"})
# 3. Check confirmationStatus and notificationStatus fields
# 4. Verify Gmail credentials are correct
# 5. Check Gmail security: https://myaccount.google.com/security
```

---

## Troubleshooting

### "MONGODB_URI not configured"
- Verify environment variables in Vercel > Settings > Environment Variables
- Redeploy after adding variables: `vercel --prod`

### "GMAIL credentials error"
- Verify app password has no extra spaces
- Check 2-step verification is enabled on Gmail account
- Try logging in to Gmail to ensure account is active

### Deployment hangs
- Check `.vercelignore` to ensure large files aren't uploaded
- Verify build command: `npm run build`
- Check `vercel logs --follow` for real-time errors

### Slow database queries
- Check MongoDB Atlas indexes
- Monitor slow query log in Atlas
- Consider caching frequently-accessed data

---

## Next Steps

1. **Push to GitHub** (this guide assumes repo is already created)
2. **Connect to Vercel** (via dashboard or CLI)
3. **Set environment variables**
4. **Deploy:** `git push` (automatic)
5. **Test contact form** with real Gmail credentials
6. **Monitor logs** after first deployment

For multi-client setup, repeat steps 1–5 for each client (using Option A or B above).
