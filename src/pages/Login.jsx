import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import FormInput from '../components/FormInput';
import { useAuth } from '../utils/auth';
import { FaBook, FaSignInAlt, FaUserShield, FaUserPlus } from 'react-icons/fa';

/**
 * Student Login Page
 */
const Login = () => {
  const navigate = useNavigate();
  const { studentLogin, checkUserLogin } = useAuth();
  
  // Check if already logged in
  useEffect(() => {
    console.log('🔍 Checking login status...');
    if (checkUserLogin()) {
      console.log('✅ Already logged in, redirecting to dashboard');
      navigate('/dashboard');
    }
  }, [checkUserLogin, navigate]);
  
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [showDebug, setShowDebug] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setLoginError(''); // Clear error when user types
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('📤 Login form submitted');
    
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    
    setIsSubmitting(true);
    setLoginError('');
    
    try {
      const result = studentLogin(formData.email, formData.password);
      
      if (result.success) {
        console.log('✅ Login successful, redirecting...');
        // Small delay to ensure state is updated
        setTimeout(() => {
          navigate('/dashboard');
        }, 100);
      } else {
        setLoginError(result.message || 'Invalid credentials. Please try again.');
      }
    } catch (error) {
      console.error('Login error:', error);
      setLoginError('An error occurred during login. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Quick login for testing
  const handleQuickLogin = (email, password) => {
    setFormData({ email, password });
    setLoginError('');
    
    // Submit after a short delay
    setTimeout(() => {
      const submitEvent = new Event('submit', { cancelable: true, bubbles: true });
      e.currentTarget.dispatchEvent(submitEvent);
    }, 100);
  };

  // Reset database (for testing)
  const resetDatabase = () => {
    if (window.confirm('Reset all data? This will clear all users, books, and admins.')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-gray-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <div className="bg-primary-100 p-4 rounded-full">
              <FaBook className="text-4xl text-primary-600" />
            </div>
          </div>
          
          <h1 className="text-3xl font-bold text-gray-900">
            Library Management System
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Sign in to your student account
          </p>
        </div>

        {/* Error Message */}
        {loginError && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg animate-pulse">
            <div className="flex items-center">
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              {loginError}
            </div>
          </div>
        )}

        {/* Quick Login for Testing */}
        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
          <div className="flex justify-between items-center mb-2">
            <p className="text-sm font-medium text-gray-700">Quick Login (Testing)</p>
            <button
              type="button"
              onClick={() => setShowDebug(!showDebug)}
              className="text-xs text-primary-600 hover:text-primary-700"
            >
              {showDebug ? 'Hide' : 'Show'} Debug
            </button>
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setFormData({
                  email: 'john@example.com',
                  password: 'password123'
                });
              }}
              className="text-sm bg-blue-100 hover:bg-blue-200 text-blue-800 py-2 px-3 rounded transition-colors"
            >
              John Doe
            </button>
            <button
              type="button"
              onClick={() => {
                setFormData({
                  email: 'jane@example.com',
                  password: 'password123'
                });
              }}
              className="text-sm bg-green-100 hover:bg-green-200 text-green-800 py-2 px-3 rounded transition-colors"
            >
              Jane Smith
            </button>
          </div>
        </div>

        {/* Login Form */}
        <form className="mt-4 space-y-6" onSubmit={handleSubmit}>
          <FormInput
            type="email"
            name="email"
            label="Email Address"
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
            required
            placeholder="student@example.com"
          />

          <FormInput
            type="password"
            name="password"
            label="Password"
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
            required
            placeholder="••••••••"
          />

          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                defaultChecked
              />
              <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700">
                Remember me
              </label>
            </div>

            <div className="text-sm">
              <a href="#" className="font-medium text-primary-600 hover:text-primary-700">
                Forgot password?
              </a>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full btn-primary py-3 text-lg font-medium disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Signing in...
              </>
            ) : (
              <>
                <FaSignInAlt className="mr-2" />
                Sign In
              </>
            )}
          </button>

          <div className="text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <Link to="/signup" className="font-medium text-primary-600 hover:text-primary-700">
                Sign up here
              </Link>
            </p>
          </div>
        </form>

        {/* Admin Access Section */}
        <div className="relative mt-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-white text-gray-500">Or continue as</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Link
            to="/admin"
            className="flex items-center justify-center btn-secondary py-3 hover:bg-gray-300 transition-colors"
          >
            <FaUserShield className="mr-2" />
            Administrator
          </Link>
          
          <button
            type="button"
            onClick={resetDatabase}
            className="flex items-center justify-center bg-red-50 hover:bg-red-100 text-red-700 font-medium py-3 px-4 rounded-lg transition-colors border border-red-200"
          >
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
            </svg>
            Reset Data
          </button>
        </div>

        {/* Debug Info (Hidden by default) */}
        {showDebug && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-xs font-medium text-gray-700 mb-2">Debug Information:</p>
            <div className="text-xs text-gray-600 space-y-1 font-mono">
              <p>Email: {formData.email}</p>
              <p>Password Length: {formData.password.length}</p>
              <p>Status: {isSubmitting ? 'Submitting...' : 'Ready'}</p>
              <p>Users in DB: {JSON.parse(localStorage.getItem('library_users') || '[]').length}</p>
              <p>Current User: {localStorage.getItem('current_user') ? 'Logged In' : 'Not Logged In'}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                console.log('=== DEBUG INFO ===');
                console.log('Form Data:', formData);
                console.log('Users:', JSON.parse(localStorage.getItem('library_users') || '[]'));
                console.log('Current User:', localStorage.getItem('current_user'));
                console.log('=================');
              }}
              className="mt-2 text-xs text-blue-600 hover:text-blue-800"
            >
              Print to Console
            </button>
          </div>
        )}

        {/* Demo Credentials */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-sm font-medium text-blue-800 mb-1">Demo Credentials:</p>
          <div className="text-xs text-blue-700 space-y-1">
            <p><span className="font-medium">Student:</span> john@example.com / password123</p>
            <p><span className="font-medium">Student:</span> jane@example.com / password123</p>
            <p><span className="font-medium">Admin:</span> ADMIN001 / admin123</p>
            <p><span className="font-medium">Admin:</span> ADMIN002 / manager123</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;