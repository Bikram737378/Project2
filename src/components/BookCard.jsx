import React from 'react';
import { FaBook, FaUser, FaCalendarAlt, FaArrowRight } from 'react-icons/fa';

/**
 * Book Card Component for displaying book information
 * @param {Object} props - Component props
 * @param {Object} props.book - Book object
 * @param {boolean} props.isBorrowed - Whether book is in user's borrowed list
 * @param {Function} props.onAction - Action handler (borrow/return)
 * @param {string} props.actionText - Action button text
 */
const BookCard = ({ book, isBorrowed = false, onAction, actionText }) => {
  const getCategoryColor = (category) => {
    switch(category) {
      case 'Class 11 Technical': return 'bg-blue-100 text-blue-800';
      case 'Class 12 Technical': return 'bg-purple-100 text-purple-800';
      case 'Class 11 General': return 'bg-green-100 text-green-800';
      case 'Class 12 General': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="card hover:shadow-lg transition-shadow duration-200">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">{book.title}</h3>
          <p className="text-sm text-gray-600">by {book.author}</p>
        </div>
        <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${getCategoryColor(book.category)}`}>
          {book.category}
        </span>
      </div>
      
      <div className="space-y-2 mb-4">
        <div className="flex items-center text-sm text-gray-700">
          <FaBook className="mr-2 text-gray-400" />
          <span>Book ID: <span className="font-medium">{book.id}</span></span>
        </div>
        
        <div className="flex items-center text-sm text-gray-700">
          <FaUser className="mr-2 text-gray-400" />
          <span>Status: 
            <span className={`ml-1 font-medium ${book.available ? 'text-green-600' : 'text-red-600'}`}>
              {book.available ? 'Available' : 'Borrowed'}
            </span>
          </span>
        </div>
        
        {!book.available && book.borrowDate && (
          <div className="flex items-center text-sm text-gray-700">
            <FaCalendarAlt className="mr-2 text-gray-400" />
            <span>Due: <span className="font-medium">{book.returnDate}</span></span>
          </div>
        )}
      </div>
      
      {onAction && actionText && (
        <button
          onClick={() => onAction(book.id)}
          className={`w-full py-2 px-4 rounded-lg font-medium transition-colors duration-200 ${
            isBorrowed 
              ? 'bg-red-100 hover:bg-red-200 text-red-700' 
              : 'btn-primary'
          }`}
        >
          {actionText} <FaArrowRight className="inline ml-1" />
        </button>
      )}
    </div>
  );
};

export default BookCard;