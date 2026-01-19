import { useState } from 'react';
import { useCart } from '../../contexts/CartContext';
import { useOrder } from '../../contexts/OrderContext';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Checkout.css';
import Button from 'react-bootstrap/Button';
import Container from 'react-bootstrap/Container';

function Checkout() {
    const { items: cart, clearCart } = useCart();
    const { addOrder } = useOrder();
    const { user } = useAuth();
    const navigate = useNavigate();
    
    // Step management (1: Shipping, 2: Payment, 3: Review)
    const [currentStep, setCurrentStep] = useState(1);
    
    // Form data
    const [shippingData, setShippingData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        state: '',
        zipCode: ''
    });

    const [paymentData, setPaymentData] = useState({
        cardName: '',
        cardNumber: '',
        cardExpiry: '',
        cardCVV: ''
    });
    
    // Calculate totals
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const tax = subtotal * 0.08; // 8% tax
    const shipping = subtotal > 50 ? 0 : 9.99; // Free shipping over $50
    const total = subtotal + tax + shipping;

    // Handle shipping form changes
    const handleShippingChange = (e) => {
        const { name, value } = e.target;
        setShippingData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Handle payment form changes
    const handlePaymentChange = (e) => {
        const { name, value } = e.target;
        let formattedValue = value;

        // Format card number with spaces (every 4 digits)
        if (name === 'cardNumber') {
            formattedValue = value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim();
        }

        // Format expiry as MM/YY
        if (name === 'cardExpiry') {
            formattedValue = value.replace(/\D/g, '').slice(0, 4);
            if (formattedValue.length >= 2) {
                formattedValue = formattedValue.slice(0, 2) + '/' + formattedValue.slice(2);
            }
        }

        // Limit CVV to 3 digits
        if (name === 'cardCVV') {
            formattedValue = value.replace(/\D/g, '').slice(0, 3);
        }

        setPaymentData(prev => ({
            ...prev,
            [name]: formattedValue
        }));
    };

    // Handle shipping form submission
    const handleShippingSubmit = (e) => {
        e.preventDefault();
        // Basic validation
        if (!shippingData.firstName || !shippingData.lastName || !shippingData.email || 
            !shippingData.phone || !shippingData.address || !shippingData.city || 
            !shippingData.state || !shippingData.zipCode) {
            alert('Please fill in all fields');
            return;
        }
        setCurrentStep(2);
    };

    // Handle payment form submission
    const handlePaymentSubmit = (e) => {
        e.preventDefault();
        // Basic validation
        if (!paymentData.cardName || !paymentData.cardNumber || !paymentData.cardExpiry || !paymentData.cardCVV) {
            alert('Please fill in all payment details');
            return;
        }

        // Validate card number length (should be 16 digits)
        const cardNumberDigits = paymentData.cardNumber.replace(/\s/g, '');
        if (cardNumberDigits.length !== 16) {
            alert('Card number must be 16 digits');
            return;
        }

        // Validate expiry date
        const [month, year] = paymentData.cardExpiry.split('/');
        if (!month || !year || month < 1 || month > 12 || year.length !== 2) {
            alert('Invalid expiry date (MM/YY)');
            return;
        }

        // Validate CVV
        if (paymentData.cardCVV.length !== 3) {
            alert('CVV must be 3 digits');
            return;
        }

        // Move to review step
        setCurrentStep(3);
    };

    // Handle order completion
    const handleCompleteOrder = async () => {
        // Generate order ID
        const orderId = 'ORD-' + Date.now();
        
        // Create order object
        const order = {
            orderId: orderId,
            items: cart,
            shippingData: shippingData,
            paymentData: {
                cardName: paymentData.cardName,
                lastFourDigits: paymentData.cardNumber.replace(/\s/g, '').slice(-4)
            },
            subtotal: subtotal,
            tax: tax,
            shipping: shipping,
            total: total,
            userEmail: user?.email || shippingData.email,
            userId: user?.uid || null,
            createdAt: new Date().toISOString(),
            status: 'completed'
        };

        try {
            // Save order and wait for it to complete
            await addOrder(order);
            console.log('✓ Order completed and saved');
            
            // Clear cart and navigate to success
            clearCart();
            navigate('/order-success', {
                state: {
                    orderId: orderId,
                    emailSent: true,
                    shippingData: shippingData,
                    total: total,
                    order: order
                }
            });
        } catch (error) {
            console.error('✗ Error completing order:', error);
            alert('Error placing order. Please try again.');
        }
    };

    // Empty cart check
    if (cart.length === 0) {
        return (
            <Container style={{ marginTop: '50px', textAlign: 'center' }}>
                <div style={{ padding: '40px' }}>
                    <h2>🛒 Your cart is empty</h2>
                    <p>Add some products to your cart before checking out.</p>
                    <Button variant="primary" href="/" style={{ marginTop: '20px' }}>
                        Continue Shopping
                    </Button>
                </div>
            </Container>
        );
    }

    return (
        <Container className="checkout-wrapper" style={{ marginTop: '30px', marginBottom: '30px' }}>
            {/* Progress Bar */}
            <div className="checkout-progress" style={{ marginBottom: '40px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                    <div className="progress-step" style={{ opacity: currentStep >= 1 ? 1 : 0.5 }}>
                        <strong>Step 1: Shipping</strong>
                    </div>
                    <div className="progress-step" style={{ opacity: currentStep >= 2 ? 1 : 0.5 }}>
                        <strong>Step 2: Payment</strong>
                    </div>
                    <div className="progress-step" style={{ opacity: currentStep >= 3 ? 1 : 0.5 }}>
                        <strong>Step 3: Review</strong>
                    </div>
                </div>
                <div style={{ backgroundColor: '#e0e0e0', height: '4px', borderRadius: '2px', overflow: 'hidden' }}>
                    <div style={{
                        backgroundColor: '#007bff',
                        height: '100%',
                        width: `${((currentStep - 1) / 2) * 100}%`,
                        transition: 'width 0.3s'
                    }}></div>
                </div>
            </div>

            <div className="checkout-content" style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '40px' }}>
                {/* Main Content */}
                <div className="checkout-main">
                    {currentStep === 1 && (
                        <div className="checkout-form-section">
                            <h2>Shipping Information</h2>
                            <p style={{ color: '#666', marginBottom: '20px' }}>Please provide your shipping details</p>
                            <form onSubmit={handleShippingSubmit}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>First Name *</label>
                                        <input
                                            type="text"
                                            name="firstName"
                                            value={shippingData.firstName}
                                            onChange={handleShippingChange}
                                            placeholder="Enter your first name"
                                            style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', fontFamily: 'inherit', boxSizing: 'border-box' }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Last Name *</label>
                                        <input
                                            type="text"
                                            name="lastName"
                                            value={shippingData.lastName}
                                            onChange={handleShippingChange}
                                            placeholder="Enter your last name"
                                            style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', fontFamily: 'inherit', boxSizing: 'border-box' }}
                                        />
                                    </div>
                                </div>

                                <div style={{ marginBottom: '15px' }}>
                                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Email Address *</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={shippingData.email}
                                        onChange={handleShippingChange}
                                        placeholder="Enter your email"
                                        style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', fontFamily: 'inherit', boxSizing: 'border-box' }}
                                    />
                                </div>

                                <div style={{ marginBottom: '15px' }}>
                                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Phone Number *</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={shippingData.phone}
                                        onChange={handleShippingChange}
                                        placeholder="Enter your phone number"
                                        style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', fontFamily: 'inherit', boxSizing: 'border-box' }}
                                    />
                                </div>

                                <div style={{ marginBottom: '15px' }}>
                                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Street Address *</label>
                                    <input
                                        type="text"
                                        name="address"
                                        value={shippingData.address}
                                        onChange={handleShippingChange}
                                        placeholder="Enter your street address"
                                        style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', fontFamily: 'inherit', boxSizing: 'border-box' }}
                                    />
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '15px', marginBottom: '15px' }}>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>City *</label>
                                        <input
                                            type="text"
                                            name="city"
                                            value={shippingData.city}
                                            onChange={handleShippingChange}
                                            placeholder="Enter your city"
                                            style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', fontFamily: 'inherit', boxSizing: 'border-box' }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>State *</label>
                                        <input
                                            type="text"
                                            name="state"
                                            value={shippingData.state}
                                            onChange={handleShippingChange}
                                            placeholder="State"
                                            style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', fontFamily: 'inherit', boxSizing: 'border-box' }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>ZIP Code *</label>
                                        <input
                                            type="text"
                                            name="zipCode"
                                            value={shippingData.zipCode}
                                            onChange={handleShippingChange}
                                            placeholder="12345"
                                            style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', fontFamily: 'inherit', boxSizing: 'border-box' }}
                                        />
                                    </div>
                                </div>

                                <Button variant="primary" size="lg" type="submit" style={{ width: '100%' }}>
                                    Continue to Payment →
                                </Button>
                            </form>
                        </div>
                    )}

                    {currentStep === 2 && (
                        <div className="payment-section">
                            <h2>Payment Details</h2>
                            <p style={{ color: '#666', marginBottom: '20px' }}>Enter your card information</p>
                            
                            <form onSubmit={handlePaymentSubmit}>
                                <div style={{ marginBottom: '15px' }}>
                                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Cardholder Name *</label>
                                    <input
                                        type="text"
                                        name="cardName"
                                        value={paymentData.cardName}
                                        onChange={handlePaymentChange}
                                        placeholder="John Doe"
                                        style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', fontFamily: 'inherit', boxSizing: 'border-box' }}
                                    />
                                </div>

                                <div style={{ marginBottom: '15px' }}>
                                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Card Number *</label>
                                    <input
                                        type="text"
                                        name="cardNumber"
                                        value={paymentData.cardNumber}
                                        onChange={handlePaymentChange}
                                        placeholder="1234 5678 9012 3456"
                                        maxLength="19"
                                        style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', fontFamily: 'monospace', boxSizing: 'border-box' }}
                                    />
                                    <small style={{ color: '#666' }}>16 digits (no spaces)</small>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Expiry Date *</label>
                                        <input
                                            type="text"
                                            name="cardExpiry"
                                            value={paymentData.cardExpiry}
                                            onChange={handlePaymentChange}
                                            placeholder="MM/YY"
                                            maxLength="5"
                                            style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', fontFamily: 'monospace', boxSizing: 'border-box' }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>CVV *</label>
                                        <input
                                            type="text"
                                            name="cardCVV"
                                            value={paymentData.cardCVV}
                                            onChange={handlePaymentChange}
                                            placeholder="123"
                                            maxLength="3"
                                            style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', fontFamily: 'monospace', boxSizing: 'border-box' }}
                                        />
                                    </div>
                                </div>

                                <div style={{ backgroundColor: '#e7f3ff', border: '1px solid #b3d9ff', padding: '12px', borderRadius: '4px', marginBottom: '20px', fontSize: '12px', color: '#0066cc' }}>
                                    🔒 This is a demo. Use test card: 4111 1111 1111 1111
                                </div>

                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <Button 
                                        variant="outline-secondary" 
                                        onClick={() => setCurrentStep(1)}
                                        style={{ flex: 1 }}
                                    >
                                        ← Back to Shipping
                                    </Button>
                                    <Button 
                                        variant="primary" 
                                        type="submit"
                                        style={{ flex: 1 }}
                                    >
                                        Review Order →
                                    </Button>
                                </div>
                            </form>
                        </div>
                    )}

                    {currentStep === 3 && (
                        <div className="payment-section">
                            <h2>Order Review</h2>
                            <p style={{ color: '#666', marginBottom: '20px' }}>Please review before confirming</p>
                            
                            <div style={{ backgroundColor: '#f8f9fa', padding: '20px', borderRadius: '8px', marginBottom: '30px' }}>
                                <h4 style={{ marginBottom: '15px' }}>Shipping Address:</h4>
                                <p style={{ marginBottom: '5px' }}><strong>{shippingData.firstName} {shippingData.lastName}</strong></p>
                                <p style={{ marginBottom: '5px' }}>{shippingData.address}</p>
                                <p style={{ marginBottom: '5px' }}>{shippingData.city}, {shippingData.state} {shippingData.zipCode}</p>
                                <p style={{ marginBottom: '5px' }}>📧 {shippingData.email}</p>
                                <p>📱 {shippingData.phone}</p>
                            </div>

                            <div style={{ backgroundColor: '#f8f9fa', padding: '20px', borderRadius: '8px', marginBottom: '30px' }}>
                                <h4 style={{ marginBottom: '15px' }}>Payment Method:</h4>
                                <p style={{ marginBottom: '5px' }}><strong>{paymentData.cardName}</strong></p>
                                <p>Card ending in: ****{paymentData.cardNumber.replace(/\s/g, '').slice(-4)}</p>
                            </div>

                            <div style={{ display: 'flex', gap: '10px' }}>
                                <Button 
                                    variant="outline-secondary" 
                                    onClick={() => setCurrentStep(2)}
                                    style={{ flex: 1 }}
                                >
                                    ← Back to Payment
                                </Button>
                                <Button 
                                    variant="success" 
                                    size="lg"
                                    onClick={handleCompleteOrder}
                                    style={{ flex: 1 }}
                                >
                                    ✓ Complete Order
                                </Button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Sidebar - Order Summary */}
                <div className="checkout-sidebar">
                    <div style={{ backgroundColor: '#f8f9fa', padding: '20px', borderRadius: '8px', position: 'sticky', top: '20px' }}>
                        <h3 style={{ marginBottom: '20px' }}>Order Summary</h3>

                        <div style={{ maxHeight: '400px', overflowY: 'auto', marginBottom: '20px', paddingBottom: '20px', borderBottom: '1px solid #ddd' }}>
                            {cart.map(item => (
                                <div key={item.id} style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
                                    <img 
                                        src={item.thumbnail} 
                                        alt={item.title}
                                        style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '4px' }}
                                    />
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <p style={{ fontSize: '13px', margin: '0 0 5px 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {item.title}
                                        </p>
                                        <p style={{ fontSize: '12px', color: '#666', margin: 0 }}>
                                            ${item.price} × {item.quantity}
                                        </p>
                                        <p style={{ fontSize: '12px', fontWeight: 'bold', margin: '5px 0 0 0' }}>
                                            ${(item.price * item.quantity).toFixed(2)}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '14px' }}>
                            <span>Subtotal:</span>
                            <span>${subtotal.toFixed(2)}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '14px' }}>
                            <span>Shipping:</span>
                            <span style={{ color: shipping === 0 ? 'green' : 'black' }}>
                                {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
                            </span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px', fontSize: '14px' }}>
                            <span>Tax (8%):</span>
                            <span>${tax.toFixed(2)}</span>
                        </div>
                        <div style={{ 
                            display: 'flex', 
                            justifyContent: 'space-between', 
                            paddingTop: '15px', 
                            borderTop: '2px solid #ddd',
                            fontSize: '16px',
                            fontWeight: 'bold'
                        }}>
                            <span>Total:</span>
                            <span>${total.toFixed(2)}</span>
                        </div>
                    </div>
                </div>
            </div>
        </Container>
    );
}

export default Checkout;