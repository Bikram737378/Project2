import { useState, useEffect } from 'react';

// Initialize localStorage with demo data
const initializeDemoData = () => {
  console.log('🔄 Initializing demo data...');
  
  // Initialize users
  if (!localStorage.getItem('library_users')) {
    const demoUsers = [
      {
        id: 'STU001',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'password123',
        phone: '+1234567890',
        studentType: 'Technical',
        photo: null,
        borrowedBooks: ['BK001', 'BK003']
      },
      {
        id: 'STU002',
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane@example.com',
        password: 'password123',
        phone: '+0987654321',
        studentType: 'General',
        photo: null,
        borrowedBooks: ['BK002']
      }
    ];
    localStorage.setItem('library_users', JSON.stringify(demoUsers));
    console.log('✅ Demo users created');
  }

  // Initialize books
  if (!localStorage.getItem('library_books')) {
    const demoBooks = [
      {
        id: 'BK001',
        title: 'Introduction to Computer Science',
        author: 'John Smith',
        category: 'Class 11 Technical',
        available: false,
        borrowedBy: 'STU001',
        borrowDate: '2024-01-15',
        returnDate: '2024-02-15'
      },
      {
        id: 'BK002',
        title: 'Advanced Mathematics',
        author: 'Alice Johnson',
        category: 'Class 12 Technical',
        available: false,
        borrowedBy: 'STU002',
        borrowDate: '2024-01-20',
        returnDate: '2024-02-20'
      },
      {
        id: 'BK003',
        title: 'English Literature',
        author: 'Robert Brown',
        category: 'Class 11 General',
        available: false,
        borrowedBy: 'STU001',
        borrowDate: '2024-01-10',
        returnDate: '2024-02-10'
      },
      {
        id: 'BK004',
        title: 'Physics Fundamentals',
        author: 'Michael Chen',
        category: 'Class 12 Technical',
        available: true,
        borrowedBy: null,
        borrowDate: null,
        returnDate: null
      },
      {
        id: 'BK005',
        title: 'History of Art',
        author: 'Sarah Williams',
        category: 'Other Books',
        available: true,
        borrowedBy: null,
        borrowDate: null,
        returnDate: null
      }
    ];
    localStorage.setItem('library_books', JSON.stringify(demoBooks));
    console.log('✅ Demo books created');
  }

  // Initialize admins
  if (!localStorage.getItem('library_admins')) {
    const demoAdmins = [
      {
        id: 'ADMIN001',
        name: 'Super Admin',
        email: 'admin@library.com',
        password: 'admin123',
        role: 'Super Administrator',
        createdAt: '2024-01-01'
      },
      {
        id: 'ADMIN002',
        name: 'Library Manager',
        email: 'manager@library.com',
        password: 'manager123',
        role: 'Library Manager',
        createdAt: '2024-01-01'
      }
    ];
    localStorage.setItem('library_admins', JSON.stringify(demoAdmins));
    console.log('✅ Demo admins created');
  }
};

// Call initialization
initializeDemoData();

// Generate unique user ID
const generateUserId = (studentType) => {
  const users = JSON.parse(localStorage.getItem('library_users') || '[]');
  const prefix = studentType === 'Technical' ? 'TECH' : studentType === 'General' ? 'GEN' : 'OTH';
  const count = users.filter(u => u.studentType === studentType).length + 1;
  return `${prefix}${count.toString().padStart(3, '0')}`;
};

// Generate unique admin ID
const generateAdminId = () => {
  const admins = JSON.parse(localStorage.getItem('library_admins') || '[]');
  const count = admins.length + 1;
  return `ADMIN${count.toString().padStart(3, '0')}`;
};

// Authentication hook
export const useAuth = () => {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const user = localStorage.getItem('current_user');
      return user ? JSON.parse(user) : null;
    } catch (error) {
      console.error('Error reading current user:', error);
      return null;
    }
  });
  
  const [currentAdmin, setCurrentAdmin] = useState(() => {
    try {
      const admin = localStorage.getItem('current_admin');
      return admin ? JSON.parse(admin) : null;
    } catch (error) {
      console.error('Error reading current admin:', error);
      return null;
    }
  });
  
  const [loading, setLoading] = useState(false);

  // Check if user is logged in
  const checkUserLogin = () => {
    try {
      const user = localStorage.getItem('current_user');
      return user !== null;
    } catch (error) {
      console.error('Error checking user login:', error);
      return false;
    }
  };

  // Check if admin is logged in
  const checkAdminLogin = () => {
    try {
      const admin = localStorage.getItem('current_admin');
      return admin !== null;
    } catch (error) {
      console.error('Error checking admin login:', error);
      return false;
    }
  };

  // Student signup
  const studentSignup = (userData) => {
    console.log('📝 Student signup:', userData);
    
    try {
      const users = JSON.parse(localStorage.getItem('library_users') || '[]');
      
      // Check if email already exists
      const existingUser = users.find(u => u.email === userData.email);
      if (existingUser) {
        return { success: false, message: 'Email already registered' };
      }
      
      const userId = generateUserId(userData.studentType);
      
      const newUser = {
        ...userData,
        id: userId,
        borrowedBooks: []
      };
      
      users.push(newUser);
      localStorage.setItem('library_users', JSON.stringify(users));
      
      console.log('✅ New student created:', userId);
      return { success: true, userId, user: newUser };
    } catch (error) {
      console.error('Error during signup:', error);
      return { success: false, message: 'Registration failed' };
    }
  };

  // Student login
  const studentLogin = (email, password) => {
    console.log('🔐 Student login attempt:', email);
    
    try {
      const users = JSON.parse(localStorage.getItem('library_users') || '[]');
      const user = users.find(u => u.email === email && u.password === password);
      
      if (user) {
        // Remove password from user object before storing
        const { password: _, ...userWithoutPassword } = user;
        
        localStorage.setItem('current_user', JSON.stringify(userWithoutPassword));
        setCurrentUser(userWithoutPassword);
        
        console.log('✅ Student login successful:', user.id);
        return { success: true, user: userWithoutPassword };
      }
      
      console.log('❌ Student login failed: Invalid credentials');
      return { success: false, message: 'Invalid email or password' };
    } catch (error) {
      console.error('Error during login:', error);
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
  const adminLogin = (adminId, password) => {
    console.log('🔐 Admin login attempt:', adminId);
    
    try {
      const admins = JSON.parse(localStorage.getItem('library_admins') || '[]');
      const admin = admins.find(a => a.id === adminId && a.password === password);
      
      if (admin) {
        // Remove password from admin object before storing
        const { password: _, ...adminWithoutPassword } = admin;
        
        localStorage.setItem('current_admin', JSON.stringify(adminWithoutPassword));
        setCurrentAdmin(adminWithoutPassword);
        
        console.log('✅ Admin login successful:', admin.id);
        return { success: true, admin: adminWithoutPassword };
      }
      
      console.log('❌ Admin login failed: Invalid credentials');
      return { success: false, message: 'Invalid admin ID or password' };
    } catch (error) {
      console.error('Error during admin login:', error);
      return { success: false, message: 'Login failed. Please try again.' };
    }
  };

  // Admin signup
  const adminSignup = (adminData) => {
    console.log('📝 Admin signup:', adminData);
    
    try {
      const admins = JSON.parse(localStorage.getItem('library_admins') || '[]');
      
      // Check if admin ID already exists
      const existingAdmin = admins.find(a => a.id === adminData.id);
      if (existingAdmin) {
        return { success: false, message: 'Admin ID already exists' };
      }
      
      const newAdmin = {
        ...adminData,
        createdAt: new Date().toISOString()
      };
      
      admins.push(newAdmin);
      localStorage.setItem('library_admins', JSON.stringify(admins));
      
      console.log('✅ New admin created:', adminData.id);
      return { success: true, admin: newAdmin };
    } catch (error) {
      console.error('Error during admin signup:', error);
      return { success: false, message: 'Admin creation failed' };
    }
  };

  // Admin logout
  const adminLogout = () => {
    console.log('👋 Admin logout');
    localStorage.removeItem('current_admin');
    setCurrentAdmin(null);
  };

  // Get all users (admin only)
  const getAllUsers = () => {
    try {
      return JSON.parse(localStorage.getItem('library_users') || '[]');
    } catch (error) {
      console.error('Error getting users:', error);
      return [];
    }
  };

  // Get all admins (admin only)
  const getAllAdmins = () => {
    try {
      return JSON.parse(localStorage.getItem('library_admins') || '[]');
    } catch (error) {
      console.error('Error getting admins:', error);
      return [];
    }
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