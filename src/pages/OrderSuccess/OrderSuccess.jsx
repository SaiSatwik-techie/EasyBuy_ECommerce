import { useLocation, useNavigate } from 'react-router-dom';
import Button from 'react-bootstrap/Button';
import Container from 'react-bootstrap/Container';
import './OrderSuccess.css';

function OrderSuccess() {
    const location = useLocation();
    const navigate = useNavigate();
    const { orderId, emailSent, shippingData, total } = location.state || {};

    return (
        <Container style={{ marginTop: '50px', marginBottom: '50px' }}>
            <div className="order-success-wrapper" style={{ textAlign: 'center', maxWidth: '600px', margin: '0 auto' }}>
                {/* Success Icon */}
                <div style={{ fontSize: '80px', marginBottom: '20px', animation: 'bounce 0.6s' }}>
                    ✓
                </div>

                <h1 style={{ fontSize: '32px', fontWeight: '700', marginBottom: '10px', color: '#28a745' }}>
                    Order Placed Successfully!
                </h1>

                <p style={{ fontSize: '16px', color: '#666', marginBottom: '30px' }}>
                    Thank you for your purchase. Your order has been confirmed.
                </p>

                {/* Order Details */}
                {orderId && (
                    <div style={{ 
                        backgroundColor: '#f8f9fa', 
                        padding: '20px', 
                        borderRadius: '8px', 
                        marginBottom: '30px',
                        textAlign: 'left'
                    }}>
                        <div style={{ marginBottom: '15px' }}>
                            <p style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>Order ID</p>
                            <p style={{ fontSize: '18px', fontWeight: '600', color: '#000' }}>{orderId}</p>
                        </div>

                        {shippingData && (
                            <div style={{ marginBottom: '15px' }}>
                                <p style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>Shipping Address</p>
                                <p style={{ fontSize: '14px', color: '#000', margin: '0' }}>
                                    {shippingData.firstName} {shippingData.lastName}
                                </p>
                                <p style={{ fontSize: '14px', color: '#000', margin: '0' }}>
                                    {shippingData.address}
                                </p>
                                <p style={{ fontSize: '14px', color: '#000', margin: '0' }}>
                                    {shippingData.city}, {shippingData.state} {shippingData.zipCode}
                                </p>
                            </div>
                        )}

                        {total && (
                            <div style={{ borderTop: '1px solid #ddd', paddingTop: '15px' }}>
                                <p style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>Order Total</p>
                                <p style={{ fontSize: '20px', fontWeight: '700', color: '#000' }}>
                                    ${total.toFixed(2)}
                                </p>
                            </div>
                        )}
                    </div>
                )}

                {emailSent && (
                    <div style={{ 
                        backgroundColor: '#e7f3ff', 
                        border: '1px solid #b3d9ff',
                        padding: '15px', 
                        borderRadius: '4px', 
                        marginBottom: '30px'
                    }}>
                        <p style={{ fontSize: '14px', color: '#0066cc', margin: '0' }}>
                            📧 A confirmation email has been sent to {shippingData?.email}
                        </p>
                    </div>
                )}

                {/* Action Buttons */}
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                    <Button 
                        variant="primary" 
                        size="lg"
                        onClick={() => navigate('/')}
                        style={{ minWidth: '150px' }}
                    >
                        Continue Shopping
                    </Button>
                    <Button 
                        variant="outline-primary" 
                        size="lg"
                        onClick={() => navigate('/order-history')}
                        style={{ minWidth: '150px' }}
                    >
                        View Orders
                    </Button>
                </div>

                {/* Additional Info */}
                <div style={{ marginTop: '40px', padding: '20px', backgroundColor: '#f0f0f0', borderRadius: '8px' }}>
                    <h4 style={{ marginBottom: '15px' }}>What happens next?</h4>
                    <ul style={{ textAlign: 'left', fontSize: '14px', color: '#666', lineHeight: '1.8' }}>
                        <li>You'll receive a shipping confirmation email soon</li>
                        <li>Track your order status in the Order History</li>
                        <li>Estimated delivery: 5-7 business days</li>
                        <li>Questions? Contact our support team</li>
                    </ul>
                </div>
            </div>
        </Container>
    );
}

export default OrderSuccess;