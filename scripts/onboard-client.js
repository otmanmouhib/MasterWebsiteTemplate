#!/usr/bin/env node

/**
 * Client Onboarding Script
 * Automates the process of setting up a new client website
 * 
 * Usage:
 *   node scripts/onboard-client.js <client-name> <domain>
 * 
 * Example:
 *   node scripts/onboard-client.js "acme-corp" "acme.com"
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(query) {
  return new Promise((resolve) => rl.question(query, resolve));
}

async function main() {
  console.log('\n╔════════════════════════════════════════╗');
  console.log('║   Master Website Template - Onboarding  ║');
  console.log('╚════════════════════════════════════════╝\n');

  const args = process.argv.slice(2);
  let clientName = args[0];
  let clientDomain = args[1];

  if (!clientName) {
    clientName = await question('Enter client name (lowercase, no spaces): ');
  }
  if (!clientDomain) {
    clientDomain = await question('Enter client domain (e.g., client.com): ');
  }

  const clientBusinessName = await question('Enter client business name (for branding): ');
  const mongoUri = await question('Enter MongoDB connection URI (or press Enter for staging): ');
  const mongoDb = await question(`Enter MongoDB database name (default: ${clientName}-prod): `) || `${clientName}-prod`;
  const gmailUser = await question('Enter Gmail address for contact notifications: ');
  const gmailPassword = await question('Enter Gmail app password (or press Enter to skip): ');
  const notificationEmail = await question('Enter admin email for contact notifications: ');
  const githubRepo = await question('Enter GitHub repository URL (optional): ');

  console.log('\n📦 Creating client setup...\n');

  // Validate inputs
  if (!/^[a-z0-9-]+$/.test(clientName)) {
    console.error('❌ Client name must be lowercase alphanumeric with hyphens');
    process.exit(1);
  }

  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(clientDomain)) {
    console.error('❌ Invalid domain format');
    process.exit(1);
  }

  // Create client directory
  const clientDir = path.join(process.cwd(), 'clients', clientName);
  if (!fs.existsSync(path.join(process.cwd(), 'clients'))) {
    fs.mkdirSync(path.join(process.cwd(), 'clients'));
  }

  // Create .env.client file
  const envContent = `# ${clientBusinessName} - Environment Variables
# Generated: ${new Date().toISOString()}
# 
# Production environment. For staging, use separate credentials.
# Never commit this file to Git!

# MongoDB Configuration
MONGODB_URI=${mongoUri || 'mongodb+srv://user:password@cluster.mongodb.net/'}
MONGODB_DB=${mongoDb}

# Gmail SMTP Configuration (for contact form emails)
GMAIL_USER=${gmailUser}
GMAIL_APP_PASSWORD=${gmailPassword || 'xxxx xxxx xxxx xxxx'}
CONTACT_NOTIFICATION_EMAIL=${notificationEmail}

# Client Metadata
CLIENT_NAME=${clientName}
CLIENT_DOMAIN=${clientDomain}
CLIENT_BUSINESS_NAME=${clientBusinessName}

# Optional: Vercel Analytics
NEXT_PUBLIC_VERCEL_ANALYTICS_ID=
`;

  fs.writeFileSync(path.join(clientDir, '.env.production.local'), envContent);
  console.log(`✓ Created .env.production.local`);

  // Create vercel.json per client
  const vercelConfig = {
    name: `${clientName}-website`,
    buildCommand: 'npm run build',
    devCommand: 'npm run dev',
    installCommand: 'npm install',
    framework: 'nextjs',
    nodejs: '20.x',
    env: [
      'MONGODB_URI',
      'MONGODB_DB',
      'GMAIL_USER',
      'GMAIL_APP_PASSWORD',
      'CONTACT_NOTIFICATION_EMAIL',
    ],
    regions: ['cdg1', 'fra1', 'lhr1'],
    domains: [clientDomain],
  };

  fs.writeFileSync(
    path.join(clientDir, 'vercel.client.json'),
    JSON.stringify(vercelConfig, null, 2)
  );
  console.log(`✓ Created vercel.client.json`);

  // Create README for client
  const readmeContent = `# ${clientBusinessName} Website

This is a customized instance of the Master Website Template.

## Local Development

\`\`\`bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run tests
npm run test:contact

# Production build
npm run build
\`\`\`

## Environment Variables

Copy \`.env.production.local\` to \`.env.local\` for local development.

**Required variables:**
- \`MONGODB_URI\` — MongoDB connection string
- \`MONGODB_DB\` — Database name
- \`GMAIL_USER\` — Gmail address for contact notifications
- \`GMAIL_APP_PASSWORD\` — Gmail app password (from https://myaccount.google.com/apppasswords)
- \`CONTACT_NOTIFICATION_EMAIL\` — Email to receive contact submissions

## Deployment

### First Deploy
1. Create new GitHub repository: \`${githubRepo || 'https://github.com/YOUR_ORG/' + clientName + '-website'}\`
2. Connect to Vercel: https://vercel.com/import
3. Set environment variables in Vercel > Settings > Environment Variables
4. Add custom domain: \`${clientDomain}\`

### Updating Content
- Edit database directly (MongoDB Atlas UI) OR
- Use CMS (when available)

### Monitoring
- Vercel logs: \`vercel logs --follow\`
- Database: https://cloud.mongodb.com
- Contact submissions: Check \`contacts\` collection in MongoDB

## Branding

This deployment is customized for ${clientBusinessName}.

**Colors:**
- Primary: #3c74a7 (blue)
- Secondary: #3f9851 (green)

To change colors, update \`tailwind.config.js\`.

## Support

For template issues: https://github.com/YOUR_ORG/master-website-template/issues

---

**Client:** ${clientName}
**Domain:** ${clientDomain}
**Setup Date:** ${new Date().toISOString().split('T')[0]}
`;

  fs.writeFileSync(
    path.join(clientDir, 'README.md'),
    readmeContent
  );
  console.log(`✓ Created README.md`);

  // Create onboarding checklist
  const checklistContent = `# ${clientBusinessName} - Onboarding Checklist

## Setup Completed ✓
- [x] Client directory created
- [x] Environment variables file generated
- [x] Vercel configuration created

## Next Steps

### 1. GitHub Repository
- [ ] Create GitHub repository: \`${clientName}-website\`
- [ ] Add team members as collaborators
- [ ] Enable branch protection for main branch
- [ ] Enable auto-merge for preview deployments

### 2. MongoDB Database
- [ ] Create MongoDB Atlas cluster: \`${clientName}-prod\`
- [ ] Create database user with restricted permissions
- [ ] Seed template data: \`MONGODB_URI=... MONGODB_DB=${mongoDb} npm run seed:template\`
- [ ] Verify data exists: \`mongosh "mongodb+srv://..." --eval "use ${mongoDb}; db.siteContent.find().count()"\`

### 3. Gmail Setup
- [ ] Create Gmail account for \`${gmailUser}\` (or use existing)
- [ ] Enable 2-step verification
- [ ] Generate app password: https://myaccount.google.com/apppasswords
- [ ] Update \`.env.production.local\` with app password

### 4. Vercel Deployment
- [ ] Create Vercel project (or link existing)
- [ ] Connect GitHub repository
- [ ] Set environment variables in Vercel:
  - MONGODB_URI
  - MONGODB_DB
  - GMAIL_USER
  - GMAIL_APP_PASSWORD
  - CONTACT_NOTIFICATION_EMAIL
- [ ] Add custom domain: \`${clientDomain}\`
- [ ] Configure DNS records (Vercel will provide)
- [ ] Wait 1-2 hours for SSL certificate

### 5. Testing
- [ ] Visit \`${clientDomain}\` in browser
- [ ] Check all pages load correctly
- [ ] Test contact form (send test submission)
- [ ] Verify email received in \`${notificationEmail}\`
- [ ] Check database: \`db.contacts.findOne()\`

### 6. Launch Preparation
- [ ] Update site content (branding, text, images)
- [ ] Add team as contacts in website
- [ ] Set up monitoring (Vercel analytics, Slack notifications)
- [ ] Configure email forwarding/aliases
- [ ] Plan content update workflow

### 7. Launch
- [ ] Review final site
- [ ] Update DNS to point to Vercel
- [ ] Announce to public
- [ ] Monitor logs (vercel logs --follow)

### 8. Post-Launch
- [ ] Monitor contact submissions daily
- [ ] Check database performance
- [ ] Set up backup routine
- [ ] Document any customizations

## Credentials & Access

**MongoDB:**
- Cluster: \`${mongoDb}\`
- URI: (in .env.production.local)
- Dashboard: https://cloud.mongodb.com

**Vercel:**
- Project: \`${clientName}-website\`
- Dashboard: https://vercel.com
- Domain: ${clientDomain}

**Gmail:**
- Account: ${gmailUser}
- App Password: (in .env.production.local, never share)
- Settings: https://myaccount.google.com/security

## Support

**Template Issues:**
Contact: https://github.com/YOUR_ORG/master-website-template/issues

**Client-Specific Questions:**
Contact: (your support email)

---

Generated: ${new Date().toISOString()}
Client: ${clientName}
`;

  fs.writeFileSync(
    path.join(clientDir, 'ONBOARDING.md'),
    checklistContent
  );
  console.log(`✓ Created ONBOARDING.md`);

  // Print summary
  console.log('\n╔════════════════════════════════════════╗');
  console.log('║          Setup Complete! ✓             ║');
  console.log('╚════════════════════════════════════════╝\n');

  console.log(`Client Name:          ${clientName}`);
  console.log(`Domain:               ${clientDomain}`);
  console.log(`Business Name:        ${clientBusinessName}`);
  console.log(`Database:             ${mongoDb}`);
  console.log(`Setup Directory:      clients/${clientName}/`);
  console.log('\nGenerated Files:');
  console.log(`  • .env.production.local`);
  console.log(`  • vercel.client.json`);
  console.log(`  • README.md`);
  console.log(`  • ONBOARDING.md`);

  console.log('\n📋 Next Steps:');
  console.log(`\n1. Create GitHub repository for ${clientName}-website`);
  console.log(`2. Update MongoDB database with template data`);
  console.log(`3. Connect repository to Vercel`);
  console.log(`4. Set environment variables in Vercel`);
  console.log(`5. Add custom domain ${clientDomain}`);
  console.log(`6. Follow ONBOARDING.md checklist`);

  console.log(`\n📁 Setup files: clients/${clientName}/`);
  console.log('\n✨ Documentation: docs/CLUSTER_DEPLOYMENT.md\n');

  rl.close();
}

main().catch((error) => {
  console.error('❌ Error:', error.message);
  process.exit(1);
});
