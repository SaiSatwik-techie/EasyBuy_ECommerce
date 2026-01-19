import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { db } from '../../config/firebase';
import { collection, query, where, getDocs, updateDoc, doc } from 'firebase/firestore';
import './VerifyEmail.css';

function VerifyEmail() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const [verificationCode, setVerificationCode] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');
  const [codeFromUrl, setCodeFromUrl] = useState('');

  // Get code and email from URL
  useEffect(() => {
    const code = searchParams.get('code');
    const emailParam = searchParams.get('email');
    
    if (code) {
      setCodeFromUrl(code);
      setVerificationCode(code);
    }
    if (emailParam) {
      setEmail(emailParam);
    }
  }, [searchParams]);

  const handleVerify = async (e) => {
    e.preventDefault();
    
    if (!verificationCode.trim()) {
      setError('Please enter the verification code');
      return;
    }

    if (!email.trim()) {
      setError('Please enter your email address');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      // Find user profile by email in Firestore
      console.log('Looking for user with email:', email);
      
      // We need to search through users collection
      // Since Firestore doesn't have direct email search, we'll need to check the auth
      // For now, we'll attempt verification by checking all users
      const usersRef = collection(db, 'users');
      
      let found = false;
      let userId = null;

      // Get all users and find the one with matching email
      const snapshot = await getDocs(usersRef);
      for (const userDoc of snapshot.docs) {
        const profileDocPath = doc(db, 'users', userDoc.id, 'profile', 'info');
        const profileSnap = await getDocs(collection(db, 'users', userDoc.id, 'profile'));
        
        for (const profileDoc of profileSnap.docs) {
          const profileData = profileDoc.data();
          if (profileData.email === email) {
            userId = userDoc.id;
            found = true;
            
            // Check if verification code matches
            if (profileData.verificationCode !== verificationCode) {
              throw new Error('Invalid verification code');
            }

            // Update profile to mark email as verified
            await updateDoc(doc(db, 'users', userId, 'profile', 'info'), {
              emailVerified: true,
              verificationVerifiedAt: new Date().toISOString()
            });

            setIsSuccess(true);
            setMessage('Email verified successfully! You can now login.');
            
            // Redirect to login after 3 seconds
            setTimeout(() => {
              navigate('/login', {
                state: { message: 'Email verified successfully! You can now login.' }
              });
            }, 3000);
            
            return;
          }
        }
      }

      if (!found) {
        throw new Error('Email not found or already verified');
      }
    } catch (err) {
      setError(err.message || 'Verification failed. Please try again.');
      console.error('Verification error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='verify-email-container'>
      <div className='verify-email-card'>
        <div className='verify-email-header'>
          <div className='verify-email-icon'>📧</div>
          <h1>Verify Your Email</h1>
          <p>Enter the verification code sent to your email</p>
        </div>

        {isSuccess ? (
          <div className='verify-success'>
            <div className='success-icon'>✅</div>
            <h2>Email Verified!</h2>
            <p>{message}</p>
            <p style={{ fontSize: '0.9rem', color: '#666' }}>
              Redirecting to login page...
            </p>
          </div>
        ) : (
          <>
            {message && (
              <div className='alert alert-success'>
                ✅ {message}
              </div>
            )}

            {error && (
              <div className='alert alert-error'>
                ❌ {error}
              </div>
            )}

            <form onSubmit={handleVerify} className='verify-form'>
              <div className='form-group'>
                <label htmlFor='email'>Email Address</label>
                <input
                  type='email'
                  id='email'
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder='Enter your email address'
                  required
                  disabled={loading}
                />
              </div>

              <div className='form-group'>
                <label htmlFor='code'>Verification Code</label>
                <input
                  type='text'
                  id='code'
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.toUpperCase())}
                  placeholder='Enter the 6-character code'
                  maxLength='6'
                  required
                  disabled={loading}
                  style={{ letterSpacing: '2px', fontSize: '1.2rem', textAlign: 'center' }}
                />
                <small style={{ color: '#666' }}>
                  Look for a 6-character code in your email
                </small>
              </div>

              <button
                type='submit'
                className='btn-verify'
                disabled={loading || !verificationCode || !email}
              >
                {loading ? 'Verifying...' : 'Verify Email'}
              </button>
            </form>

            <div className='verify-help'>
              <h4>Didn't receive the code?</h4>
              <ul>
                <li>Check your spam or junk folder</li>
                <li>Make sure the email address is correct</li>
                <li>Wait a few minutes and try again</li>
              </ul>
              <button
                onClick={() => navigate('/register')}
                className='btn-resend'
              >
                Try Registering Again
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default VerifyEmail;
