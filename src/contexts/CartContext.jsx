import React, { createContext, useContext, useReducer, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { db } from '../config/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';

// Cart Context
const CartContext = createContext();

// Cart reducer
const cartReducer = (state, action) => {
  switch (action.type) {
    case 'SET_CART':
      return {
        ...state,
        items: action.payload,
      };

    case 'ADD_TO_CART': {
      const existingItem = state.items.find(item => item.id === action.payload.id);
      if (existingItem) {
        return {
          ...state,
          items: state.items.map(item =>
            item.id === action.payload.id
              ? { ...item, quantity: item.quantity + action.payload.quantity }
              : item
          ),
        };
      }
      return {
        ...state,
        items: [...state.items, action.payload],
      };
    }

    case 'REMOVE_FROM_CART':
      return {
        ...state,
        items: state.items.filter(item => item.id !== action.payload),
      };

    case 'UPDATE_QUANTITY':
      return {
        ...state,
        items: state.items.map(item =>
          item.id === action.payload.id
            ? { ...item, quantity: Math.max(1, action.payload.quantity) }
            : item
        ),
      };

    case 'CLEAR_CART':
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

// Cart Provider - Uses Firebase Firestore for Cloud Storage
export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  const { user, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load cart from Firestore on mount and when user changes
  useEffect(() => {
    if (isAuthenticated && user?.uid) {
      loadCartFromFirebase();
    } else if (!isAuthenticated) {
      // Load from localStorage as fallback for non-authenticated users
      try {
        const savedCart = localStorage.getItem('cart_backup');
        if (savedCart) {
          dispatch({ type: 'SET_CART', payload: JSON.parse(savedCart) });
        }
      } catch (err) {
        console.warn('Could not load backup cart:', err);
      }
    }
  }, [isAuthenticated, user?.uid]);

  // Load cart from Firestore
  const loadCartFromFirebase = async () => {
    try {
      setLoading(true);
      setError(null);
      if (!user) return;

      const cartDocRef = doc(db, 'users', user.uid, 'cart', 'items');
      const cartSnap = await getDoc(cartDocRef);

      if (cartSnap.exists()) {
        const cartData = cartSnap.data();
        dispatch({ type: 'SET_CART', payload: cartData.items || [] });
      } else {
        dispatch({ type: 'SET_CART', payload: [] });
      }
    } catch (err) {
      console.error('Error loading cart from Firestore:', err);
      setError(err.message);
      dispatch({ type: 'SET_CART', payload: [] });
    } finally {
      setLoading(false);
    }
  };

  // Save cart to Firestore and localStorage backup
  const saveCartToFirebase = async (items) => {
    try {
      // Always save to localStorage as backup
      localStorage.setItem('cart_backup', JSON.stringify(items));
      
      if (!user?.uid) return;

      const cartDocRef = doc(db, 'users', user.uid, 'cart', 'items');
      await setDoc(cartDocRef, {
        items,
        updatedAt: new Date().toISOString(),
        userId: user.uid,
      });
    } catch (err) {
      console.error('Error saving cart to Firestore:', err);
      setError(err.message);
      // Always ensure localStorage backup is saved even if Firestore fails
      localStorage.setItem('cart_backup', JSON.stringify(items));
    }
  };

  // Save cart to Firestore whenever it changes (only if user is authenticated)
  useEffect(() => {
    // Always save to localStorage backup
    if (state.items.length > 0) {
      localStorage.setItem('cart_backup', JSON.stringify(state.items));
    }
    
    // Save to Firestore if authenticated
    if (isAuthenticated && user?.uid) {
      saveCartToFirebase(state.items);
    }
  }, [state.items, isAuthenticated, user?.uid]);

  // Calculate total
  const total = state.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Calculate total items count
  const itemCount = state.items.reduce((sum, item) => sum + item.quantity, 0);

  // Add to cart
  const addToCart = (product, quantity = 1) => {
    try {
      setError(null);
      dispatch({
        type: 'ADD_TO_CART',
        payload: {
          id: product.id || product._id,
          title: product.title || product.name,
          price: product.price,
          image: product.images ? product.images[0] : product.thumbnail,
          quantity,
          stock: product.stock,
        },
      });
    } catch (err) {
      console.error('Error adding to cart:', err);
      setError(err.message);
    }
  };

  // Remove from cart
  const removeFromCart = (id) => {
    try {
      setError(null);
      dispatch({ type: 'REMOVE_FROM_CART', payload: id });
    } catch (err) {
      console.error('Error removing from cart:', err);
      setError(err.message);
    }
  };

  // Update quantity
  const updateQuantity = (id, quantity) => {
    try {
      setError(null);
      dispatch({ type: 'UPDATE_QUANTITY', payload: { id, quantity } });
    } catch (err) {
      console.error('Error updating quantity:', err);
      setError(err.message);
    }
  };

  // Clear cart
  const clearCart = () => {
    try {
      setError(null);
      dispatch({ type: 'CLEAR_CART' });
    } catch (err) {
      console.error('Error clearing cart:', err);
      setError(err.message);
    }
  };

  return (
    <CartContext.Provider
      value={{
        items: state.items,
        total: total.toFixed(2),
        itemCount,
        loading,
        error,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

// Custom hook to use cart context
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};