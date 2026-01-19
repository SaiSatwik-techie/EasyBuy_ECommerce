import React from 'react';
import './Cart.css';
import { useCart } from '../../contexts/CartContext';
import { Link } from 'react-router-dom';

const Cart = () => {
  const { items, total, removeFromCart, updateQuantity, clearCart } = useCart();

  // Calculate total locally as backup
  const calculatedTotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const displayTotal = typeof total === 'string' ? parseFloat(total) : total || calculatedTotal;

  return (
    <div className="cart-container">
      <h1>Your Cart</h1>
      {items.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <div>
          <button className="clear-cart-btn" onClick={clearCart}>
            Clear Cart
          </button>
          <div className="cart-items">
            {items.map(item => (
              <div key={item.id} className="cart-item">
                <img src={item.image} alt={item.title} className="cart-item-image" />
                <div className="cart-item-details">
                  <h3>{item.title}</h3>
                  <p>Price: ${item.price}</p>
                  <div className="quantity-controls">
                    <button 
                      className="quantity-btn" 
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    >
                      -
                    </button>
                    <span className="quantity-display">Quantity: {item.quantity}</span>
                    <button 
                      className="quantity-btn" 
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                  <p>Subtotal: ${(item.price * item.quantity).toFixed(2)}</p>
                </div>
                <button 
                  className="remove-btn" 
                  onClick={() => removeFromCart(item.id)}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          <div className="cart-total">
            <h2>Total: ${displayTotal.toFixed(2)}</h2>
            <Link to="/checkout">
              <button className="checkout-btn">Proceed to Checkout</button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;