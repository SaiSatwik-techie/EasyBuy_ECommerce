import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { db } from '../config/firebase';
import { collection, query, getDocs, addDoc, Timestamp } from 'firebase/firestore';
import { sendOrderConfirmationEmail } from '../services/emailService';

const OrderContext = createContext();

export const useOrder = () => {
    const context = useContext(OrderContext);
    if (!context) {
        throw new Error('useOrder must be used within an OrderProvider');
    }
    return context;
};

const initialState = {
    orders: [],
    loading: false,
    error: null
};

const orderReducer = (state, action) => {
    switch (action.type) {
        case 'SET_LOADING':
            return {
                ...state,
                loading: action.payload
            };
        case 'ADD_ORDER':
            return {
                ...state,
                orders: [action.payload, ...state.orders]
            };
        case 'SET_ORDERS':
            return {
                ...state,
                orders: action.payload,
                error: null
            };
        case 'SET_ERROR':
            return {
                ...state,
                error: action.payload
            };
        case 'CLEAR_ORDERS':
            return {
                ...state,
                orders: []
            };
        default:
            return state;
    }
};

export const OrderProvider = ({ children }) => {
    const [state, dispatch] = useReducer(orderReducer, initialState);
    const { user, isAuthenticated } = useAuth();

    // Load user orders from Firestore
    const loadUserOrders = useCallback(async (userId) => {
        try {
            dispatch({ type: 'SET_LOADING', payload: true });
            
            const targetUserId = userId || user?.uid;
            if (!targetUserId) {
                console.log('⚠ No user ID available for loading orders');
                dispatch({ type: 'SET_ORDERS', payload: [] });
                dispatch({ type: 'SET_LOADING', payload: false });
                return;
            }
            
            console.log('📦 Loading orders for user:', targetUserId);
            
            // Query orders from Firestore
            const ordersRef = collection(db, 'users', targetUserId, 'orders');
            const q = query(ordersRef);
            const querySnapshot = await getDocs(q);
            
            console.log('📊 Query returned', querySnapshot.size, 'orders');
            
            const orders = [];
            querySnapshot.forEach((doc) => {
                const data = doc.data();
                orders.push({
                    ...data,
                    id: doc.id,
                    createdAt: data.createdAt?.toDate?.() || new Date(data.createdAt)
                });
            });
            
            // Sort by createdAt descending
            orders.sort((a, b) => {
                const dateA = new Date(a.createdAt).getTime();
                const dateB = new Date(b.createdAt).getTime();
                return dateB - dateA;
            });
            
            console.log('✓ User orders loaded:', orders.length);
            dispatch({ type: 'SET_ORDERS', payload: orders });
        } catch (error) {
            console.error('[OrderContext] Error loading orders:', error);
            dispatch({ type: 'SET_ERROR', payload: error.message });
            dispatch({ type: 'SET_ORDERS', payload: [] });
        } finally {
            dispatch({ type: 'SET_LOADING', payload: false });
        }
    }, [user?.uid]);

    // Load orders when user logs in
    useEffect(() => {
        if (user?.uid) {
            loadUserOrders(user.uid);
        } else {
            dispatch({ type: 'SET_ORDERS', payload: [] });
        }
    }, [user?.uid, loadUserOrders]);

    // Create new order
    const addOrder = async (orderData) => {
        try {
            dispatch({ type: 'SET_LOADING', payload: true });
            
            if (!user || !user.uid) {
                throw new Error('User not authenticated or missing userId');
            }
            
            console.log('🔄 Creating order for user:', user.uid);
            
            // Prepare order data for Firestore - filter out undefined values
            const firestoreOrder = {
                orderId: orderData.orderId || 'ORD-' + Date.now(),
                items: orderData.items.map(item => ({
                    productId: item.id || item.productId || 0,
                    quantity: item.quantity || 1,
                    price: item.price || 0,
                    title: item.title || 'Product',
                    thumbnail: item.thumbnail || ''
                })),
                shippingData: {
                    firstName: orderData.shippingData?.firstName || '',
                    lastName: orderData.shippingData?.lastName || '',
                    email: orderData.shippingData?.email || '',
                    phone: orderData.shippingData?.phone || '',
                    address: orderData.shippingData?.address || '',
                    city: orderData.shippingData?.city || '',
                    state: orderData.shippingData?.state || '',
                    zipCode: orderData.shippingData?.zipCode || ''
                },
                subtotal: orderData.subtotal || 0,
                tax: orderData.tax || 0,
                shippingCost: orderData.shipping || 0,
                total: orderData.total || 0,
                paymentMethod: orderData.paymentData?.cardName || 'card',
                status: 'completed',
                createdAt: Timestamp.now(),
                userId: user.uid,
                userEmail: user.email || orderData.userEmail || ''
            };
            
            console.log('📋 Order data prepared:', {
                orderId: firestoreOrder.orderId,
                userId: firestoreOrder.userId,
                total: firestoreOrder.total,
                itemCount: firestoreOrder.items.length
            });
            
            // Create order in Firestore
            const ordersRef = collection(db, 'users', user.uid, 'orders');
            const docRef = await addDoc(ordersRef, firestoreOrder);
            console.log('✓ Order saved to Firestore:', {
                path: `users/${user.uid}/orders/${docRef.id}`,
                docId: docRef.id
            });
            
            const newOrder = {
                id: docRef.id,
                ...firestoreOrder,
                createdAt: new Date()
            };

            dispatch({ type: 'ADD_ORDER', payload: newOrder });
            console.log('✓ Order added to state');

            // Send order confirmation email in background (non-blocking)
            if (orderData.userEmail) {
                Promise.race([
                    sendOrderConfirmationEmail(
                        orderData.userEmail,
                        {
                            orderId: firestoreOrder.orderId,
                            items: firestoreOrder.items,
                            total: firestoreOrder.total,
                            shippingAddress: firestoreOrder.shippingData,
                            userName: firestoreOrder.shippingData?.firstName || 'Valued Customer'
                        }
                    ),
                    new Promise((_, reject) =>
                        setTimeout(() => reject(new Error('Email timeout')), 5000)
                    )
                ]).catch(err => {
                    console.log('⚠ Order email timeout/error (non-blocking):', err.message);
                    // Don't throw - order is already saved
                });
            }
            
            return newOrder;
        } catch (error) {
            console.error('[OrderContext] Error creating order:', error);
            dispatch({ type: 'SET_ERROR', payload: error.message });
            throw error;
        } finally {
            dispatch({ type: 'SET_LOADING', payload: false });
        }
    };

    const getOrders = () => state.orders;

    const clearOrders = () => {
        dispatch({ type: 'CLEAR_ORDERS' });
    };

    const value = {
        orders: state.orders,
        loading: state.loading,
        error: state.error,
        addOrder,
        getOrders,
        clearOrders,
        loadUserOrders,
        orderCount: state.orders.length
    };

    return (
        <OrderContext.Provider value={value}>
            {children}
        </OrderContext.Provider>
    );
};

export default OrderContext;
