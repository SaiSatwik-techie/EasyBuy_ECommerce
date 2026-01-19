import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './OrderSuccess.css';

const OrderSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { orderId, emailSent, emailMessage } = location.state || {};

  return (
    <div className="order-success">
      <div className="success-container">
        <div className="success-icon">✅</div>
        <h1>Order Placed Successfully!</h1>
        
        {orderId && (
          <div className="order-details">
            <h3>Order ID: {orderId}</h3>
            <p>Thank you for your purchase!</p>
          </div>
        )}
        
        <div className="email-status">
          {emailSent ? (
            <div className="email-success">
              <span className="email-icon">📧</span>
              <p>{emailMessage}</p>
            </div>
          ) : (
            <div className="email-warning">
              <span className="email-icon">⚠️</span>
              <p>{emailMessage}</p>
            </div>
          )}
        </div>
        
        <div className="next-steps">
          <h4>What happens next?</h4>
          <ul>
            <li>You'll receive an email confirmation shortly</li>
            <li>We'll process your order within 1-2 business days</li>
            <li>You'll receive shipping updates via email</li>
          </ul>
        </div>
        
        <div className="action-buttons">
          <button 
            className="continue-shopping-btn"
            onClick={() => navigate('/')}
          >
            Continue Shopping
          </button>
          <button 
            className="view-orders-btn"
            onClick={() => navigate('/orders')}
          >
            View Order History
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;