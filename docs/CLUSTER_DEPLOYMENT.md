# Cluster Deployment: Managing Multiple Clients

This guide covers deploying and managing the Master Website Template across a cluster of clients with separate databases, domains, and infrastructure.

## Table of Contents

1. [Architecture](#architecture)
2. [Client Onboarding](#client-onboarding)
3. [Database Isolation](#database-isolation)
4. [Domain Management](#domain-management)
5. [Credential Management](#credential-management)
6. [Deployment Automation](#deployment-automation)
7. [Monitoring Multi-Client Stack](#monitoring-multi-client-stack)
8. [Disaster Recovery](#disaster-recovery)

---

## Architecture

### Deployment Model

```
GitHub (Master Template)
    ↓
├─── Client 1 (Vercel Project)
│    ├── Domain: client1.com
│    ├── MongoDB: client1-prod (Atlas)
│    ├── Credentials: Separate Gmail account
│    └── Auto-deploy on push
│
├─── Client 2 (Vercel Project)
│    ├── Domain: client2.com
│    ├── MongoDB: client2-prod (Atlas)
│    ├── Credentials: Separate Gmail account
│    └── Auto-deploy on push
│
└─── Client N (Vercel Project)
     ├── Domain: clientN.com
     ├── MongoDB: clientN-prod (Atlas)
     ├── Credentials: Separate Gmail account
     └── Auto-deploy on push
```

**Key principles:**
- **Template as source of truth** in GitHub (master branch)
- **Per-client database isolation** (no shared data between clients)
- **Independent deployment** (each client can be deployed separately)
- **Separate credentials** (no cross-client access risk)

---

## Client Onboarding

### Step 1: Create Client Repository

```bash
# 1. Clone template to local directory
git clone https://github.com/YOUR_ORG/master-website-template.git client-name

# 2. Create new GitHub repository
gh repo create client-name-website \
  --private \
  --description "Website for Client Name"

# 3. Push to new repository
cd client-name
git remote set-url origin https://github.com/YOUR_ORG/client-name-website.git
git push -u origin main

# 4. Protect main branch (require PR reviews)
gh repo edit --enable-auto-merge
```

### Step 2: Create MongoDB Database

```bash
# 1. Go to MongoDB Atlas: https://cloud.mongodb.com
# 2. Create new project: "Client Name"
# 3. Create cluster: "client-name-prod" (M5 or higher)
# 4. Create database user with read-write permissions
# 5. Whitelist Vercel IPs (or use Vercel integration)
# 6. Copy connection URI

# Example URI:
# mongodb+srv://client_user:PASSWORD@client-name-prod.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

### Step 3: Seed Client Database

```bash
# From the client's local clone:
MONGODB_URI="mongodb+srv://..." \
MONGODB_DB="client-name-prod" \
npm run seed:template

# Verify:
mongosh "mongodb+srv://..."
> use client-name-prod
> db.siteContent.findOne({key: "site"})
# Should return site document
```

### Step 4: Create Vercel Project

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Link project
cd ../client-name
vercel link
# Select "Create new project"
# Project name: client-name-website

# Or via Vercel dashboard: https://vercel.com/import
# → Select GitHub repo
# → Configure environment variables (see Step 5)
```

### Step 5: Set Environment Variables

```bash
# In Vercel dashboard > Project > Settings > Environment Variables

# Production environment
MONGODB_URI=mongodb+srv://user:pass@client-name-prod.xxxxx.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB=client-name-prod
GMAIL_USER=client-business@gmail.com
GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx
CONTACT_NOTIFICATION_EMAIL=admin@client.com
NODE_ENV=production

# Preview environment (staging)
MONGODB_URI=mongodb+srv://user:pass@client-name-staging.xxxxx.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB=client-name-staging
GMAIL_USER=client-business+staging@gmail.com
GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx
CONTACT_NOTIFICATION_EMAIL=admin-staging@client.com
NODE_ENV=development
```

### Step 6: Configure Custom Domain

```bash
# In Vercel > Project > Settings > Domains
# 1. Add domain: client.com
# 2. Vercel shows DNS records to add:
#    Type: CNAME
#    Name: (blank for root, or www)
#    Value: cname.vercel-dns.com

# 3. Add records to your DNS provider (GoDaddy, Cloudflare, Route53, etc.)

# 4. Verify: ping client.com (should resolve to Vercel IP)

# 5. Vercel auto-provisions SSL certificate (1-2 hours)
```

### Step 7: First Deployment

```bash
# Push to GitHub (triggers automatic Vercel deployment)
git push origin main

# Monitor deployment
vercel ls

# View live site
# https://client.com (or preview URL)

# Check logs
vercel logs --follow
```

---

## Database Isolation

### Schema Consistency

All clients share the same schema (defined in [data/contentSchema.ts](../data/contentSchema.ts)):

```typescript
// Collections present in every client database:
- siteContent
- serviceCategories
- services
- productCategories
- products
- boutiqueCategories
- boutique
- newsCategories
- news
- references
- certifications
- contacts (submissions)
- contactVerifications (temporary)
- contactRateLimits (temporary)
```

### Data Separation Verification

```bash
# Check that databases are independent:
mongosh "mongodb+srv://client1_user:pass@cluster.mongodb.net/client1-prod"
> db.siteContent.findOne({key: "site"})
{ _id: ObjectId(...), key: "site", name: "Client 1 Business" }

mongosh "mongodb+srv://client2_user:pass@cluster.mongodb.net/client2-prod"
> db.siteContent.findOne({key: "site"})
{ _id: ObjectId(...), key: "site", name: "Client 2 Business" }

# Different databases, different content ✓
```

### TTL Index Setup

The application auto-creates TTL indexes on first deployment:
- `contactVerifications` → expires after 10 minutes
- `contactRateLimits` → expires after 1 hour

Verify in MongoDB Atlas > Cluster > Collections > Indexes.

---

## Domain Management

### DNS Setup per Client

| Client | Domain | Vercel DNS | Email |
|--------|--------|-----------|-------|
| Client 1 | client1.com | cname.vercel-dns.com | business@client1.com |
| Client 2 | client2.com | cname.vercel-dns.com | business@client2.com |
| Client 3 | subdomain.clientsite.com | cname.vercel-dns.com | business@clientsite.com |

### HTTPS & SSL

Vercel auto-provisions and renews SSL certificates. No manual configuration needed.

### Subdomain Strategy (Optional)

If using subdomains instead of separate domains:

```
master.example.com        (staging/admin)
client1.example.com       (Client 1)
client2.example.com       (Client 2)
```

**DNS Setup (wildcard):**
```
*.example.com    CNAME    cname.vercel-dns.com
```

**Vercel Configuration:**
1. Add each subdomain as separate project OR
2. Use middleware (see [DEPLOYMENT.md](DEPLOYMENT.md#option-b-single-vercel-project-with-environment-switching))

---

## Credential Management

### Separating Credentials per Environment

**DO NOT** use the same Gmail account across all clients (security risk).

**Setup:**
1. Create separate Gmail accounts per client per environment
   - `client1-prod@gmail.com` (production)
   - `client1-staging@gmail.com` (staging)
   - `client2-prod@gmail.com` (production)
   - `client2-staging@gmail.com` (staging)

2. Enable 2-step verification on each account
3. Generate app passwords: https://myaccount.google.com/apppasswords
4. Store in Vercel > Environment Variables (never in code)

### Credential Rotation

```bash
# Every 90 days:
1. Generate new app password in Gmail
2. Update in Vercel > Settings > Environment Variables
3. Redeploy: vercel --prod
4. Verify emails send successfully
5. Delete old app password from Gmail
```

### Vercel Secrets Best Practices

```bash
# DO: Use Vercel's built-in secrets
vercel env add GMAIL_APP_PASSWORD
# (interactive prompt)

# DO: Set per-environment
vercel env add GMAIL_APP_PASSWORD --environment production
vercel env add GMAIL_APP_PASSWORD --environment preview

# DO: Rotate regularly
vercel env rm GMAIL_APP_PASSWORD
vercel env add GMAIL_APP_PASSWORD (new password)

# DON'T: Commit .env files to Git
# DON'T: Share passwords via email or chat
# DON'T: Use personal credentials for business deployments
```

---

## Deployment Automation

### GitHub Actions for Automated Testing

Create `.github/workflows/test.yml`:

```yaml
name: Test & Build

on:
  push:
    branches: [main, staging]
  pull_request:
    branches: [main, staging]

jobs:
  test:
    runs-on: ubuntu-latest
    services:
      mongodb:
        image: mongo:latest
        options: >-
          --health-cmd mongosh
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 27017:27017

    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      
      - run: npm install
      - run: npm run build
      - run: npm run test:contact
      - run: npm run lint

  notify:
    runs-on: ubuntu-latest
    needs: test
    if: failure()
    steps:
      - name: Notify on failure
        run: |
          echo "Build failed! Check GitHub Actions."
          # Optional: Send to Slack, Discord, email, etc.
```

### Vercel Deployment Notifications

**Setup Slack notifications:**
1. Vercel > Settings > Integrations > Slack
2. Connect Slack workspace
3. Select channels for deployment notifications

---

## Monitoring Multi-Client Stack

### Centralized Logging

**Option 1: Vercel Analytics (Built-in)**
```bash
vercel analytics

# Shows per-project:
# - Response times
# - Error rates
# - Region performance
```

**Option 2: ELK Stack / Datadog / New Relic**

Add to your CI/CD:
```bash
# Send logs from all clients to central monitoring
npm install --save-dev winston-datadog
```

### Database Performance Monitoring

```bash
# In MongoDB Atlas (each client database):
# 1. Cluster > Monitoring > Charts
#    - Query count
#    - Replication lag
#    - Connections
# 2. Performance Advisor
#    - Slow queries
#    - Missing indexes
# 3. Database Profiler
#    - Detailed query logs
```

### Contact Form Health Check

```bash
# Script to monitor across all clients (run daily via cron):
#!/bin/bash

CLIENTS=("client1" "client2" "client3")
for client in "${CLIENTS[@]}"; do
  echo "Checking $client..."
  
  # Count pending contact submissions
  mongosh "mongodb+srv://..." --eval "
    use ${client}-prod
    db.contacts.countDocuments({status: 'pending_confirmation'})
  "
  
  # Alert if > 5 pending
  pending=$(mongosh "mongodb+srv://..." --eval "
    use ${client}-prod
    db.contacts.countDocuments({status: 'pending_confirmation'})
  ")
  
  if [ "$pending" -gt 5 ]; then
    echo "⚠️ ALERT: $client has $pending pending contact submissions"
    # Send to Slack, email, etc.
  fi
done
```

---

## Disaster Recovery

### Backup Strategy

**Automated (Atlas):**
- MongoDB Atlas automatically backs up all data every 6 hours
- Backups retained for 35 days
- 1-click restore available in Atlas UI

**Manual backup (before major updates):**
```bash
for client in client1 client2 client3; do
  mongodump \
    --uri="mongodb+srv://user:pass@${client}-prod.xxxxx.mongodb.net/${client}-prod" \
    --out=./backups/${client}-$(date +%Y%m%d-%H%M%S)
done
```

### Restore Procedure

```bash
# If database is corrupted:

# 1. Create new database (don't overwrite existing)
# 2. Restore from backup
mongorestore \
  --uri="mongodb+srv://user:pass@cluster.mongodb.net/client-name-restore" \
  ./backups/client-name-20240101-120000

# 3. Verify data
mongosh "mongodb+srv://..." 
> use client-name-restore
> db.siteContent.find().count()

# 4. If good, rename database or update MONGODB_DB in Vercel
# 5. If bad, re-restore from earlier backup

# 6. Update Vercel environment variable
vercel env add MONGODB_DB client-name-restore
vercel --prod
```

### Rollback Deployment

```bash
# If broken deployment, revert to previous version:
git revert HEAD
git push

# Or redeploy specific commit:
vercel rollback

# Check logs:
vercel logs --follow
```

---

## Checklist: Deploying a New Client

- [ ] Repository created on GitHub
- [ ] MongoDB database created (Atlas or self-hosted)
- [ ] Database seeded with `npm run seed:template`
- [ ] Vercel project created and linked to GitHub
- [ ] Environment variables set (MONGODB_*, GMAIL_*, etc.)
- [ ] Custom domain configured (DNS records added)
- [ ] Gmail app password generated and stored
- [ ] SSL certificate provisioned (wait 1-2 hours)
- [ ] Contact form tested (send test email, verify delivery)
- [ ] Logs monitored for errors (vercel logs --follow)
- [ ] Backup plan documented
- [ ] Monitoring/alerting configured
- [ ] Team documentation updated

---

## Scaling Considerations

### Performance at 50+ Clients

**Load distribution:**
- Each client runs on Vercel's global CDN (auto-distributed)
- MongoDB connections: Use connection pooling (default in Vercel)
- Each client's database is independent (scales horizontally)

**Cost estimate (per client, annual):**
- Vercel: ~$10–50/month (depending on traffic)
- MongoDB: ~$10–100/month (M5 cluster with backups)
- Domain: ~$10–15/month
- **Total: ~$30–165/month per client**

### Database Optimization

```bash
# As clients grow, monitor these indexes:

# 1. Services/Products lookup by category
db.services.createIndex({poleId: 1, domainId: 1})
db.products.createIndex({poleId: 1, domainId: 1})

# 2. Contact submissions by date (for CMS listing)
db.contacts.createIndex({createdAt: -1})

# 3. Contact verification cleanup (TTL)
# (Already auto-created by app)
db.contactVerifications.createIndex({createdAt: 1}, {expireAfterSeconds: 600})
```

---

## Support & Troubleshooting

### Common Issues

**Issue: Deploy fails, "MongoDB connection refused"**
```
Solution:
1. Check MONGODB_URI format
2. Verify MongoDB Atlas whitelist includes Vercel IPs
3. Try connecting locally: mongosh "mongodb+srv://..."
4. Check credentials in MONGODB_URI
```

**Issue: Contact form not sending emails**
```
Solution:
1. Verify GMAIL_USER and GMAIL_APP_PASSWORD in Vercel
2. Check 2-step verification enabled on Gmail
3. Try app password again (copy from Gmail)
4. Check vercel logs --follow for SMTP errors
5. Verify CONTACT_NOTIFICATION_EMAIL is set
```

**Issue: Slow page loads for one client**
```
Solution:
1. Check database query performance (Atlas > Performance Advisor)
2. Add missing indexes
3. Monitor MongoDB connections (should be < 20)
4. Check Vercel analytics for high latency
5. Scale MongoDB if needed
```

### Getting Help

- **Vercel docs:** https://vercel.com/docs
- **MongoDB docs:** https://docs.mongodb.com
- **GitHub issues:** Create issue in master template repo
- **Community:** Stack Overflow, Next.js Discord

---

## Next Steps

1. Create GitHub repository
2. Deploy template to Vercel
3. Test with real client data
4. Document client-specific customization process
5. Build client onboarding automation (optional)
6. Monitor first month of multi-client deployments
