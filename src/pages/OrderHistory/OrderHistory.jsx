import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useOrder } from '../../contexts/OrderContext';
import './OrderHistory.css';

function OrderHistory() {
  const [userEmail, setUserEmail] = useState('');
  const { user } = useAuth();
  const { orders, loading, loadUserOrders } = useOrder();
  const [expandedOrder, setExpandedOrder] = useState(null);

  // Auto-load logged-in user's orders
  useEffect(() => {
    if (user?.uid) {
      loadUserOrders(user.uid);
    }
  }, [user?.uid, loadUserOrders]);

  useEffect(() => {
    if (user?.email) {
      setUserEmail(user.email);
    }
  }, [user?.email]);

  // Toggle order details
  const toggleOrderDetails = (orderId) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  // Format date
  const formatDate = (firebaseTimestamp) => {
    if (!firebaseTimestamp) return 'N/A';
    
    let date;
    if (firebaseTimestamp.toDate) {
      date = firebaseTimestamp.toDate();
    } else if (firebaseTimestamp instanceof Date) {
      date = firebaseTimestamp;
    } else {
      date = new Date(firebaseTimestamp);
    }

    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className='order-history-container'>
      <div className='order-history-header'>
        <h1>Order History</h1>
        <p>View and track your orders</p>
      </div>

      {/* Search Form */}
              {/* Auto-loaded for logged-in user */}
        {user && (
          <div className='user-email-display'>
            <p>Viewing orders for: <strong>{user.email}</strong></p>
          </div>
        )}

      {/* Loading State */}
      {loading && (
        <div className='loading-state'>
          <p>Loading your orders...</p>
        </div>
      )}

      {/* No Results */}
      {!loading && orders.length === 0 && (
        <div className='no-orders'>
          <h3>No Orders Found</h3>
          <p>No orders found for <strong>{userEmail}</strong></p>
          <p className='hint'>No orders yet. Start shopping to place your first order!</p>
        </div>
      )}

      {/* Orders List */}
      {!loading && orders.length > 0 && (
        <div className='orders-list'>
          <h2>Found {orders.length} order(s)</h2>
          
          {orders.map((order) => (
            <div key={order.id} className='order-card'>
              {/* Order Header */}
              <div 
                className='order-header'
                onClick={() => toggleOrderDetails(order.id)}
              >
                <div className='order-info'>
                  <h3>{order.orderId}</h3>
                  <p className='order-date'>
                    {formatDate(order.createdAt)}
                  </p>
                </div>

                <div className='order-summary'>
                  <span className='order-status'>{order.status || 'Completed'}</span>
                  <span className='order-total'>${order.total?.toFixed(2) || 'N/A'}</span>
                  <span className='expand-icon'>
                    {expandedOrder === order.id ? '▼' : '▶'}
                  </span>
                </div>
              </div>

              {/* Order Details (Expandable) */}
              {expandedOrder === order.id && (
                <div className='order-details'>
                  {/* Items */}
                  <div className='details-section'>
                    <h4>Items Ordered</h4>
                    <div className='items-list'>
                      {order.items?.map((item, idx) => (
                        <div key={idx} className='item-row'>
                          {item.thumbnail && (
                            <div className='item-thumbnail'>
                              <img src={item.thumbnail} alt={item.title} style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '4px' }} />
                            </div>
                          )}
                          <div className='item-info'>
                            <p className='item-title'>{item.title}</p>
                            <p className='item-qty'>Quantity: {item.quantity}</p>
                          </div>
                          <p className='item-price'>
                            ${(item.price * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Price Breakdown */}
                  <div className='details-section'>
                    <h4>Price Breakdown</h4>
                    <div className='price-breakdown'>
                      <div className='price-row'>
                        <span>Subtotal:</span>
                        <span>${order.subtotal?.toFixed(2) || 'N/A'}</span>
                      </div>
                      <div className='price-row'>
                        <span>Tax (8%):</span>
                        <span>${order.tax?.toFixed(2) || 'N/A'}</span>
                      </div>
                      <div className='price-row'>
                        <span>Shipping:</span>
                        <span>${order.shipping?.toFixed(2) || 'N/A'}</span>
                      </div>
                      <div className='price-row total'>
                        <span>Total:</span>
                        <span>${order.total?.toFixed(2) || 'N/A'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Shipping Address */}
                  <div className='details-section'>
                    <h4>Shipping Address</h4>
                    <div className='address-box'>
                      <p>
                        {order.shippingData?.firstName} {order.shippingData?.lastName}
                      </p>
                      <p>{order.shippingData?.address}</p>
                      <p>
                        {order.shippingData?.city}, {order.shippingData?.state} {order.shippingData?.zipCode}
                      </p>
                      <p>{order.shippingData?.email}</p>
                    </div>
                  </div>

                  {/* Payment Info */}
                  <div className='details-section'>
                    <h4>Payment Information</h4>
                    <div className='payment-info'>
                      <p><strong>Status:</strong> Payment Completed</p>
                      <p><strong>Method:</strong> Card ending in {order.paymentData?.lastFourDigits}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default OrderHistory;