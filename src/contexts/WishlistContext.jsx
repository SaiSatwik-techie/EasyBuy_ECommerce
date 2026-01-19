import React, { createContext, useContext, useReducer, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { db } from '../config/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';

// Create the Wishlist Context
const WishlistContext = createContext();

// Wishlist reducer function
const wishlistReducer = (state, action) => {
  switch (action.type) {
    case 'SET_WISHLIST':
      return {
        ...state,
        items: action.payload,
      };

    case 'ADD_TO_WISHLIST': {
      const existingItem = state.items.find(item => item.id === action.payload.id);
      if (!existingItem) {
        return {
          ...state,
          items: [...state.items, action.payload],
        };
      }
      return state;
    }

    case 'REMOVE_FROM_WISHLIST':
      return {
        ...state,
        items: state.items.filter(item => item.id !== action.payload),
      };

    case 'CLEAR_WISHLIST':
      return {
        ...state,
        items: [],
      };

    default:
      return state;
  }
};

// Initial state
const initialState = {
  items: [],
};

// WishlistProvider component - Uses Firebase Firestore for Cloud Storage
export const WishlistProvider = ({ children }) => {
  const [state, dispatch] = useReducer(wishlistReducer, initialState);
  const { user, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load wishlist from Firestore on mount
  useEffect(() => {
    if (isAuthenticated && user?.uid) {
      loadWishlistFromFirebase();
    } else if (!isAuthenticated) {
      // Load from localStorage as fallback for non-authenticated users
      try {
        const savedWishlist = localStorage.getItem('wishlist_backup');
        if (savedWishlist) {
          dispatch({ type: 'SET_WISHLIST', payload: JSON.parse(savedWishlist) });
        }
      } catch (err) {
        console.warn('Could not load backup wishlist:', err);
      }
    }
  }, [isAuthenticated, user?.uid]);

  // Load wishlist from Firestore
  const loadWishlistFromFirebase = async () => {
    try {
      setLoading(true);
      setError(null);
      if (!user) return;

      const wishlistDocRef = doc(db, 'users', user.uid, 'wishlist', 'items');
      const wishlistSnap = await getDoc(wishlistDocRef);

      if (wishlistSnap.exists()) {
        const wishlistData = wishlistSnap.data();
        dispatch({ type: 'SET_WISHLIST', payload: wishlistData.items || [] });
      } else {
        dispatch({ type: 'SET_WISHLIST', payload: [] });
      }
    } catch (err) {
      console.error('Error loading wishlist from Firestore:', err);
      setError(err.message);
      dispatch({ type: 'SET_WISHLIST', payload: [] });
    } finally {
      setLoading(false);
    }
  };

  // Save wishlist to Firestore
  const saveWishlistToFirebase = async (items) => {
    try {
      // Always save to localStorage as backup
      localStorage.setItem('wishlist_backup', JSON.stringify(items));
      
      if (!user?.uid) return;

      const wishlistDocRef = doc(db, 'users', user.uid, 'wishlist', 'items');
      await setDoc(wishlistDocRef, {
        items,
        updatedAt: new Date().toISOString(),
        userId: user.uid,
      });
    } catch (err) {
      console.error('Error saving wishlist to Firestore:', err);
      setError(err.message);
      // Always ensure localStorage backup is saved
      localStorage.setItem('wishlist_backup', JSON.stringify(items));
    }
  };

  // Save wishlist to Firestore whenever it changes (only if user is authenticated)
  useEffect(() => {
    // Always save to localStorage backup
    if (state.items.length > 0) {
      localStorage.setItem('wishlist_backup', JSON.stringify(state.items));
    }
    
    // Save to Firestore if authenticated
    if (isAuthenticated && user?.uid) {
      saveWishlistToFirebase(state.items);
    }
  }, [state.items, isAuthenticated, user?.uid]);

  // Count of items
  const itemCount = state.items.length;

  // Add to wishlist
  const addToWishlist = (product) => {
    try {
      setError(null);
      dispatch({
        type: 'ADD_TO_WISHLIST',
        payload: {
          id: product.id || product._id,
          title: product.title || product.name,
          price: product.price,
          thumbnail: product.images ? product.images[0] : product.thumbnail,
        },
      });
    } catch (err) {
      console.error('Error adding to wishlist:', err);
      setError(err.message);
    }
  };

  // Remove from wishlist
  const removeFromWishlist = (id) => {
    try {
      setError(null);
      dispatch({ type: 'REMOVE_FROM_WISHLIST', payload: id });
    } catch (err) {
      console.error('Error removing from wishlist:', err);
      setError(err.message);
    }
  };

  // Check if an item is in wishlist
  const isInWishlist = (id) => {
    return state.items.some(item => item.id === id);
  };

  // Clear entire wishlist
  const clearWishlist = () => {
    try {
      setError(null);
      dispatch({ type: 'CLEAR_WISHLIST' });
    } catch (err) {
      console.error('Error clearing wishlist:', err);
      setError(err.message);
    }
  };

  // Provide context value to child components
  return (
    <WishlistContext.Provider
      value={{
        items: state.items,
        itemCount,
        loading,
        error,
        addToWishlist,
        removeFromWishlist,
        isInWishlist,
        clearWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

// Custom hook for using wishlist context
export const useWishlist = () => {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }

  return context;
};