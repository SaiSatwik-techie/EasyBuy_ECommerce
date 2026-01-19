# Quick Deployment Checklist

## Before You Start
- [ ] GitHub account created (https://github.com/signup)
- [ ] Vercel account created (https://vercel.com - login with GitHub)
- [ ] All environment variables collected from Firebase, EmailJS, Stripe
- [ ] Project code ready (all changes committed)

## Phase 1: Git Setup (10 minutes)
```powershell
cd "C:\Users\saisa\OneDrive\Desktop\Ecommerce"
git init
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
git add .
git commit -m "Initial commit"
```

## Phase 2: Create GitHub Repo (5 minutes)
1. Go to https://github.com/new
2. Create repository: `ecommerce`
3. Choose: **Public**
4. Copy & run the commands shown:
```powershell
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ecommerce.git
git push -u origin main
```

## Phase 3: Collect Environment Variables (10 minutes)

### Firebase (https://console.firebase.google.com)
- [ ] VITE_FIREBASE_API_KEY
- [ ] VITE_FIREBASE_AUTH_DOMAIN
- [ ] VITE_FIREBASE_PROJECT_ID
- [ ] VITE_FIREBASE_STORAGE_BUCKET
- [ ] VITE_FIREBASE_MESSAGING_SENDER_ID
- [ ] VITE_FIREBASE_APP_ID

### EmailJS (https://dashboard.emailjs.com)
- [ ] VITE_EMAILJS_SERVICE_ID
- [ ] VITE_EMAILJS_TEMPLATE_ID
- [ ] VITE_EMAILJS_PUBLIC_KEY

### Stripe (https://dashboard.stripe.com)
- [ ] VITE_STRIPE_PUBLIC_KEY

## Phase 4: Deploy to Vercel (15 minutes)

1. Go to https://vercel.com/dashboard
2. Click "Add New..." → "Project"
3. Click "Import Git Repository"
4. Paste: `https://github.com/YOUR_USERNAME/ecommerce`
5. Click "Import"
6. Settings auto-fill:
   - Framework: React
   - Build: `npm run build`
   - Output: `dist`
7. Add all 10 environment variables
8. Click "Deploy"
9. Wait 2-3 minutes...
10. ✅ **See "Congratulations! Your site is live!"**

## Phase 5: Verify Deployment (10 minutes)

Test these on your live site:
- [ ] Home page loads
- [ ] Products display correctly
- [ ] Search functionality works
- [ ] Add product to cart
- [ ] Complete checkout with test card: 4242 4242 4242 4242
- [ ] Receive order confirmation email
- [ ] Order appears in Order History
- [ ] Can register new account
- [ ] Can login
- [ ] Works on mobile browser

## Your Live URLs

After deployment, you'll have:
- **Vercel URL**: `https://your-project-name.vercel.app`
- **GitHub Repo**: `https://github.com/YOUR_USERNAME/ecommerce`

## Total Time: ~40 minutes

---

## If Something Goes Wrong

**Build fails?**
- Check Environment Variables are all added
- View build logs in Vercel dashboard

**Pages show 404?**
- vercel.json is already created ✓
- Just redeploy

**Emails not sending?**
- Verify CORS in EmailJS settings
- Check template IDs match

**Firebase auth error?**
- Add Vercel domain to Firebase allowed domains
- Settings → Authentication → Authorized domains

---

## After Deployment

1. Share your site: `https://your-project-name.vercel.app`
2. Setup custom domain (optional): Settings → Domains
3. Enable Stripe live mode (when ready for real transactions)
4. Monitor analytics in Vercel dashboard

---

✅ **You're ready to deploy!**

For detailed guide, see: VERCEL_DEPLOYMENT_GUIDE.md
