import emailjs from '@emailjs/browser';
import { EMAIL_CONFIG } from '../config/email';

// Initialize EmailJS with public key - only once
let isEmailJSInitialized = false;

const initializeEmailJS = () => {
  if (!isEmailJSInitialized && EMAIL_CONFIG.PUBLIC_KEY) {
    try {
      emailjs.init(EMAIL_CONFIG.PUBLIC_KEY);
      isEmailJSInitialized = true;
      console.log('✓ EmailJS initialized successfully');
    } catch (err) {
      console.error('EmailJS initialization error:', err);
    }
  }
};

// Initialize on module load
initializeEmailJS();

/**
 * Send verification email to user with timeout (non-blocking)
 */
export const sendVerificationEmail = async (email, verificationCode, userName) => {
  return new Promise((resolve) => {
    // Set timeout to prevent hanging
    const timeoutId = setTimeout(() => {
      console.warn('⏱️ Email sending timeout - continuing without blocking');
      resolve({
        success: false,
        message: 'Email service timeout'
      });
    }, 4000); // 4 second timeout

    (async () => {
      try {
        // Initialize if needed
        initializeEmailJS();

        // Validate email config
        if (!EMAIL_CONFIG.SERVICE_ID || !EMAIL_CONFIG.TEMPLATE_ID || !EMAIL_CONFIG.PUBLIC_KEY) {
          throw new Error('EmailJS configuration missing');
        }

        const templateParams = {
          to_email: email,
          user_name: userName || email,
          verification_code: verificationCode,
          verification_link: `${window.location.origin}/verify-email?code=${verificationCode}&email=${encodeURIComponent(email)}`,
          subject: 'Email Verification - EasyBuy'
        };

        console.log('📧 Sending verification email to:', email);
        const response = await emailjs.send(
          EMAIL_CONFIG.SERVICE_ID,
          EMAIL_CONFIG.TEMPLATE_ID,
          templateParams
        );

        clearTimeout(timeoutId);
        console.log('✓ Verification email sent successfully');
        resolve({
          success: true,
          message: 'Verification email sent!'
        });
      } catch (error) {
        clearTimeout(timeoutId);
        console.error('✗ Email error:', error.message);
        resolve({
          success: false,
          message: 'Email service error'
        });
      }
    })();
  });
};

/**
 * Send welcome email after successful registration
 */
export const sendWelcomeEmail = async (email, userName) => {
  try {
    const templateParams = {
      to_email: email,
      user_name: userName || email,
      subject: 'Welcome to EasyBuy!'
    };

    const response = await emailjs.send(
      EMAIL_CONFIG.SERVICE_ID,
      'template_welcome', // Different template ID for welcome email
      templateParams
    );

    console.log('✓ Welcome email sent successfully:', response.status);
    return {
      success: true,
      message: 'Welcome email sent!'
    };
  } catch (error) {
    console.error('✗ Error sending welcome email:', error);
    // Don't fail the registration if welcome email fails
    return {
      success: false,
      message: 'Welcome email could not be sent'
    };
  }
};

/**
 * Send order confirmation email
 */
export const sendOrderConfirmationEmail = async (email, orderDetails) => {
  try {
    const templateParams = {
      to_email: email,
      user_name: orderDetails.userName || email,
      order_id: orderDetails.orderId,
      order_date: orderDetails.orderDate,
      order_total: orderDetails.total,
      items: orderDetails.items,
      shipping_address: orderDetails.shippingAddress,
      subject: `Order Confirmation - ${orderDetails.orderId}`
    };

    const response = await emailjs.send(
      EMAIL_CONFIG.SERVICE_ID,
      'template_order_confirmation',
      templateParams
    );

    console.log('✓ Order confirmation email sent successfully:', response.status);
    return {
      success: true,
      message: 'Order confirmation email sent!'
    };
  } catch (error) {
    console.error('✗ Error sending order confirmation email:', error);
    return {
      success: false,
      message: 'Failed to send order confirmation email'
    };
  }
};

/**
 * Send password reset email
 */
export const sendPasswordResetEmail = async (email, resetLink) => {
  try {
    const templateParams = {
      to_email: email,
      reset_link: resetLink,
      subject: 'Password Reset - EasyBuy'
    };

    const response = await emailjs.send(
      EMAIL_CONFIG.SERVICE_ID,
      'template_password_reset',
      templateParams
    );

    console.log('✓ Password reset email sent successfully:', response.status);
    return {
      success: true,
      message: 'Password reset email sent! Check your inbox.'
    };
  } catch (error) {
    console.error('✗ Error sending password reset email:', error);
    return {
      success: false,
      message: 'Failed to send password reset email'
    };
  }
};
