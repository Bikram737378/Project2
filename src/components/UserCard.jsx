import React from 'react';
import { FaUserCircle, FaEnvelope, FaPhone, FaBook } from 'react-icons/fa';

/**
 * User Card Component for displaying user information (Admin view)
 * @param {Object} props - Component props
 * @param {Object} props.user - User object
 * @param {Function} props.onManageBooks - Function to manage user's books
 */
const UserCard = ({ user, onManageBooks }) => {
  const getStudentTypeColor = (type) => {
    switch(type) {
      case 'Technical': return 'bg-blue-100 text-blue-800';
      case 'General': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="card hover:shadow-lg transition-shadow duration-200">
      <div className="flex items-start mb-4">
        <div className="flex-shrink-0 mr-4">
          {user.photo ? (
            <img 
              src={user.photo} 
              alt={`${user.firstName} ${user.lastName}`}
              className="w-16 h-16 rounded-full object-cover"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center">
              <FaUserCircle className="text-4xl text-gray-400" />
            </div>
          )}
        </div>
        
        <div className="flex-grow">
          <h3 className="text-lg font-semibold text-gray-800">
            {user.firstName} {user.lastName}
          </h3>
          <p className="text-sm text-gray-600">ID: {user.id}</p>
          <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full mt-1 inline-block ${getStudentTypeColor(user.studentType)}`}>
            {user.studentType}
          </span>
        </div>
      </div>
      
      <div className="space-y-2 mb-4">
        <div className="flex items-center text-sm text-gray-700">
          <FaEnvelope className="mr-2 text-gray-400" />
          <span>{user.email}</span>
        </div>
        
        <div className="flex items-center text-sm text-gray-700">
          <FaPhone className="mr-2 text-gray-400" />
          <span>{user.phone}</span>
        </div>
        
        <div className="flex items-center text-sm text-gray-700">
          <FaBook className="mr-2 text-gray-400" />
          <span>Books Borrowed: <span className="font-medium">{user.borrowedBooks?.length || 0}</span></span>
        </div>
      </div>
      
      {onManageBooks && (
        <button
          onClick={() => onManageBooks(user)}
          className="w-full btn-primary"
        >
          Manage Books
        </button>
      )}
    </div>
  );
};

export default UserCard;