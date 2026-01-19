import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, db } from '../config/firebase';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  updateProfile,
  sendEmailVerification
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { sendVerificationEmail } from '../services/emailService';

/**
 * Authentication Context
 * Manages user login, registration, logout, and user state using Firebase Auth
 */
const AuthContext = createContext();

/**
 * Auth Provider Component - Wraps the entire app
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userProfile, setUserProfile] = useState(null);

  // Check if user is logged in on app load (Firebase listener)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      try {
        if (authUser) {
          // User is logged in
          setUser(authUser);
          
          // Fetch user profile from Firestore
          const profileDoc = await getDoc(doc(db, 'users', authUser.uid, 'profile', 'info'));
          if (profileDoc.exists()) {
            setUserProfile(profileDoc.data());
          } else {
            setUserProfile({
              email: authUser.email,
              displayName: authUser.displayName
            });
          }
        } else {
          // User is logged out
          setUser(null);
          setUserProfile(null);
        }
      } catch (err) {
        console.error('Error fetching user profile:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  /**
   * Register new user with Firebase
   */
  const register = async (email, password, firstName, lastName, confirmPassword) => {
    try {
      setError(null);
      
      // Validate passwords match
      if (password !== confirmPassword) {
        throw new Error('Passwords do not match');
      }
      
      // Create user with Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const authUser = userCredential.user;
      
      // Update profile with display name
      const displayName = `${firstName} ${lastName}`.trim();
      await updateProfile(authUser, {
        displayName: displayName
      });
      
      // Generate a verification code for custom email service
      const verificationCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      
      // Save user profile to Firestore with email verification status
      const profileDoc = doc(db, 'users', authUser.uid, 'profile', 'info');
      await setDoc(profileDoc, {
        email: authUser.email,
        displayName: displayName,
        firstName,
        lastName,
        createdAt: new Date().toISOString(),
        uid: authUser.uid,
        emailVerified: false,
        verificationCode: verificationCode,
        verificationSentAt: new Date().toISOString()
      });
      
      // Send Firebase verification in background (fire and forget)
      sendEmailVerification(authUser).catch(err => {
        console.warn('Firebase verification failed (background):', err.message);
      });
      
      // Send custom verification email in background with race condition (non-blocking)
      Promise.race([
        sendVerificationEmail(email, verificationCode, displayName),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Email timeout')), 5000)
        )
      ]).catch(() => {
        console.log('Email operation did not complete in time - but account was created');
      });
      
      // Set user state
      setUser(authUser);
      setUserProfile({
        email: authUser.email,
        displayName,
        firstName,
        lastName,
        emailVerified: false
      });
      
      return {
        success: true,
        message: 'Account created successfully! Check your email for verification link. You can proceed to login.',
        user: {
          email,
          displayName,
          firstName,
          lastName
        },
        emailSent: true
      };
    } catch (err) {
      const errorMessage = err.message || 'Registration failed';
      setError(errorMessage);
      return {
        success: false,
        message: errorMessage
      };
    }
  };

  /**
   * Login user with Firebase
   */
  const login = async (email, password) => {
    try {
      setError(null);
      
      // Sign in with Firebase Auth
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const authUser = userCredential.user;
      
      // Fetch user profile from Firestore
      const profileDoc = await getDoc(doc(db, 'users', authUser.uid, 'profile', 'info'));
      const profile = profileDoc.exists() ? profileDoc.data() : {
        email: authUser.email,
        displayName: authUser.displayName
      };
      
      // Check if email is verified
      if (!profile.emailVerified && !authUser.emailVerified) {
        console.warn('Email not verified yet');
        return {
          success: false,
          message: 'Please verify your email before logging in. Check your inbox for the verification link.',
          requiresVerification: true,
          email: authUser.email
        };
      }
      
      // Set user state
      setUser(authUser);
      setUserProfile(profile);
      
      return {
        success: true,
        message: 'Login successful!',
        user: profile
      };
    } catch (err) {
      const errorMessage = err.message || 'Login failed';
      setError(errorMessage);
      return {
        success: false,
        message: errorMessage
      };
    }
  };

  /**
   * Logout user from Firebase
   */
  const logout = async () => {
    try {
      setError(null);
      await signOut(auth);
      setUser(null);
      setUserProfile(null);
      return {
        success: true,
        message: 'Logged out successfully!'
      };
    } catch (err) {
      const errorMessage = err.message || 'Logout failed';
      setError(errorMessage);
      return {
        success: false,
        message: errorMessage
      };
    }
  };

  /**
   * Update user profile in Firestore
   */
  const updateUserProfile = async (updates) => {
    try {
      setError(null);
      
      if (!user) {
        throw new Error('No user logged in');
      }
      
      // Update profile in Firestore
      const profileDoc = doc(db, 'users', user.uid, 'profile', 'info');
      await setDoc(profileDoc, {
        ...userProfile,
        ...updates,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      
      // Update local state
      setUserProfile({
        ...userProfile,
        ...updates
      });
      
      return { success: true, message: 'Profile updated successfully' };
    } catch (err) {
      const errorMessage = err.message || 'Update failed';
      setError(errorMessage);
      return { success: false, message: errorMessage };
    }
  };

  /**
   * Verify user email using verification code
   */
  const verifyUserEmail = async (userId, verificationCode) => {
    try {
      setError(null);
      
      // Get user profile
      const profileDoc = await getDoc(doc(db, 'users', userId, 'profile', 'info'));
      
      if (!profileDoc.exists()) {
        throw new Error('User profile not found');
      }
      
      const profile = profileDoc.data();
      
      // Check if code matches
      if (profile.verificationCode !== verificationCode) {
        throw new Error('Invalid verification code');
      }
      
      // Update profile to mark email as verified
      await updateDoc(doc(db, 'users', userId, 'profile', 'info'), {
        emailVerified: true,
        verificationVerifiedAt: new Date().toISOString()
      });
      
      // Update local state if user is currently logged in
      if (user && user.uid === userId) {
        setUserProfile({
          ...userProfile,
          emailVerified: true
        });
      }
      
      return {
        success: true,
        message: 'Email verified successfully! You can now login.'
      };
    } catch (err) {
      const errorMessage = err.message || 'Email verification failed';
      setError(errorMessage);
      return {
        success: false,
        message: errorMessage
      };
    }
  };

  const value = {
    user,
    loading,
    error,
    userProfile,
    register,
    login,
    logout,
    updateUserProfile,
    verifyUserEmail,
    isAuthenticated: !!user,
    uid: user?.uid
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Custom hook to use Auth Context
 * Usage: const { user, login, register, logout } = useAuth();
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}