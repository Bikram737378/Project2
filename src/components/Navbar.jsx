import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaBook, FaSignOutAlt, FaUser } from 'react-icons/fa';

/**
 * Navbar Component for student and admin dashboards
 * @param {Object} props - Component props
 * @param {string} props.userId - Current user ID
 * @param {Function} props.onLogout - Logout handler
 * @param {string} props.type - Navbar type ('student' or 'admin')
 * @param {Object} props.stats - Statistics for student dashboard
 */
const Navbar = ({ userId, onLogout, type = 'student', stats }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    if (onLogout) onLogout();
    navigate(type === 'admin' ? '/administrator' : '/');
  };

  return (
    <nav className="bg-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to={type === 'admin' ? '/administrator/dashboard' : '/dashboard'} className="flex items-center">
              <FaBook className="text-2xl text-primary-600 mr-2" />
              <span className="text-xl font-bold text-gray-800">Library System</span>
            </Link>
            
            {type === 'student' && stats && (
              <div className="hidden md:flex ml-10 space-x-8">
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">Total Books:</span>
                  <span className="font-semibold">{stats.totalBooks}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">Available:</span>
                  <span className="font-semibold text-green-600">{stats.availableBooks}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">My Books:</span>
                  <span className="font-semibold text-blue-600">{stats.myBooks}</span>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center bg-gray-100 rounded-lg px-3 py-2">
              <FaUser className="text-gray-500 mr-2" />
              <span className="text-sm font-medium text-gray-700">{userId}</span>
            </div>
            
            <button
              onClick={handleLogout}
              className="flex items-center text-gray-700 hover:text-red-600 transition-colors duration-200"
            >
              <FaSignOutAlt className="mr-1" />
              <span className="hidden md:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;