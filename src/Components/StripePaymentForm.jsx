import { useState } from 'react';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import './StripePaymentForm.css';

const StripePaymentForm = ({ onPaymentSuccess, amount }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  const handleCardChange = (event) => {
    // Handle real-time validation errors from the CardElement.
    if (event.error) {
      setError(event.error.message);
      setIsComplete(false);
    } else {
      setError(null);
      setIsComplete(event.complete);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!stripe || !elements) {
      setError('Stripe has not loaded');
      return;
    }

    if (!isComplete) {
      setError('Please enter complete card information');
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      // Get the CardElement
      const cardElement = elements.getElement(CardElement);

      // Create a payment method
      const { error: methodError, paymentMethod } = await stripe.createPaymentMethod({
        type: 'card',
        card: cardElement,
      });

      if (methodError) {
        setError(methodError.message);
        setIsProcessing(false);
        return;
      }

      // Simulate payment processing
      // In production, you would send this to your backend
      // to create a PaymentIntent and confirm the payment
      
      console.log('Payment method created:', paymentMethod);

      // For demo: simulate successful payment after a delay
      setTimeout(() => {
        onPaymentSuccess({
          paymentMethodId: paymentMethod.id,
          status: 'succeeded',
          card: {
            last4: paymentMethod.card.last4,
            brand: paymentMethod.card.brand,
            exp_month: paymentMethod.card.exp_month,
            exp_year: paymentMethod.card.exp_year
          }
        });
        setIsProcessing(false);
      }, 1500);

    } catch (err) {
      setError('Payment processing failed. Please try again.');
      console.error('Payment error:', err);
      setIsProcessing(false);
    }
  };

  return (
    <div className="stripe-payment-form">
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="card-element">Card Details</label>
          <div className="card-element-container">
            <CardElement
              id="card-element"
              onChange={handleCardChange}
              options={{
                style: {
                  base: {
                    fontSize: '16px',
                    color: '#424770',
                    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                    '::placeholder': {
                      color: '#aab7c4',
                    },
                    ':-webkit-autofill': {
                      color: '#fce883',
                    },
                  },
                  invalid: {
                    color: '#fa755a',
                    iconColor: '#fa755a',
                  },
                  complete: {
                    color: '#27ae60',
                  },
                },
                hidePostalCode: false,
              }}
            />
          </div>
          {error && <div className="card-error">{error}</div>}
          {isComplete && !error && <div className="card-success">✓ Card information valid</div>}
        </div>

        <button
          type="submit"
          disabled={!stripe || isProcessing || !isComplete}
          className="stripe-submit-btn"
        >
          {isProcessing ? (
            <>
              <span className="spinner"></span> Processing...
            </>
          ) : (
            `Pay $${amount?.toFixed(2) || '0.00'}`
          )}
        </button>
      </form>
    </div>
  );
};

export default StripePaymentForm;