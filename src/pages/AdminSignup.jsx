import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import FormInput from '../components/FormInput';
import { useAuth } from '../utils/auth';
import { FaUserShield, FaArrowLeft } from 'react-icons/fa';

const AdminSignup = () => {
  const navigate = useNavigate();
  const { adminSignup } = useAuth();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    const result = await adminSignup(formData);
    
    if (result.success) {
      setTimeout(() => navigate('/administrator'), 2000);
    } else {
      setErrors({ submit: result.message });
    }
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-gray-800 rounded-2xl shadow-2xl p-8">
        <div>
          <Link to="/administrator" className="inline-flex items-center text-primary-400 hover:text-primary-300 mb-6">
            <FaArrowLeft className="mr-2" /> Back to Admin Login
          </Link>
          
          <div className="flex items-center justify-center mb-8">
            <div className="bg-primary-900 p-4 rounded-full">
              <FaUserShield className="text-4xl text-primary-400" />
            </div>
          </div>
          
          <h2 className="text-center text-3xl font-bold text-white">Admin Account Request</h2>
          <p className="mt-2 text-center text-sm text-gray-400">Request admin access (requires approval)</p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {errors.submit && (
            <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg">
              {errors.submit}
            </div>
          )}

          <FormInput
            type="text"
            name="name"
            label="Full Name"
            value={formData.name}
            onChange={handleChange}
            error={errors.name}
            required
            className="bg-gray-700 text-white border-gray-600"
          />

          <FormInput
            type="email"
            name="email"
            label="Email Address"
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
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

          <FormInput
            type="password"
            name="confirmPassword"
            label="Confirm Password"
            value={formData.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
            required
            className="bg-gray-700 text-white border-gray-600"
          />

          <div className="bg-yellow-900/30 border border-yellow-700 text-yellow-200 px-4 py-3 rounded-lg text-sm">
            <p className="font-medium mb-1">Note:</p>
            <p>Admin accounts must be created by a Super Administrator. Your request will be reviewed.</p>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-primary-600 hover:bg-primary-700 text-white font-medium py-3 px-4 rounded-lg text-lg disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isSubmitting ? 'Submitting Request...' : 'Submit Request'}
          </button>

          <div className="text-center">
            <p className="text-sm text-gray-400">
              Already have an admin account?{' '}
              <Link to="/administrator" className="font-medium text-primary-400 hover:text-primary-300">
                Sign in here
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminSignup;