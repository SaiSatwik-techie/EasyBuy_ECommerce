import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './Login.css';

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated } = useAuth();
  
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [verificationRequired, setVerificationRequired] = useState(false);
  const [unverifiedEmail, setUnverifiedEmail] = useState('');

  // Check if user is already logged in
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  // Get message from registration page
  useEffect(() => {
    if (location.state?.message) {
      setSuccessMessage(location.state.message);
    }
  }, [location.state]);

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError(''); // Clear error when user starts typing
  };

  // Validate form
  const validateForm = () => {
    if (!formData.email.includes('@')) {
      setError('Please enter a valid email');
      return false;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return false;
    }
    return true;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    setError('');

    try {
      const result = await login(formData.email, formData.password);

      if (result.success) {
        // Clear success message and redirect
        setSuccessMessage('');
        navigate('/');
      } else if (result.requiresVerification) {
        // Email verification required
        setVerificationRequired(true);
        setUnverifiedEmail(result.email);
        setError('');
        setSuccessMessage('');
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('Login failed. Please try again.');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='login-container'>
      <div className='login-wrapper'>
        <div className='login-card'>
          <div className='login-header'>
            <h1>Welcome Back!</h1>
            <p>Login to your EasyBuy account</p>
          </div>

          {/* Success Message */}
          {successMessage && (
            <div className='alert alert-success'>
              ✅ {successMessage}
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className='alert alert-error'>
              ❌ {error}
            </div>
          )}

          {/* Verification Required Message */}
          {verificationRequired && (
            <div style={{
              backgroundColor: '#fff3cd',
              color: '#856404',
              padding: '15px',
              borderRadius: '6px',
              marginBottom: '20px',
              border: '1px solid #ffeaa7'
            }}>
              <h4 style={{ margin: '0 0 10px 0' }}>📧 Email Verification Required</h4>
              <p style={{ margin: '0 0 10px 0' }}>
                A verification email has been sent to <strong>{unverifiedEmail}</strong>
              </p>
              <p style={{ margin: '0 0 10px 0', fontSize: '0.9rem' }}>
                Please check your inbox and click the verification link to activate your account.
              </p>
              <p style={{ margin: '0 0 10px 0', fontSize: '0.9rem' }}>
                💡 Don't see the email? Check your spam or junk folder.
              </p>
              <button
                onClick={() => {
                  setVerificationRequired(false);
                  setUnverifiedEmail('');
                  setFormData({ email: '', password: '' });
                }}
                style={{
                  backgroundColor: '#ffc107',
                  border: 'none',
                  padding: '8px 16px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                Back to Login
              </button>
            </div>
          )}

          {/* Login Form */}
          {!verificationRequired && (
            <form onSubmit={handleSubmit} className='login-form'>
            {/* Email */}
            <div className='form-group'>
              <label htmlFor='email'>Email Address</label>
              <input
                type='email'
                id='email'
                name='email'
                value={formData.email}
                onChange={handleChange}
                placeholder='Enter your email'
                required
              />
            </div>

            {/* Password */}
            <div className='form-group'>
              <label htmlFor='password'>Password</label>
              <input
                type='password'
                id='password'
                name='password'
                value={formData.password}
                onChange={handleChange}
                placeholder='Enter your password'
                required
              />
            </div>

            {/* Remember Me & Forgot Password */}
            <div className='form-options'>
              <label className='remember-me'>
                <input type='checkbox' />
                <span>Remember me</span>
              </label>
              <Link to='/forgot-password' className='forgot-password'>
                Forgot password?
              </Link>
            </div>

            {/* Submit Button */}
            <button 
              type='submit' 
              className='btn-login'
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
          )}

          {/* Register Link */}
          {!verificationRequired && (
          <div className='login-footer'>
            <p>Don't have an account? <Link to='/register'>Register here</Link></p>
          </div>
          )}
        </div>

        {/* Info Box */}
        <div className='login-info'>
          <h3>Demo Credentials (for testing)</h3>
          <p><strong>Email:</strong> test@example.com</p>
          <p><strong>Password:</strong> password123</p>
          <small>Create your own account to get started!</small>
        </div>
      </div>
    </div>
  );
}

export default Login;