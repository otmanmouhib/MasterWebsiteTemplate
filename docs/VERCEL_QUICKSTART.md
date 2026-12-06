# Quick Start: Vercel Deployment

This guide walks you through deploying the Master Website Template to Vercel for production.

## Prerequisites

- GitHub account with repository pushed (✓ already done)
- Vercel account (free tier OK): https://vercel.com
- MongoDB Atlas cluster (free tier M0 OK): https://cloud.mongodb.com
- Gmail account with app password configured

## Step 1: Create MongoDB Database

1. Go to https://cloud.mongodb.com
2. Sign up or log in
3. Create a new project (optional)
4. Create a cluster:
   - Name: `master-template-prod`
   - Region: Choose closest to you
   - Tier: M5 or higher (at least M2 for production)
5. Create database user:
   - Username: `template-app`
   - Password: (generate strong password)
6. Create database:
   - Name: `master_website_template_prod`
7. Whitelist Vercel IPs:
   - Go to Cluster > Security > IP Whitelist
   - Click "Add IP Address"
   - Select "Allow access from anywhere" (0.0.0.0/0)
   - For production, restrict to Vercel's known IP ranges
8. Get connection string:
   - Click "Connect" button
   - Select "Drivers"
   - Copy the connection URI
   - Replace `<password>` with your database user password

**Save this URI** — you'll need it in Vercel settings.

## Step 2: Configure Gmail

Gmail SMTP is used to send contact form emails.

1. Enable 2-step verification on your Google account:
   - Go to https://myaccount.google.com/security
   - Find "2-Step Verification" and enable it

2. Generate an app password:
   - Go to https://myaccount.google.com/apppasswords
   - Select "Mail" and "Windows Computer"
   - Google generates a 16-character password
   - **Copy exactly** (keep the spaces)

**Save this password** — you'll need it in Vercel settings.

## Step 3: Deploy to Vercel

### Option A: Via Vercel Dashboard (Easiest)

1. Go to https://vercel.com/import
2. Click "Import Git Repository"
3. Enter: `https://github.com/otmanmouhib/MasterWebsiteTemplate`
4. Click "Import"
5. Configure environment variables:
   - `MONGODB_URI` = your connection URI from Step 1
   - `MONGODB_DB` = `master_website_template_prod`
   - `GMAIL_USER` = your Gmail address
   - `GMAIL_APP_PASSWORD` = your 16-char password from Step 2
   - `CONTACT_NOTIFICATION_EMAIL` = admin email to receive contact submissions
6. Click "Deploy"
7. Wait 2-5 minutes for build to complete

Vercel does not automatically use your local `.env.local` file. Set the variables
for the Production environment in Vercel before deploying. The template uses
the Paris function region (`cdg1`); Hobby projects support one function region.

### Option B: Via Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy from repository directory
cd /path/to/MasterWebsiteTemplate
vercel --prod

# Follow prompts:
# - Project name: master-website-template
# - Directory: .
# - Build settings: (defaults OK)

# After deployment, set environment variables:
vercel env add MONGODB_URI
vercel env add MONGODB_DB
vercel env add GMAIL_USER
vercel env add GMAIL_APP_PASSWORD
vercel env add CONTACT_NOTIFICATION_EMAIL

# Redeploy with env vars
vercel --prod
```

## Step 4: Seed Template Data

Your deployed site is now live, but the database is empty. Seed it with example content.

```bash
# Option A: Local seed (then copy to Atlas)
MONGODB_URI="mongodb+srv://..." \
MONGODB_DB="master_website_template_prod" \
npm run seed:template

# Option B: SSH into Vercel container and seed (requires SSH access)
# (Not recommended for production)
```

**Note:** After seeding, verify data appears in MongoDB Atlas > Databases > Collections.

## Step 5: Add Custom Domain (Optional)

1. In Vercel > Project > Settings > Domains
2. Enter your domain: `yourdomain.com`
3. Vercel will show DNS records to add:
   - Type: CNAME
   - Name: (blank for root or www)
   - Value: `cname.vercel-dns.com`
4. Add these records in your domain registrar (GoDaddy, Namecheap, etc.)
5. Wait 1-2 hours for DNS propagation and SSL certificate generation

## Step 6: Test Deployment

1. Visit your Vercel URL: `https://master-website-template.vercel.app`
2. Navigate through pages (you should see seeded content)
3. Go to `/contact`
4. Submit a test contact form:
   - Enter your email
   - Wait for verification email (check spam)
   - Enter code from email
   - Fill out form and submit
   - Verify confirmation email arrives
5. Check database:
   ```bash
   mongosh "mongodb+srv://..."
   > use master_website_template_prod
   > db.contacts.findOne()
   ```
   Should show your test submission.

## Step 7: Monitor Deployment

```bash
# Check deployment status
vercel ls

# View real-time logs
vercel logs --follow

# Check specific deployment
vercel inspect [deployment-url]
```

## Troubleshooting

### "Build failed: ENOENT: no such file or directory"
- Clear Vercel cache: Vercel > Settings > Git > Clear cache
- Redeploy: `vercel --prod`

### "MONGODB_URI not configured"
- Verify environment variables in Vercel > Settings > Environment Variables
- Ensure you used `vercel --prod` to redeploy after adding variables

### "Contact form not sending emails"
- Check Gmail app password (no typos, correct spacing)
- Verify CONTACT_NOTIFICATION_EMAIL is set
- Check Vercel logs: `vercel logs --follow`
- Try manually connecting to Gmail SMTP:
  ```bash
  telnet smtp.gmail.com 587
  ```

### "SSL certificate not issued"
- Wait up to 2 hours after adding domain
- Verify DNS records are correct
- Check DNS propagation: https://www.dnschecker.org

## Next Steps

1. ✓ Database configured
2. ✓ Gmail set up
3. ✓ Deployed to Vercel
4. ✓ Custom domain added
5. Update content (branding, text, images) in MongoDB
6. Set up monitoring/alerts
7. Configure CMS (when available)
8. Plan backup strategy

## Useful Links

- Vercel docs: https://vercel.com/docs
- MongoDB Atlas: https://cloud.mongodb.com
- Gmail app passwords: https://myaccount.google.com/apppasswords
- Template documentation: docs/DEPLOYMENT.md, docs/CLUSTER_DEPLOYMENT.md

## Support

- **Template issues:** https://github.com/otmanmouhib/MasterWebsiteTemplate/issues
- **Vercel support:** https://vercel.com/support
- **MongoDB support:** https://www.mongodb.com/support

---

**Deployed! 🎉** Your site is now live and ready for traffic.
