import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './utils/auth';

// Pages
import Signup from './pages/Signup';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import AdminSignup from './pages/AdminSignup';

// Loading Component
const LoadingSpinner = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="text-center">
      <div className="relative">
        <svg className="animate-spin h-12 w-12 text-primary-600 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-6 w-6 bg-primary-100 rounded-full"></div>
        </div>
      </div>
      <p className="mt-4 text-gray-600 font-medium">Loading Library System...</p>
    </div>
  </div>
);

// Protected Route Wrapper for Students
const StudentRoute = ({ children }) => {
  const { checkUserLogin } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      console.log('🔐 Checking student authentication...');
      const loggedIn = checkUserLogin();
      console.log('Student authenticated:', loggedIn);
      setIsAuthenticated(loggedIn);
      setIsLoading(false);
    };

    // Small delay to ensure localStorage is read
    const timer = setTimeout(checkAuth, 50);
    return () => clearTimeout(timer);
  }, [checkUserLogin]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated) {
    console.log('🚫 Student not authenticated, redirecting to login');
    return <Navigate to="/" replace />;
  }

  console.log('✅ Student authenticated, rendering protected route');
  return children;
};

// Protected Route Wrapper for Admins
const AdminRoute = ({ children }) => {
  const { checkAdminLogin } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      console.log('🔐 Checking admin authentication...');
      const loggedIn = checkAdminLogin();
      console.log('Admin authenticated:', loggedIn);
      setIsAuthenticated(loggedIn);
      setIsLoading(false);
    };

    const timer = setTimeout(checkAuth, 50);
    return () => clearTimeout(timer);
  }, [checkAdminLogin]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated) {
    console.log('🚫 Admin not authenticated, redirecting to admin login');
    return <Navigate to="/admin" replace />;
  }

  console.log('✅ Admin authenticated, rendering protected route');
  return children;
};

// Public Route Wrapper (redirects if already logged in)
const PublicRoute = ({ children, type = 'student' }) => {
  const { checkUserLogin, checkAdminLogin } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [shouldRedirect, setShouldRedirect] = useState(false);
  const [redirectTo, setRedirectTo] = useState('/');

  useEffect(() => {
    const checkAuth = () => {
      console.log('🔍 Checking public route access...');
      
      const userLoggedIn = checkUserLogin();
      const adminLoggedIn = checkAdminLogin();
      
      console.log('User logged in:', userLoggedIn);
      console.log('Admin logged in:', adminLoggedIn);
      
      if (userLoggedIn) {
        setShouldRedirect(true);
        setRedirectTo('/dashboard');
      } else if (adminLoggedIn) {
        setShouldRedirect(true);
        setRedirectTo('/admin/dashboard');
      }
      
      setIsLoading(false);
    };

    const timer = setTimeout(checkAuth, 50);
    return () => clearTimeout(timer);
  }, [checkUserLogin, checkAdminLogin]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (shouldRedirect) {
    console.log(`📍 Already logged in, redirecting to: ${redirectTo}`);
    return <Navigate to={redirectTo} replace />;
  }

  console.log('✅ Not logged in, rendering public route');
  return children;
};

// Main App Component
function App() {
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    console.log('🚀 Library Management System Starting...');
    console.log('📱 Version: 1.0.0');
    console.log('📅', new Date().toLocaleString());
    
    // Initialize app
    const timer = setTimeout(() => {
      setIsInitialized(true);
      console.log('✅ App initialized successfully');
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  if (!isInitialized) {
    return <LoadingSpinner />;
  }

  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Public Routes - Only accessible when NOT logged in */}
          <Route
            path="/"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />
          
          <Route
            path="/signup"
            element={
              <PublicRoute>
                <Signup />
              </PublicRoute>
            }
          />
          
          <Route
            path="/admin"
            element={
              <PublicRoute type="admin">
                <AdminLogin />
              </PublicRoute>
            }
          />
          
          <Route
            path="/admin/signup"
            element={
              <PublicRoute type="admin">
                <AdminSignup />
              </PublicRoute>
            }
          />

          {/* Protected Student Routes - Only accessible when student is logged in */}
          <Route
            path="/dashboard"
            element={
              <StudentRoute>
                <Dashboard />
              </StudentRoute>
            }
          />

          {/* Protected Admin Routes - Only accessible when admin is logged in */}
          <Route
            path="/admin/dashboard"
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            }
          />

          {/* Fallback Route */}
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>

        {/* Footer */}
        <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 py-2 px-4 text-center">
          <p className="text-xs text-gray-500">
            Library Management System © 2024 | 
            <span className="mx-2">•</span>
            <a href="/" className="text-primary-600 hover:text-primary-700">Student Login</a>
            <span className="mx-2">•</span>
            <a href="/admin" className="text-primary-600 hover:text-primary-700">Admin Login</a>
            <span className="mx-2">•</span>
            <button
              onClick={() => {
                localStorage.clear();
                window.location.reload();
              }}
              className="text-red-600 hover:text-red-700"
            >
              Reset Data
            </button>
          </p>
        </footer>
      </div>
    </Router>
  );
}

export default App;