import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import FormInput from '../components/FormInput';
import { useAuth } from '../utils/auth';
import { FaUserShield, FaArrowLeft } from 'react-icons/fa';

/**
 * Admin Login Page
 */
const AdminLogin = () => {
  const navigate = useNavigate();
  const { adminLogin } = useAuth();
  
  const [formData, setFormData] = useState({
    adminId: '',
    password: ''
  });
  
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.adminId.trim()) {
      setErrors({ adminId: 'Admin ID is required' });
      return;
    }
    
    if (!formData.password) {
      setErrors({ password: 'Password is required' });
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Simulate API call
      setTimeout(() => {
        const result = adminLogin(formData.adminId, formData.password);
        
        if (result.success) {
          navigate('/admin/dashboard');
        } else {
          setErrors({ submit: result.message });
        }
        
        setIsSubmitting(false);
      }, 1000);
    } catch (error) {
      setErrors({ submit: 'Login failed. Please try again.' });
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-gray-800 rounded-2xl shadow-2xl p-8">
        <div>
          <Link to="/" className="inline-flex items-center text-primary-400 hover:text-primary-300 mb-6">
            <FaArrowLeft className="mr-2" /> Back to Student Login
          </Link>
          
          <div className="flex items-center justify-center mb-8">
            <div className="bg-primary-900 p-4 rounded-full">
              <FaUserShield className="text-4xl text-primary-400" />
            </div>
          </div>
          
          <h2 className="text-center text-3xl font-bold text-white">
            Administrator Login
          </h2>
          <p className="mt-2 text-center text-sm text-gray-400">
            Access the library management system
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {errors.submit && (
            <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg">
              {errors.submit}
            </div>
          )}

          <FormInput
            type="text"
            name="adminId"
            label="Admin ID"
            value={formData.adminId}
            onChange={handleChange}
            error={errors.adminId}
            required
            className="bg-gray-700 text-white border-gray-600"
          />

          <FormInput
            type="password"
            name="password"
            label="Password"
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
            required
            className="bg-gray-700 text-white border-gray-600"
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-primary-600 hover:bg-primary-700 text-white font-medium py-3 px-4 rounded-lg text-lg disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isSubmitting ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Signing in...
              </span>
            ) : (
              <>
                <FaUserShield className="mr-2" />
                Sign In as Admin
              </>
            )}
          </button>

          <div className="text-center">
            <p className="text-sm text-gray-400">
              Demo Credentials: ADMIN001 / admin123
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;