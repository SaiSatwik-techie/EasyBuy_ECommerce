# Vercel Deployment Step-by-Step Guide

## PART 1: Initialize Git Repository

### Step 1: Open PowerShell in Project Directory
```powershell
# Navigate to project folder
cd "C:\Users\saisa\OneDrive\Desktop\Ecommerce"

# Verify you're in the right place
Get-Location
# Should show: C:\Users\saisa\OneDrive\Desktop\Ecommerce
```

### Step 2: Initialize Git
```powershell
# Check if already initialized
git status

# If error "not a git repository", run:
git init

# Configure git (one time)
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

### Step 3: Add All Files
```powershell
git add .
```

### Step 4: Create First Commit
```powershell
git commit -m "Initial commit - Ecommerce app ready for deployment"
```

### Step 5: Create GitHub Repository

**On GitHub:**
1. Go to https://github.com/new
2. Repository name: `ecommerce` (or your preferred name)
3. Description: "E-commerce website with React, Firebase, and Stripe"
4. Choose: **Public** (so Vercel can access it)
5. Do NOT check "Initialize with README" (you already have code)
6. Click "Create repository"

**Copy the commands shown** (should look like):
```
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ecommerce.git
git push -u origin main
```

### Step 6: Connect to GitHub and Push Code
```powershell
# Paste the commands from GitHub:
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ecommerce.git
git push -u origin main

# When prompted, enter your GitHub token or password
```

---

## PART 2: Get Environment Variables

### Step 2.1: Firebase Configuration
1. Go to https://console.firebase.google.com
2. Click your project
3. Click ⚙️ Settings → Project Settings
4. Under "Your apps" → Click the web app
5. Copy these values:
   - `apiKey` → `VITE_FIREBASE_API_KEY`
   - `authDomain` → `VITE_FIREBASE_AUTH_DOMAIN`
   - `projectId` → `VITE_FIREBASE_PROJECT_ID`
   - `storageBucket` → `VITE_FIREBASE_STORAGE_BUCKET`
   - `messagingSenderId` → `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `appId` → `VITE_FIREBASE_APP_ID`

### Step 2.2: EmailJS Configuration
1. Go to https://dashboard.emailjs.com
2. In left sidebar, click "Account"
3. Copy:
   - Service ID → `VITE_EMAILJS_SERVICE_ID`
   - Public Key → `VITE_EMAILJS_PUBLIC_KEY`

4. Click "Email Templates" in sidebar
5. Copy the Template ID → `VITE_EMAILJS_TEMPLATE_ID`

### Step 2.3: Stripe Configuration
1. Go to https://dashboard.stripe.com
2. Click "Developers" → "API Keys"
3. Copy "Publishable key" → `VITE_STRIPE_PUBLIC_KEY`

**Keep all these values saved** - you'll need them in next step!

---

## PART 3: Deploy to Vercel

### Step 3.1: Connect to Vercel
1. Go to https://vercel.com/dashboard
2. Click "Add New..." → "Project"
3. Click "Import Git Repository"
4. Paste your GitHub URL: `https://github.com/YOUR_USERNAME/ecommerce`
5. Click "Import"

### Step 3.2: Configure Project Settings
**Basic Configuration:**
- Framework Preset: **React**
- Build Command: `npm run build` (should auto-fill)
- Output Directory: `dist` (should auto-fill)
- Install Command: `npm ci` (should auto-fill)

**Environment Variables:**
Click "Environment Variables" and add each one:

```
Variable Name                          Value
─────────────────────────────────────  ──────────────────
VITE_FIREBASE_API_KEY                  [from Firebase]
VITE_FIREBASE_AUTH_DOMAIN              [from Firebase]
VITE_FIREBASE_PROJECT_ID               [from Firebase]
VITE_FIREBASE_STORAGE_BUCKET           [from Firebase]
VITE_FIREBASE_MESSAGING_SENDER_ID      [from Firebase]
VITE_FIREBASE_APP_ID                   [from Firebase]
VITE_EMAILJS_SERVICE_ID                [from EmailJS]
VITE_EMAILJS_TEMPLATE_ID               [from EmailJS]
VITE_EMAILJS_PUBLIC_KEY                [from EmailJS]
VITE_STRIPE_PUBLIC_KEY                 [from Stripe]
```

**For each variable:**
1. Enter variable name
2. Enter value
3. Click "Add"
4. Repeat for all 10 variables

### Step 3.3: Deploy
1. Click "Deploy"
2. Wait 2-3 minutes for build to complete
3. When done, you'll see:
   ✅ **"Congratulations! Your site is live!"**
4. Click "Visit" to see your live site!

---

## PART 4: Setup Custom Domain (Optional)

### Step 4.1: Add Custom Domain
1. In Vercel Dashboard, click your project
2. Click "Settings" → "Domains"
3. Enter your domain name
4. Follow Vercel's instructions to update DNS

**If you don't have a domain, you can skip this and use Vercel's free domain**

---

## PART 5: Testing Your Deployment

### Test Checklist:
- [ ] Home page loads
- [ ] Products display
- [ ] Search works
- [ ] Add to cart works
- [ ] Complete checkout flow
- [ ] Receive order confirmation email
- [ ] Order appears in Order History
- [ ] Can login/register
- [ ] Email verification works
- [ ] Mobile responsive

### Common Issues & Fixes:

**Issue: Build fails**
```
Solution: Check terminal logs, usually missing environment variables
Action: Add missing vars to Vercel → Settings → Environment Variables
```

**Issue: Blank page or 404**
```
Solution: Vercel might not recognize SPA routing
Action: Create vercel.json in root:
```

Create this file:
```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/" }
  ]
}
```

**Issue: Emails not sending**
```
Solution: EmailJS might be blocked in production
Action: Check CORS settings in EmailJS dashboard
```

**Issue: Firebase auth fails**
```
Solution: Firebase auth domain not in allowed list
Action: In Firebase Console → Authentication → Settings
Add Vercel domain to allowed domains
```

---

## PART 6: Monitoring & Maintenance

### Check Deployment Status
1. Go to https://vercel.com/dashboard
2. Click your project name
3. You'll see:
   - Deployment history
   - Build logs
   - Analytics
   - Error logs

### View Live Site
- Your Vercel URL: `https://your-project-name.vercel.app`
- Or your custom domain if you set one up

### Redeploy After Code Changes
```powershell
# From your local machine:
git add .
git commit -m "Description of changes"
git push origin main

# Vercel automatically redeploys!
```

---

## Summary of Your Live Site Info

Once deployed, save this info:

```
Project Name: ecommerce
Vercel URL: https://ecommerce.vercel.app (or your custom domain)
GitHub Repo: https://github.com/YOUR_USERNAME/ecommerce
Firebase Project: [Your Firebase project name]
EmailJS Service: [Your EmailJS account]
Stripe Account: [Your Stripe account]
```

---

## Next Steps After Deployment

1. **Setup email domain** (EmailJS):
   - Verify your email domain for production
   - Update email templates with your branding

2. **Enable production mode**:
   - Stripe: Activate live keys (currently in test mode)
   - Firebase: Update security rules for production

3. **Setup Analytics**:
   - Enable Google Analytics
   - Track user behavior and conversions

4. **Backup & Security**:
   - Enable Firebase backups
   - Setup API key restrictions
   - Review Firebase security rules

---

## Emergency: Rollback to Previous Version

If something breaks:
1. Go to Vercel Dashboard
2. Click your project
3. Go to "Deployments"
4. Find the last working deployment
5. Click the three dots (•••)
6. Click "Promote to Production"

Done! Your site is back online!

---

## Questions?

- Vercel Docs: https://vercel.com/docs
- Firebase Docs: https://firebase.google.com/docs
- EmailJS Docs: https://www.emailjs.com/docs
- Stripe Docs: https://stripe.com/docs
