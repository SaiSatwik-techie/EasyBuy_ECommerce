# 🚀 VERCEL DEPLOYMENT - COMPLETE VISUAL GUIDE

## STEP 1️⃣: Initialize Git Locally

**Open PowerShell** and run:

```powershell
cd "C:\Users\saisa\OneDrive\Desktop\Ecommerce"

# Already done - confirm git initialized:
git status
# Should show: "On branch master" or similar
```

If git not initialized:
```powershell
git init
git config user.name "Your Name"
git config user.email "your.email@gmail.com"
```

---

## STEP 2️⃣: Add Files to Git

```powershell
git add .
git commit -m "Initial commit - Ecommerce app"

# Verify files are tracked:
git log
```

---

## STEP 3️⃣: Create GitHub Repository

**Go to:** https://github.com/new

1. **Repository name:** `ecommerce`
2. **Description:** "E-commerce with React, Firebase, Stripe"
3. **Visibility:** Choose **PUBLIC** ✓
4. **Do NOT check** "Initialize with README"
5. Click **Create repository**

---

## STEP 4️⃣: Push Code to GitHub

**Copy these commands from GitHub** (they'll show on the repository page):

```powershell
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ecommerce.git
git push -u origin main
```

**When prompted for password:**
- Use a GitHub Personal Access Token (not your password)
- Get one at: https://github.com/settings/tokens
- Or click "Authorize with GitHub"

---

## STEP 5️⃣: Collect Your Secrets

### 🔐 From Firebase (https://console.firebase.google.com)

1. Click your project name
2. Click ⚙️ **Settings** (gear icon)
3. Click **Project Settings**
4. Go to **"Your apps"** section
5. Click the **Web app**
6. Copy this entire code block and extract the values:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_FIREBASE_API_KEY",           // ← Copy this
  authDomain: "YOUR_FIREBASE_AUTH_DOMAIN",   // ← Copy this
  projectId: "YOUR_FIREBASE_PROJECT_ID",     // ← Copy this
  storageBucket: "YOUR_FIREBASE_STORAGE_BUCKET", // ← Copy this
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID", // ← Copy this
  appId: "YOUR_FIREBASE_APP_ID"              // ← Copy this
};
```

### 📧 From EmailJS (https://dashboard.emailjs.com)

1. Click **Account** in left sidebar
2. Copy: **Service ID** and **Public Key**
3. Click **Email Templates**
4. Click your template
5. Copy: **Template ID**

### 💳 From Stripe (https://dashboard.stripe.com)

1. Click **Developers** in top menu
2. Click **API Keys**
3. Under "Publishable key", click **Reveal test key**
4. Copy the **pk_test_...** key

---

## STEP 6️⃣: Deploy to Vercel

### 6.1 Create Vercel Account
- Go to: https://vercel.com
- Click **Sign Up**
- Choose **"Continue with GitHub"**
- Authorize Vercel

### 6.2 Import Project
1. Go to: https://vercel.com/dashboard
2. Click **Add New...** → **Project**
3. Click **Import Git Repository**
4. Paste your GitHub URL:
   ```
   https://github.com/YOUR_USERNAME/ecommerce
   ```
5. Click **Import**

### 6.3 Configure Build Settings
**These should auto-fill, but verify:**

| Setting | Value |
|---------|-------|
| Framework | React |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Install Command | `npm ci` |

✓ Click **Continue**

### 6.4 Add Environment Variables
**This is the MOST IMPORTANT step!**

Click **"Environment Variables"** section and add these 10 variables:

```
VITE_FIREBASE_API_KEY = [your Firebase API key]
VITE_FIREBASE_AUTH_DOMAIN = [your Firebase auth domain]
VITE_FIREBASE_PROJECT_ID = [your Firebase project ID]
VITE_FIREBASE_STORAGE_BUCKET = [your Firebase storage bucket]
VITE_FIREBASE_MESSAGING_SENDER_ID = [your Firebase messaging sender ID]
VITE_FIREBASE_APP_ID = [your Firebase app ID]
VITE_EMAILJS_SERVICE_ID = [your EmailJS service ID]
VITE_EMAILJS_TEMPLATE_ID = [your EmailJS template ID]
VITE_EMAILJS_PUBLIC_KEY = [your EmailJS public key]
VITE_STRIPE_PUBLIC_KEY = [your Stripe publishable key]
```

**For each variable:**
1. Type the name (e.g., `VITE_FIREBASE_API_KEY`)
2. Paste the value
3. Click **"Add"**
4. Repeat for all 10

### 6.5 Deploy!
1. Click **Deploy** button
2. Wait 2-3 minutes for build
3. 🎉 See: **"Congratulations! Your site is live!"**
4. Click **Visit** to see your deployed site!

---

## 🎯 Your Live Site

After deployment, you have:

- **URL:** `https://your-project-name.vercel.app`
- **GitHub:** `https://github.com/YOUR_USERNAME/ecommerce`
- **Vercel Dashboard:** `https://vercel.com/dashboard`

---

## ✅ Test Your Deployed Site

Go to your live URL and test:

- [ ] Home page loads without errors
- [ ] Products display with images
- [ ] Search bar works
- [ ] Add product to cart
- [ ] Cart updates correctly
- [ ] Go to checkout
- [ ] Fill shipping info
- [ ] Use test card: **4242 4242 4242 4242** (any future date, any CVC)
- [ ] See order success page
- [ ] Check email for order confirmation
- [ ] Go to Order History - see your order
- [ ] Login/Register works
- [ ] Mobile version looks good

---

## 🔧 If Something Breaks

### Build fails:
1. Go to Vercel Dashboard
2. Click your project
3. Click **Deployments**
4. See the red X with build error
5. Click on it to view error details
6. Usually missing environment variables!

### Pages show 404:
- Don't worry - `vercel.json` already handles this
- Just wait for auto-redeploy (2 min)

### Email not working:
- Check CORS settings in EmailJS
- Verify template ID is correct

### Can't login:
- Add your Vercel domain to Firebase:
  - Firebase Console → Authentication
  - Settings tab → Authorized domains
  - Add: `your-project-name.vercel.app`

---

## 📝 Future Updates

**To update your site after changes:**

```powershell
# Make your changes locally
# Then:
git add .
git commit -m "Description of changes"
git push origin main

# Vercel automatically redeploys! (2-3 min)
# No manual action needed!
```

---

## 📱 Setup Custom Domain (Optional)

If you bought a domain:

1. Vercel Dashboard → Your Project
2. Click **Settings**
3. Click **Domains**
4. Enter your domain name
5. Follow Vercel's instructions to update DNS
6. Takes 5-48 hours to activate

---

## 🚨 Need Help?

- **Build logs:** Vercel Dashboard → Deployments → Click build → View logs
- **Environment variables:** Vercel Dashboard → Settings → Environment Variables
- **Revert to previous:** Deployments → Find old one → (•••) → Promote
- **Delete project:** Settings → Danger Zone → Delete

---

## 🎊 You're Live!

Your e-commerce site is now on the internet! 🌍

Share your URL: `https://your-project-name.vercel.app`

Congratulations! 🎉
