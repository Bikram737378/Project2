import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import UserCard from '../components/UserCard';
import BookTable from '../components/BookTable';
import { useAuth } from '../utils/auth';
import { bookAPI } from '../utils/api';
import { FaUsers, FaBook, FaSearch, FaInfoCircle, FaUserShield, FaChartBar } from 'react-icons/fa';

/**
 * Admin Dashboard Page
 */
const AdminDashboard = () => {
  const navigate = useNavigate();
  const { adminLogout, checkAdminLogin } = useAuth();
  
  const [users, setUsers] = useState([]);
  const [books, setBooks] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSection, setSelectedSection] = useState('users');
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Redirect if not logged in
  useEffect(() => {
    console.log('🔍 Checking admin authentication...');
    if (!checkAdminLogin()) {
      console.log('🚫 Admin not authenticated, redirecting to admin login');
      navigate('/administrator');
    }
  }, [checkAdminLogin, navigate]);

  // Load data
  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      const allUsers = bookAPI.getAllUsers();
      const allBooks = bookAPI.getAllBooks();
      
      setUsers(allUsers);
      setBooks(allBooks);
      setLoading(false);
    }, 500);
  }, []);

  // Search users
  const filteredUsers = searchQuery 
    ? bookAPI.searchUsers(searchQuery)
    : users;

  // Group users by class/stream
  const groupedUsers = filteredUsers.reduce((acc, user) => {
    let group;
    if (user.studentType === 'Technical') {
      group = 'Technical Students';
    } else if (user.studentType === 'General') {
      group = 'General Students';
    } else {
      group = 'Other Students';
    }
    
    if (!acc[group]) acc[group] = [];
    acc[group].push(user);
    return acc;
  }, {});

  // Handle book operations
  const handleDeleteBook = (bookId) => {
    if (window.confirm('Are you sure you want to delete this book?')) {
      const result = bookAPI.deleteBook(bookId);
      if (result.success) {
        const updatedBooks = bookAPI.getAllBooks();
        setBooks(updatedBooks);
        alert('Book deleted successfully!');
      } else {
        alert(result.message);
      }
    }
  };

  const handleRenewBook = (bookId, newReturnDate) => {
    const result = bookAPI.renewBook(bookId, newReturnDate);
    if (result.success) {
      const updatedBooks = bookAPI.getAllBooks();
      setBooks(updatedBooks);
      alert('Book renewed successfully!');
    } else {
      alert(result.message);
    }
  };

  const handleAddBook = (bookData) => {
    const result = bookAPI.addBook(bookData);
    if (result.success) {
      const updatedBooks = bookAPI.getAllBooks();
      setBooks(updatedBooks);
      alert(`Book "${result.book.title}" added successfully!`);
    }
  };

  // Handle user book management
  const handleManageUserBooks = (user) => {
    setSelectedUser(user);
    setSelectedSection('userBooks');
  };

  const handleAddBookToUser = (userId, bookId) => {
    const result = bookAPI.borrowBook(bookId, userId);
    if (result.success) {
      const allUsers = bookAPI.getAllUsers();
      const allBooks = bookAPI.getAllBooks();
      setUsers(allUsers);
      setBooks(allBooks);
      
      // Update selected user
      const updatedUser = allUsers.find(u => u.id === userId);
      setSelectedUser(updatedUser);
      
      alert(`Book added to user successfully!`);
    } else {
      alert(result.message);
    }
  };

  const handleRemoveBookFromUser = (userId, bookId) => {
    const result = bookAPI.returnBook(bookId, userId);
    if (result.success) {
      const allUsers = bookAPI.getAllUsers();
      const allBooks = bookAPI.getAllBooks();
      setUsers(allUsers);
      setBooks(allBooks);
      
      // Update selected user
      const updatedUser = allUsers.find(u => u.id === userId);
      setSelectedUser(updatedUser);
      
      alert(`Book removed from user successfully!`);
    } else {
      alert(result.message);
    }
  };

  // Handle logout
  const handleLogout = () => {
    adminLogout();
    navigate('/administrator');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="text-center">
          <svg className="animate-spin h-12 w-12 text-primary-400 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p className="mt-4 text-gray-400">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  const adminId = 'ADMIN001';

  return (
    <div className="min-h-screen bg-gray-900">
      <Navbar 
        userId={adminId} 
        onLogout={handleLogout} 
        type="admin"
      />

      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Admin Controls */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-white mb-4 sm:mb-0">
              Library Administration
            </h1>
            
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedSection('users')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                  selectedSection === 'users'
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                <FaUsers className="inline mr-2" />
                Users
              </button>
              <button
                onClick={() => setSelectedSection('books')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                  selectedSection === 'books'
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                <FaBook className="inline mr-2" />
                Books
              </button>
              <button
                onClick={() => setSelectedSection('stats')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                  selectedSection === 'stats'
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                <FaChartBar className="inline mr-2" />
                Stats
              </button>
              <button
                onClick={() => setSelectedSection('about')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                  selectedSection === 'about'
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                <FaInfoCircle className="inline mr-2" />
                About
              </button>
            </div>
          </div>

          {/* Search Bar for Users */}
          {selectedSection === 'users' && (
            <div className="relative mb-6">
              <input
                type="text"
                placeholder="Search users by name, ID, or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              />
              <FaSearch className="absolute left-4 top-3.5 text-gray-400" />
            </div>
          )}
        </div>

        {/* Content Sections */}
        {selectedSection === 'users' && (
          <div>
            {Object.entries(groupedUsers).map(([group, groupUsers]) => (
              <div key={group} className="mb-10">
                <h2 className="text-xl font-bold text-white mb-6">{group} ({groupUsers.length})</h2>
                
                {groupUsers.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {groupUsers.map(user => (
                      <UserCard
                        key={user.id}
                        user={user}
                        onManageBooks={handleManageUserBooks}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 bg-gray-800 rounded-xl">
                    <p className="text-gray-400">No users found in this category</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {selectedSection === 'books' && (
          <BookTable
            books={books}
            onDelete={handleDeleteBook}
            onRenew={handleRenewBook}
            onAdd={handleAddBook}
          />
        )}

        {selectedSection === 'stats' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gray-800 p-6 rounded-xl">
                <h3 className="text-lg font-semibold text-white mb-4">Total Users</h3>
                <p className="text-3xl font-bold text-primary-400">{users.length}</p>
                <p className="text-gray-400 text-sm mt-2">Registered students</p>
              </div>
              
              <div className="bg-gray-800 p-6 rounded-xl">
                <h3 className="text-lg font-semibold text-white mb-4">Total Books</h3>
                <p className="text-3xl font-bold text-green-400">{books.length}</p>
                <p className="text-gray-400 text-sm mt-2">In library collection</p>
              </div>
              
              <div className="bg-gray-800 p-6 rounded-xl">
                <h3 className="text-lg font-semibold text-white mb-4">Available Books</h3>
                <p className="text-3xl font-bold text-blue-400">{books.filter(b => b.available).length}</p>
                <p className="text-gray-400 text-sm mt-2">Currently available</p>
              </div>
            </div>
          </div>
        )}

        {selectedSection === 'userBooks' && selectedUser && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">
                  Managing Books for {selectedUser.firstName} {selectedUser.lastName}
                </h2>
                <p className="text-gray-400">ID: {selectedUser.id}</p>
              </div>
              <button
                onClick={() => setSelectedSection('users')}
                className="btn-secondary"
              >
                Back to Users
              </button>
            </div>

            {/* User's Current Books */}
            <div className="card bg-gray-800">
              <h3 className="text-lg font-semibold text-white mb-4">Currently Borrowed Books</h3>
              {selectedUser.borrowedBooks && selectedUser.borrowedBooks.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-700">
                    <thead>
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">Book ID</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">Title</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">Due Date</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700">
                      {books
                        .filter(book => selectedUser.borrowedBooks.includes(book.id))
                        .map(book => (
                          <tr key={book.id}>
                            <td className="px-4 py-3 text-sm text-gray-300">{book.id}</td>
                            <td className="px-4 py-3 text-sm text-white">{book.title}</td>
                            <td className="px-4 py-3 text-sm text-gray-300">{book.returnDate}</td>
                            <td className="px-4 py-3">
                              <button
                                onClick={() => handleRemoveBookFromUser(selectedUser.id, book.id)}
                                className="text-red-400 hover:text-red-300 text-sm font-medium"
                              >
                                Remove
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-gray-400 py-4">No books currently borrowed</p>
              )}
            </div>

            {/* Available Books to Add */}
            <div className="card bg-gray-800">
              <h3 className="text-lg font-semibold text-white mb-4">Available Books to Add</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {books
                  .filter(book => book.available && !selectedUser.borrowedBooks.includes(book.id))
                  .slice(0, 6)
                  .map(book => (
                    <div key={book.id} className="bg-gray-700 rounded-lg p-4">
                      <h4 className="font-medium text-white mb-1">{book.title}</h4>
                      <p className="text-sm text-gray-400 mb-2">{book.author}</p>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-300">{book.category}</span>
                        <button
                          onClick={() => handleAddBookToUser(selectedUser.id, book.id)}
                          className="text-sm bg-primary-600 hover:bg-primary-700 text-white px-3 py-1 rounded"
                        >
                          Add to User
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
              {books.filter(book => book.available && !selectedUser.borrowedBooks.includes(book.id)).length === 0 && (
                <p className="text-gray-400 py-4">No available books to add</p>
              )}
            </div>
          </div>
        )}

        {selectedSection === 'about' && (
          <div className="card bg-gray-800">
            <h2 className="text-xl font-bold text-white mb-6">About Library Management System</h2>
            <div className="space-y-4 text-gray-300">
              <p>
                This is a complete Library Management System built with React, Vite, and Tailwind CSS.
                It provides separate interfaces for students and administrators.
              </p>
              
              <div>
                <h3 className="font-semibold text-white mb-2">Student Features:</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>User registration and login</li>
                  <li>Browse available books by category</li>
                  <li>Borrow and return books</li>
                  <li>View borrowed books with due dates</li>
                  <li>Search and filter books</li>
                </ul>
              </div>
              
              <div>
                <h3 className="font-semibold text-white mb-2">Admin Features:</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>View all users grouped by class/stream</li>
                  <li>Search users by name or ID</li>
                  <li>Manage user's borrowed books</li>
                  <li>Add, delete, and renew books</li>
                  <li>Full book inventory management</li>
                </ul>
              </div>
              
              <div className="pt-4 border-t border-gray-700">
                <p className="text-sm text-gray-400">
                  <strong>Note:</strong> This is a frontend demo application. All data is stored in 
                  localStorage and will be reset on page refresh. In a real application, this would 
                  connect to a backend API.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;