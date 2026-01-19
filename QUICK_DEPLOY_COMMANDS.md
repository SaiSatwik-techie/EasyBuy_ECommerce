# 🚀 QUICK DEPLOYMENT COMMANDS

## Copy & Paste These Commands in PowerShell

### Step 1: Git Setup
```powershell
cd "C:\Users\saisa\OneDrive\Desktop\Ecommerce"
git init
git config --global user.name "Your Name"
git config --global user.email "your.email@gmail.com"
```

### Step 2: First Commit
```powershell
git add .
git commit -m "Initial commit - Ecommerce app ready for Vercel"
```

### Step 3: Add GitHub Remote & Push
```powershell
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ecommerce.git
git push -u origin main
```

**When asked for password:**
- Use GitHub Personal Access Token
- Get one at: https://github.com/settings/tokens

---

## What to Do Next

1. ✅ Run commands above
2. ✅ Go to GitHub: https://github.com/new (create new repo named `ecommerce`)
3. ✅ Copy commands shown on GitHub page and run them
4. ✅ Collect environment variables from Firebase, EmailJS, Stripe
5. ✅ Go to Vercel: https://vercel.com/dashboard
6. ✅ Click "Add New" → "Project"
7. ✅ Import your GitHub repository
8. ✅ Add all 10 environment variables
9. ✅ Click Deploy!

---

## Environment Variables Format

When adding to Vercel, add these exactly as shown:

```
VITE_FIREBASE_API_KEY = abc123xyz...
VITE_FIREBASE_AUTH_DOMAIN = myapp.firebaseapp.com
VITE_FIREBASE_PROJECT_ID = my-firebase-project
VITE_FIREBASE_STORAGE_BUCKET = my-firebase-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID = 123456789
VITE_FIREBASE_APP_ID = 1:123456789:web:abc123xyz...
VITE_EMAILJS_SERVICE_ID = service_xxx
VITE_EMAILJS_TEMPLATE_ID = template_xxx
VITE_EMAILJS_PUBLIC_KEY = xxx_public_key
VITE_STRIPE_PUBLIC_KEY = pk_test_xxx
```

---

## Future Updates (After Initial Deploy)

```powershell
# Make changes locally
git add .
git commit -m "Your changes description"
git push origin main

# That's it! Vercel automatically redeploys
```

---

## Files Ready for Deployment

These files are already in your repo:
- ✅ `vercel.json` - Handles SPA routing
- ✅ `.env.example` - Shows what variables needed
- ✅ `.gitignore` - Protects your secrets
- ✅ `package.json` - Has build scripts

---

## Total Time: ~40 minutes

- Git setup: 5 min
- GitHub: 5 min
- Collect secrets: 10 min
- Vercel setup & deploy: 15 min
- Testing: 10 min

---

See: VISUAL_DEPLOYMENT_GUIDE.md for detailed step-by-step with screenshots
See: VERCEL_DEPLOYMENT_GUIDE.md for complete documentation
