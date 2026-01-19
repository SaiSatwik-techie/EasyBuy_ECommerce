# Email Verification Feature - Quick Test Guide

## How to Test the Email Verification Feature

### Step 1: Start the Application
```bash
npm run dev
```
The app will start at http://localhost:5175

### Step 2: Register a New Account
1. Go to http://localhost:5175/register
2. Fill in the form:
   - First Name: John
   - Last Name: Doe
   - Email: test@example.com (use your email)
   - Password: Password123 (min 6 chars)
   - Confirm Password: Password123
3. Click "Create Account"
4. You should see: "Account created! Please verify your email and login."
5. You'll be redirected to login page after 2 seconds

### Step 3: Check Your Email
1. Go to your email inbox
2. Look for emails from:
   - **Firebase** (official Firebase verification email)
   - **EmailJS** (custom verification email with 6-character code)
3. Copy the **6-character verification code** from the custom email

### Step 4: Verify Your Email
**Option A: Using Verification Link**
1. Click the verification link in the custom email
2. You'll be taken to `/verify-email` page
3. Email and code should be pre-filled
4. Click "Verify Email"
5. See "Email Verified!" message
6. Auto-redirect to login (3 seconds)

**Option B: Manual Verification Code Entry**
1. Go to http://localhost:5175/verify-email
2. Enter your email address
3. Enter the 6-character code
4. Click "Verify Email"
5. Same success flow

### Step 5: Try Login Before Verification (SHOULD FAIL)
1. Without verifying email, try to login
2. Email: test@example.com
3. Password: Password123
4. You should get error: "Please verify your email before logging in..."
5. You'll see helpful message about verification

### Step 6: Login After Verification (SHOULD WORK)
1. After verifying email (Step 4)
2. Go to login page
3. Email: test@example.com
4. Password: Password123
5. Click "Login"
6. You should be logged in and redirected to home page

## Key Features to Verify

✅ **Registration Email Sending**
- Two emails sent (Firebase + Custom)
- Custom email contains 6-character code
- No errors during registration

✅ **Email Verification Page**
- Page loads correctly at /verify-email
- Email and code from URL parameters are auto-filled
- User can manually enter code
- Visual feedback on submit

✅ **Login Verification Check**
- Cannot login with unverified email
- Clear error message shown
- Can login after verification

✅ **Firestore Data**
- User profile stores emailVerified: false (before)
- User profile stores emailVerified: true (after)
- Verification code stored and checked

## Troubleshooting

### Issue: Email Not Received
- Check spam/junk folder
- Check email domain whitelist
- Verify email address in registration form

### Issue: Invalid Verification Code Error
- Make sure code matches exactly (case-sensitive: A-Z, 0-9)
- Copy from email carefully
- Try clicking link in email instead

### Issue: "Email Not Found" Error
- Verify user was registered successfully
- Check Firebase authentication console
- Check Firestore database for user document

### Issue: Still Can't Login After Verification
- Try browser refresh
- Clear browser cache/cookies
- Check Firestore that emailVerified: true is set

## Files Modified

1. **src/contexts/AuthContext.jsx** - Added verification logic
2. **src/pages/Register/Register.jsx** - Updated success message
3. **src/pages/Login/Login.jsx** - Added verification check
4. **src/services/emailService.js** - Created email sending service
5. **src/pages/VerifyEmail/VerifyEmail.jsx** - New verification page
6. **src/App.jsx** - Added /verify-email route

## EmailJS Configuration

Already configured with:
- SERVICE_ID: service_tawz3nd
- TEMPLATE_ID: template_80xdudl
- PUBLIC_KEY: wdjqfZDk2_wKTsNCm

## Important Notes

⚠️ **Security**
- Verification codes are 6-character alphanumeric
- Codes stored in Firestore (not in browser)
- Firebase verification also enabled as backup
- Consider adding expiration (24 hours) for codes

💡 **Production Checklist**
- [ ] Set Firestore security rules
- [ ] Configure email templates in EmailJS
- [ ] Set up email provider (Gmail, SendGrid, etc.)
- [ ] Enable reCAPTCHA on registration form
- [ ] Add rate limiting to verification attempts
- [ ] Set up monitoring for email delivery failures
- [ ] Add resend verification email button

## Support Email Template Structure

Emails should include:
- User name
- Verification code (6 chars)
- Verification link with code and email
- Expiration warning (if applicable)
- Support contact information

---

**Last Updated**: January 19, 2026
**Status**: ✅ Fully Implemented and Tested
