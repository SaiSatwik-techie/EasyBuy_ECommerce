import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import './UserProfile.css';

function UserProfile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [activeTab, setActiveTab] = useState('personal');

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    addresses: [],
    newAddress: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: ''
    }
  });

  // Load user profile from localStorage and user auth data on mount
  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const savedProfile = localStorage.getItem(`profile_${user.uid}`);
    
    // Extract first and last name from displayName
    let firstName = '';
    let lastName = '';
    if (user.displayName) {
      const nameParts = user.displayName.split(' ');
      firstName = nameParts[0] || '';
      lastName = nameParts.slice(1).join(' ') || '';
    }

    if (savedProfile) {
      try {
        const parsedProfile = JSON.parse(savedProfile);
        setFormData(parsedProfile);
      } catch (error) {
        console.error('Error parsing saved profile:', error);
        setFormData(prev => ({
          ...prev,
          email: user.email || '',
          firstName: firstName,
          lastName: lastName
        }));
      }
    } else {
      setFormData(prev => ({
        ...prev,
        email: user.email || '',
        firstName: firstName,
        lastName: lastName
      }));
    }
  }, [user, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setErrorMessage('');
  };

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      newAddress: {
        ...prev.newAddress,
        [name]: value
      }
    }));
  };

  const addAddress = () => {
    const { street, city, state, zipCode, country } = formData.newAddress;
    
    if (!street || !city || !state || !zipCode || !country) {
      setErrorMessage('Please fill in all address fields');
      return;
    }

    setFormData(prev => ({
      ...prev,
      addresses: [...prev.addresses, { ...prev.newAddress }],
      newAddress: {
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: ''
      }
    }));
  };

  const removeAddress = (index) => {
    setFormData(prev => ({
      ...prev,
      addresses: prev.addresses.filter((_, i) => i !== index)
    }));
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      setErrorMessage('');
      setSuccessMessage('');

      // Validate required fields
      if (!formData.firstName || !formData.lastName) {
        setErrorMessage('First name and last name are required');
        return;
      }

      if (!formData.email) {
        setErrorMessage('Email is required');
        return;
      }

      // Save to localStorage
      localStorage.setItem(`profile_${user.uid}`, JSON.stringify(formData));
      
      setSuccessMessage('Profile updated successfully!');
      setIsEditing(false);
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error('Error saving profile:', error);
      setErrorMessage('Failed to save profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      setErrorMessage('Failed to logout');
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className='user-profile-container'>
      <div className='profile-header'>
        <div className='profile-header-content'>
          <div className='profile-avatar'>
            {formData.firstName.charAt(0).toUpperCase()}{formData.lastName.charAt(0).toUpperCase()}
          </div>
          <div className='profile-header-text'>
            <h1>{formData.firstName} {formData.lastName}</h1>
            <p className='profile-email'>{formData.email}</p>
          </div>
        </div>
        <div className='profile-header-actions'>
          <button 
            className='edit-profile-btn'
            onClick={() => setIsEditing(!isEditing)}
          >
            {isEditing ? '✕ Cancel' : '✏️ Edit Profile'}
          </button>
          <button 
            className='logout-btn'
            onClick={handleLogout}
          >
            🚪 Logout
          </button>
        </div>
      </div>

      {/* Messages */}
      {successMessage && (
        <div className='success-message'>✓ {successMessage}</div>
      )}
      {errorMessage && (
        <div className='error-message'>✗ {errorMessage}</div>
      )}

      {/* Tabs */}
      <div className='profile-tabs'>
        <button 
          className={`tab-btn ${activeTab === 'personal' ? 'active' : ''}`}
          onClick={() => setActiveTab('personal')}
        >
          👤 Personal Info
        </button>
        <button 
          className={`tab-btn ${activeTab === 'addresses' ? 'active' : ''}`}
          onClick={() => setActiveTab('addresses')}
        >
          📍 Addresses
        </button>
        <button 
          className={`tab-btn ${activeTab === 'security' ? 'active' : ''}`}
          onClick={() => setActiveTab('security')}
        >
          🔒 Security
        </button>
      </div>

      {/* Content */}
      <div className='profile-content'>
        {/* Personal Info Tab */}
        {activeTab === 'personal' && (
          <div className='tab-content'>
            <h2>Personal Information</h2>
            
            <div className='form-grid'>
              <div className='form-group'>
                <label>First Name</label>
                <input
                  type='text'
                  name='firstName'
                  value={formData.firstName}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  placeholder='Enter first name'
                />
              </div>

              <div className='form-group'>
                <label>Last Name</label>
                <input
                  type='text'
                  name='lastName'
                  value={formData.lastName}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  placeholder='Enter last name'
                />
              </div>

              <div className='form-group'>
                <label>Email</label>
                <input
                  type='email'
                  name='email'
                  value={formData.email}
                  disabled
                  className='disabled-input'
                />
                <small>Email cannot be changed</small>
              </div>

              <div className='form-group'>
                <label>Phone Number</label>
                <input
                  type='tel'
                  name='phone'
                  value={formData.phone}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  placeholder='Enter phone number'
                />
              </div>

              <div className='form-group'>
                <label>Date of Birth</label>
                <input
                  type='date'
                  name='dateOfBirth'
                  value={formData.dateOfBirth}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                />
              </div>

              <div className='form-group'>
                <label>Gender</label>
                <select
                  name='gender'
                  value={formData.gender}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                >
                  <option value=''>Select gender</option>
                  <option value='male'>Male</option>
                  <option value='female'>Female</option>
                  <option value='other'>Other</option>
                  <option value='prefer-not-to-say'>Prefer not to say</option>
                </select>
              </div>
            </div>

            {isEditing && (
              <div className='form-actions'>
                <button 
                  className='save-btn'
                  onClick={handleSave}
                  disabled={isSaving}
                >
                  {isSaving ? 'Saving...' : '💾 Save Changes'}
                </button>
                <button 
                  className='cancel-btn'
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        )}

        {/* Addresses Tab */}
        {activeTab === 'addresses' && (
          <div className='tab-content'>
            <h2>Saved Addresses</h2>

            {/* Current Addresses */}
            {formData.addresses.length > 0 && (
              <div className='addresses-list'>
                <h3>Your Addresses</h3>
                {formData.addresses.map((address, index) => (
                  <div key={index} className='address-card'>
                    <div className='address-content'>
                      <p className='address-street'>{address.street}</p>
                      <p className='address-city'>
                        {address.city}, {address.state} {address.zipCode}
                      </p>
                      <p className='address-country'>{address.country}</p>
                    </div>
                    {isEditing && (
                      <button 
                        className='delete-address-btn'
                        onClick={() => removeAddress(index)}
                      >
                        🗑️ Delete
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Add New Address */}
            {isEditing && (
              <div className='add-address-section'>
                <h3>Add New Address</h3>
                <div className='address-form-grid'>
                  <div className='form-group'>
                    <label>Street Address</label>
                    <input
                      type='text'
                      name='street'
                      value={formData.newAddress.street}
                      onChange={handleAddressChange}
                      placeholder='Street address'
                    />
                  </div>

                  <div className='form-group'>
                    <label>City</label>
                    <input
                      type='text'
                      name='city'
                      value={formData.newAddress.city}
                      onChange={handleAddressChange}
                      placeholder='City'
                    />
                  </div>

                  <div className='form-group'>
                    <label>State/Province</label>
                    <input
                      type='text'
                      name='state'
                      value={formData.newAddress.state}
                      onChange={handleAddressChange}
                      placeholder='State'
                    />
                  </div>

                  <div className='form-group'>
                    <label>ZIP Code</label>
                    <input
                      type='text'
                      name='zipCode'
                      value={formData.newAddress.zipCode}
                      onChange={handleAddressChange}
                      placeholder='ZIP Code'
                    />
                  </div>

                  <div className='form-group'>
                    <label>Country</label>
                    <input
                      type='text'
                      name='country'
                      value={formData.newAddress.country}
                      onChange={handleAddressChange}
                      placeholder='Country'
                    />
                  </div>
                </div>

                <div className='form-actions'>
                  <button 
                    className='save-btn'
                    onClick={() => { addAddress(); handleSave(); }}
                  >
                    ➕ Add Address
                  </button>
                </div>
              </div>
            )}

            {formData.addresses.length === 0 && !isEditing && (
              <div className='no-addresses'>
                <p>No addresses saved yet. Click Edit Profile to add one.</p>
              </div>
            )}
          </div>
        )}

        {/* Security Tab */}
        {activeTab === 'security' && (
          <div className='tab-content'>
            <h2>Security Settings</h2>

            <div className='security-section'>
              <div className='security-item'>
                <div className='security-item-info'>
                  <h3>Password</h3>
                  <p>Change your password to keep your account secure</p>
                </div>
                <button className='security-btn' disabled>
                  🔐 Change Password
                </button>
              </div>

              <div className='security-item'>
                <div className='security-item-info'>
                  <h3>Two-Factor Authentication</h3>
                  <p>Add an extra layer of security to your account</p>
                </div>
                <button className='security-btn' disabled>
                  🔑 Enable 2FA
                </button>
              </div>

              <div className='security-item'>
                <div className='security-item-info'>
                  <h3>Active Sessions</h3>
                  <p>Manage your active sessions and login devices</p>
                </div>
                <button className='security-btn' disabled>
                  📱 View Sessions
                </button>
              </div>

              <div className='security-note'>
                <p>ℹ️ Advanced security features coming soon!</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default UserProfile;
