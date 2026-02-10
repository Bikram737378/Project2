import { useState } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';

const getStoredAuth = (key) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

// Generate unique user ID
const generateUserId = (studentType) => {
  const prefix = studentType === 'Technical' ? 'TECH' : studentType === 'General' ? 'GEN' : 'OTH';
  const random = Math.floor(Math.random() * 9999)
    .toString()
    .padStart(4, '0');
  return `${prefix}${random}`;
};

// Generate unique admin ID (frontend helper only)
const generateAdminId = () => {
  const random = Math.floor(Math.random() * 9999)
    .toString()
    .padStart(4, '0');
  return `ADMIN${random}`;
};

// Authentication hook
export const useAuth = () => {
  const [currentUser, setCurrentUser] = useState(() => {
    return getStoredAuth('current_user');
  });
  
  const [currentAdmin, setCurrentAdmin] = useState(() => {
    return getStoredAuth('current_admin');
  });
  
  const [loading, setLoading] = useState(false);

  // Check if user is logged in
  const checkUserLogin = () => {
    return !!getStoredAuth('current_user');
  };

  // Check if admin is logged in
  const checkAdminLogin = () => {
    return !!getStoredAuth('current_admin');
  };

  // Student signup
  const studentSignup = async (userData) => {
    console.log('📝 Student signup:', userData);
    
    try {
      const res = await fetch(`${API_BASE_URL}/auth/students/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: userData.email,
          password: userData.password,
          firstName: userData.firstName,
          lastName: userData.lastName,
          phone: userData.phone,
          studentType:
            userData.studentType === 'Technical'
              ? 'TECHNICAL'
              : userData.studentType === 'General'
              ? 'GENERAL'
              : 'OTHER',
          studentId: generateUserId(userData.studentType),
          nationalId: userData.nationalId || undefined
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        const errorMsg = data?.error?.message || data?.message || 'Registration failed. Please check your connection and try again.';
        return { success: false, message: errorMsg };
      }

      console.log('✅ New student created:', data.student.studentId);
      return { success: true, userId: data.student.studentId, user: data.student };
    } catch (error) {
      console.error('Error during signup:', error);
      if (error.message === 'Failed to fetch' || error.name === 'TypeError') {
        return { success: false, message: 'Cannot connect to server. Please ensure the backend is running on http://localhost:4000' };
      }
      return { success: false, message: 'Registration failed. Please try again.' };
    }
  };

  // Student login
  const studentLogin = async (email, password) => {
    console.log('🔐 Student login attempt:', email);
    
    try {
      const res = await fetch(`${API_BASE_URL}/auth/students/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        console.log('❌ Student login failed');
        const errorMsg = data?.error?.message || data?.message || 'Invalid email or password. Please check your credentials and try again.';
        return { success: false, message: errorMsg };
      }

      const authPayload = {
        ...data.student,
        token: data.token
      };

      localStorage.setItem('current_user', JSON.stringify(authPayload));
      setCurrentUser(authPayload);

      console.log('✅ Student login successful:', data.student.studentId);
      return { success: true, user: authPayload };
    } catch (error) {
      console.error('Error during login:', error);
      if (error.message === 'Failed to fetch' || error.name === 'TypeError') {
        return { success: false, message: 'Cannot connect to server. Please ensure the backend is running on http://localhost:4000' };
      }
      return { success: false, message: 'Login failed. Please try again.' };
    }
  };

  // Student logout
  const studentLogout = () => {
    console.log('👋 Student logout');
    localStorage.removeItem('current_user');
    setCurrentUser(null);
  };

  // Admin login
  const adminLogin = async (identifier, password) => {
    console.log('🔐 Admin login attempt:', identifier);
    
    try {
      const email = identifier.includes('@') ? identifier : `${identifier.toLowerCase()}@library.com`;

      const res = await fetch(`${API_BASE_URL}/auth/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        console.log('❌ Admin login failed');
        const errorMsg = data?.error?.message || data?.message || 'Invalid admin credentials. Please check your email and password.';
        return { success: false, message: errorMsg };
      }

      const adminPayload = {
        ...data.admin,
        token: data.token
      };

      localStorage.setItem('current_admin', JSON.stringify(adminPayload));
      setCurrentAdmin(adminPayload);

      console.log('✅ Admin login successful:', adminPayload.email);
      return { success: true, admin: adminPayload };
    } catch (error) {
      console.error('Error during admin login:', error);
      if (error.message === 'Failed to fetch' || error.name === 'TypeError') {
        return { success: false, message: 'Cannot connect to server. Please ensure the backend is running on http://localhost:4000' };
      }
      return { success: false, message: 'Login failed. Please try again.' };
    }
  };

  // Admin signup
  const adminSignup = async () => {
    return {
      success: false,
      message:
        'Admin creation is restricted to Super Admins via the secure backend interface. Please contact your system administrator.'
    };
  };

  // Admin logout
  const adminLogout = () => {
    console.log('👋 Admin logout');
    localStorage.removeItem('current_admin');
    setCurrentAdmin(null);
  };

  // Get all users (admin only)
  const getAllUsers = async () => {
    const token = getStoredAuth('current_admin')?.token;
    if (!token) return [];

    try {
      const res = await fetch(`${API_BASE_URL}/reports/daily-transactions`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) return [];
      const data = await res.json();
      return data.data || [];
    } catch (error) {
      console.error('Error getting users:', error);
      return [];
    }
  };

  // Get all admins (admin only)
  const getAllAdmins = async () => {
    console.warn('getAllAdmins called, but backend endpoint is not implemented yet.');
    return [];
  };

  return {
    // State
    currentUser,
    currentAdmin,
    loading,
    
    // User functions
    studentSignup,
    studentLogin,
    studentLogout,
    checkUserLogin,
    
    // Admin functions
    adminLogin,
    adminSignup,
    adminLogout,
    checkAdminLogin,
    
    // Data functions
    getAllUsers,
    getAllAdmins,
    
    // Utility
    generateAdminId
  };
};