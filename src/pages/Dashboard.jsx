import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import BookCard from '../components/BookCard';
import { useAuth } from '../utils/auth';
import { bookAPI } from '../utils/api';
import { 
  FaBook, 
  FaSearch, 
  FaFilter, 
  FaCalendarAlt, 
  FaUserCircle,
  FaArrowRight,
  FaSignOutAlt,
  FaHome,
  FaBars,
  FaTimes,
  FaBell,
  FaHistory,
  FaChartBar,
  FaClock
} from 'react-icons/fa';

/**
 * Student Dashboard Page
 */
const Dashboard = () => {
  const navigate = useNavigate();
  const { currentUser, studentLogout, checkUserLogin } = useAuth();
  
  const [books, setBooks] = useState([]);
  const [availableBooks, setAvailableBooks] = useState([]);
  const [myBooks, setMyBooks] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('available');
  const [notifications, setNotifications] = useState([]);

  // Redirect if not logged in
  useEffect(() => {
    console.log('🔍 Checking authentication for dashboard...');
    if (!checkUserLogin()) {
      console.log('🚫 Not authenticated, redirecting to login');
      navigate('/');
    }
  }, [checkUserLogin, navigate]);

  // Load books data
  useEffect(() => {
    if (currentUser) {
      console.log('📚 Loading books data for user:', currentUser.id);
      setLoading(true);
      
      // Simulate API delay
      setTimeout(() => {
        try {
          const allBooks = bookAPI.getAllBooks();
          const available = bookAPI.getAvailableBooks();
          const userBooks = bookAPI.getUserBooks(currentUser.id);
          
          console.log('✅ Books loaded:', {
            total: allBooks.length,
            available: available.length,
            myBooks: userBooks.length
          });
          
          setBooks(allBooks);
          setAvailableBooks(available);
          setMyBooks(userBooks);
          
          // Check for overdue books
          const today = new Date().toISOString().split('T')[0];
          const overdueBooks = userBooks.filter(book => 
            book.returnDate && book.returnDate < today
          );
          
          if (overdueBooks.length > 0) {
            setNotifications(overdueBooks.map(book => ({
              id: `overdue-${book.id}`,
              type: 'warning',
              message: `Book "${book.title}" is overdue! Please return by ${book.returnDate}`,
              bookId: book.id
            })));
          }
          
          setLoading(false);
        } catch (error) {
          console.error('Error loading books:', error);
          setLoading(false);
        }
      }, 800);
    }
  }, [currentUser]);

  // Filter books based on search and category
  const filteredAvailableBooks = availableBooks.filter(book => {
    const matchesSearch = searchQuery === '' || 
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.id.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'All' || book.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  // Group books by category for statistics
  const booksByCategory = books.reduce((acc, book) => {
    acc[book.category] = (acc[book.category] || 0) + 1;
    return acc;
  }, {});

  // Handle borrow book
  const handleBorrowBook = (bookId) => {
    if (!currentUser) return;
    
    if (window.confirm('Are you sure you want to borrow this book?')) {
      const result = bookAPI.borrowBook(bookId, currentUser.id);
      if (result.success) {
        // Refresh data
        const allBooks = bookAPI.getAllBooks();
        const available = bookAPI.getAvailableBooks();
        const userBooks = bookAPI.getUserBooks(currentUser.id);
        
        setBooks(allBooks);
        setAvailableBooks(available);
        setMyBooks(userBooks);
        
        // Show success message
        alert(`Successfully borrowed "${result.book.title}"! Please return by ${result.book.returnDate}.`);
        
        // Update notifications
        setNotifications(prev => [{
          id: `borrow-${Date.now()}`,
          type: 'success',
          message: `Successfully borrowed "${result.book.title}"`,
          timestamp: new Date().toLocaleTimeString()
        }, ...prev]);
      } else {
        alert(result.message);
      }
    }
  };

  // Handle return book
  const handleReturnBook = (bookId) => {
    if (!currentUser) return;
    
    if (window.confirm('Are you sure you want to return this book?')) {
      const result = bookAPI.returnBook(bookId, currentUser.id);
      if (result.success) {
        // Refresh data
        const allBooks = bookAPI.getAllBooks();
        const available = bookAPI.getAvailableBooks();
        const userBooks = bookAPI.getUserBooks(currentUser.id);
        
        setBooks(allBooks);
        setAvailableBooks(available);
        setMyBooks(userBooks);
        
        // Show success message
        alert('Book returned successfully! Thank you for returning on time.');
        
        // Update notifications
        setNotifications(prev => [{
          id: `return-${Date.now()}`,
          type: 'info',
          message: 'Book returned successfully',
          timestamp: new Date().toLocaleTimeString()
        }, ...prev]);
      } else {
        alert(result.message);
      }
    }
  };

  // Handle logout
  const handleLogout = () => {
    studentLogout();
    navigate('/');
  };

  // Clear all notifications
  const clearNotifications = () => {
    setNotifications([]);
  };

  // Calculate statistics
  const stats = {
    totalBooks: books.length,
    availableBooks: availableBooks.length,
    myBooks: myBooks.length,
    overdueBooks: myBooks.filter(book => {
      if (!book.returnDate) return false;
      const today = new Date().toISOString().split('T')[0];
      return book.returnDate < today;
    }).length
  };

  const categories = [
    'All', 
    'Class 11 Technical', 
    'Class 11 General', 
    'Class 12 Technical', 
    'Class 12 General', 
    'Other Books'
  ];

  // Get book categories for the chart
  const bookCategories = Object.keys(booksByCategory).map(category => ({
    name: category,
    count: booksByCategory[category],
    color: category === 'Class 11 Technical' ? 'bg-blue-500' :
           category === 'Class 12 Technical' ? 'bg-purple-500' :
           category === 'Class 11 General' ? 'bg-green-500' :
           category === 'Class 12 General' ? 'bg-yellow-500' :
           'bg-gray-500'
  }));

  if (loading || !currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <svg className="animate-spin h-16 w-16 text-primary-600 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <FaBook className="absolute inset-0 m-auto text-primary-300 text-2xl" />
          </div>
          <p className="mt-6 text-lg font-medium text-gray-700">Loading your dashboard...</p>
          <p className="mt-2 text-gray-500">Fetching your library data</p>
          <div className="mt-4 w-48 h-2 bg-gray-200 rounded-full mx-auto overflow-hidden">
            <div className="h-full bg-primary-600 rounded-full animate-pulse" style={{ width: '70%' }}></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navbar */}
      <nav className="bg-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 rounded-md text-gray-700 hover:text-primary-600 hover:bg-gray-100 lg:hidden"
              >
                {sidebarOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
              </button>
              
              <div className="flex items-center ml-4">
                <FaBook className="text-2xl text-primary-600 mr-2" />
                <span className="text-xl font-bold text-gray-800 hidden sm:block">Library Dashboard</span>
                <span className="text-sm text-primary-600 font-medium ml-3 hidden md:inline-block">
                  Welcome, {currentUser.firstName}!
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {/* Notifications */}
              <div className="relative">
                <button className="p-2 text-gray-600 hover:text-primary-600 relative">
                  <FaBell size={20} />
                  {notifications.length > 0 && (
                    <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                  )}
                </button>
                
                {notifications.length > 0 && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
                    <div className="p-4 border-b border-gray-200">
                      <div className="flex justify-between items-center">
                        <h3 className="font-medium text-gray-800">Notifications</h3>
                        <button 
                          onClick={clearNotifications}
                          className="text-xs text-primary-600 hover:text-primary-700"
                        >
                          Clear All
                        </button>
                      </div>
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      {notifications.slice(0, 5).map(notification => (
                        <div 
                          key={notification.id}
                          className={`p-3 border-b border-gray-100 last:border-0 ${
                            notification.type === 'warning' ? 'bg-yellow-50' :
                            notification.type === 'success' ? 'bg-green-50' :
                            'bg-blue-50'
                          }`}
                        >
                          <p className="text-sm text-gray-700">{notification.message}</p>
                          {notification.timestamp && (
                            <p className="text-xs text-gray-500 mt-1">{notification.timestamp}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* User Profile */}
              <div className="flex items-center space-x-3">
                <div className="hidden md:flex flex-col items-end">
                  <span className="text-sm font-medium text-gray-700">{currentUser.firstName} {currentUser.lastName}</span>
                  <span className="text-xs text-gray-500">ID: {currentUser.id}</span>
                </div>
                
                <div className="relative">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center text-white font-bold">
                    {currentUser.firstName.charAt(0)}{currentUser.lastName.charAt(0)}
                  </div>
                  <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></span>
                </div>
              </div>

              {/* Logout Button */}
              <button
                onClick={handleLogout}
                className="hidden md:flex items-center text-gray-700 hover:text-red-600 transition-colors duration-200 p-2 hover:bg-red-50 rounded-lg"
                title="Logout"
              >
                <FaSignOutAlt className="mr-1" />
                <span className="text-sm">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex">
        {/* Sidebar for Mobile */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div className="fixed inset-0 bg-black bg-opacity-25" onClick={() => setSidebarOpen(false)}></div>
            <div className="relative bg-white w-64 h-full shadow-xl">
              <div className="p-6">
                <div className="flex items-center mb-8">
                  <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center text-white font-bold text-xl mr-3">
                    {currentUser.firstName.charAt(0)}{currentUser.lastName.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800">{currentUser.firstName} {currentUser.lastName}</h3>
                    <p className="text-xs text-gray-500">{currentUser.id}</p>
                    <p className="text-xs text-gray-500">{currentUser.studentType} Student</p>
                  </div>
                </div>

                <nav className="space-y-2">
                  <button
                    onClick={() => setActiveTab('available')}
                    className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${
                      activeTab === 'available' ? 'bg-primary-50 text-primary-700' : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <FaBook className="mr-3" />
                    Available Books
                  </button>
                  <button
                    onClick={() => setActiveTab('mybooks')}
                    className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${
                      activeTab === 'mybooks' ? 'bg-primary-50 text-primary-700' : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <FaHistory className="mr-3" />
                    My Books
                  </button>
                  <button
                    onClick={() => setActiveTab('stats')}
                    className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${
                      activeTab === 'stats' ? 'bg-primary-50 text-primary-700' : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <FaChartBar className="mr-3" />
                    Statistics
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <FaSignOutAlt className="mr-3" />
                    Logout
                  </button>
                </nav>
              </div>
            </div>
          </div>
        )}

        {/* Desktop Sidebar */}
        <div className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 lg:pt-16">
          <div className="flex-1 flex flex-col bg-white border-r border-gray-200 pt-6">
            <div className="px-6 mb-8">
              <div className="w-full p-4 bg-gradient-to-r from-primary-50 to-blue-50 rounded-xl border border-primary-100">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center text-white font-bold text-lg mr-3">
                    {currentUser.firstName.charAt(0)}{currentUser.lastName.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800 text-sm">{currentUser.firstName} {currentUser.lastName}</h3>
                    <p className="text-xs text-gray-500">{currentUser.studentType} Student</p>
                  </div>
                </div>
              </div>
            </div>

            <nav className="flex-1 px-4 space-y-1">
              <button
                onClick={() => setActiveTab('available')}
                className={`w-full flex items-center px-4 py-3 rounded-lg transition-all duration-200 ${
                  activeTab === 'available' 
                    ? 'bg-primary-600 text-white shadow-md' 
                    : 'text-gray-700 hover:bg-gray-100 hover:text-primary-700'
                }`}
              >
                <FaBook className="mr-3" />
                Available Books
                {activeTab === 'available' && (
                  <span className="ml-auto w-2 h-2 bg-white rounded-full"></span>
                )}
              </button>
              
              <button
                onClick={() => setActiveTab('mybooks')}
                className={`w-full flex items-center px-4 py-3 rounded-lg transition-all duration-200 ${
                  activeTab === 'mybooks' 
                    ? 'bg-primary-600 text-white shadow-md' 
                    : 'text-gray-700 hover:bg-gray-100 hover:text-primary-700'
                }`}
              >
                <FaHistory className="mr-3" />
                My Books
                {stats.myBooks > 0 && (
                  <span className="ml-auto bg-primary-100 text-primary-800 text-xs font-medium px-2 py-1 rounded-full">
                    {stats.myBooks}
                  </span>
                )}
              </button>
              
              <button
                onClick={() => setActiveTab('stats')}
                className={`w-full flex items-center px-4 py-3 rounded-lg transition-all duration-200 ${
                  activeTab === 'stats' 
                    ? 'bg-primary-600 text-white shadow-md' 
                    : 'text-gray-700 hover:bg-gray-100 hover:text-primary-700'
                }`}
              >
                <FaChartBar className="mr-3" />
                Statistics
              </button>
              
              <div className="pt-8 mt-8 border-t border-gray-200">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                >
                  <FaSignOutAlt className="mr-3" />
                  Logout
                </button>
              </div>
            </nav>
          </div>
        </div>

        {/* Main Content Area */}
        <main className={`flex-1 ${sidebarOpen ? 'lg:ml-64' : ''} lg:ml-64`}>
          <div className="py-6">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              {/* Quick Stats Banner */}
              <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-6 text-white mb-8 shadow-lg">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="text-center md:text-left">
                    <div className="flex items-center justify-center md:justify-start">
                      <FaBook className="text-2xl mr-3 opacity-80" />
                      <div>
                        <p className="text-sm opacity-90">Total Books</p>
                        <p className="text-3xl font-bold">{stats.totalBooks}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-center md:text-left">
                    <div className="flex items-center justify-center md:justify-start">
                      <div className="w-8 h-8 bg-green-400 rounded-lg flex items-center justify-center mr-3">
                        <FaBook className="text-white text-sm" />
                      </div>
                      <div>
                        <p className="text-sm opacity-90">Available</p>
                        <p className="text-3xl font-bold">{stats.availableBooks}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-center md:text-left">
                    <div className="flex items-center justify-center md:justify-start">
                      <div className="w-8 h-8 bg-purple-400 rounded-lg flex items-center justify-center mr-3">
                        <FaHistory className="text-white text-sm" />
                      </div>
                      <div>
                        <p className="text-sm opacity-90">My Books</p>
                        <p className="text-3xl font-bold">{stats.myBooks}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-center md:text-left">
                    <div className="flex items-center justify-center md:justify-start">
                      <div className="w-8 h-8 bg-red-400 rounded-lg flex items-center justify-center mr-3">
                        <FaClock className="text-white text-sm" />
                      </div>
                      <div>
                        <p className="text-sm opacity-90">Overdue</p>
                        <p className="text-3xl font-bold">{stats.overdueBooks}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tab Content */}
              {activeTab === 'available' && (
                <div>
                  <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-800">Available Books</h2>
                      <p className="text-gray-600 mt-1">Browse and borrow from our collection</p>
                    </div>
                    
                    <div className="mt-4 md:mt-0 flex flex-col sm:flex-row gap-4">
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <FaSearch className="text-gray-400" />
                        </div>
                        <input
                          type="text"
                          placeholder="Search books by title, author, or ID..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none w-full md:w-72 transition-all duration-200"
                        />
                      </div>
                      
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <FaFilter className="text-gray-400" />
                        </div>
                        <select
                          value={selectedCategory}
                          onChange={(e) => setSelectedCategory(e.target.value)}
                          className="pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none w-full appearance-none bg-white"
                        >
                          {categories.map(category => (
                            <option key={category} value={category}>{category}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {filteredAvailableBooks.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredAvailableBooks.map(book => (
                        <BookCard
                          key={book.id}
                          book={book}
                          onAction={handleBorrowBook}
                          actionText="Borrow Now"
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-200">
                      <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <FaBook className="text-4xl text-gray-400" />
                      </div>
                      <h3 className="text-xl font-medium text-gray-700 mb-2">No books found</h3>
                      <p className="text-gray-500 max-w-md mx-auto mb-8">
                        {searchQuery || selectedCategory !== 'All' 
                          ? 'Try adjusting your search or filter criteria' 
                          : 'All books are currently borrowed. Check back later!'}
                      </p>
                      {(searchQuery || selectedCategory !== 'All') && (
                        <button
                          onClick={() => {
                            setSearchQuery('');
                            setSelectedCategory('All');
                          }}
                          className="btn-primary px-6"
                        >
                          Clear Filters
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'mybooks' && (
                <div>
                  <div className="flex justify-between items-center mb-8">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-800">My Borrowed Books</h2>
                      <p className="text-gray-600 mt-1">Manage your current borrowings</p>
                    </div>
                    
                    {stats.overdueBooks > 0 && (
                      <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-xl flex items-center">
                        <FaClock className="mr-2" />
                        <span>{stats.overdueBooks} book{stats.overdueBooks !== 1 ? 's' : ''} overdue</span>
                      </div>
                    )}
                  </div>

                  {myBooks.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {myBooks.map(book => {
                        const isOverdue = book.returnDate && new Date(book.returnDate) < new Date();
                        
                        return (
                          <div key={book.id} className="relative">
                            {isOverdue && (
                              <div className="absolute -top-2 -right-2 z-10">
                                <span className="bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                                  OVERDUE
                                </span>
                              </div>
                            )}
                            <BookCard
                              book={book}
                              isBorrowed={true}
                              onAction={handleReturnBook}
                              actionText="Return Book"
                            />
                            
                            {isOverdue && (
                              <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                                <p className="text-sm text-red-700 font-medium flex items-center">
                                  <FaCalendarAlt className="mr-2" />
                                  Due: {book.returnDate} (Overdue)
                                </p>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-200">
                      <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <FaBook className="text-4xl text-primary-400" />
                      </div>
                      <h3 className="text-xl font-medium text-gray-700 mb-2">No borrowed books</h3>
                      <p className="text-gray-500 max-w-md mx-auto mb-8">
                        You haven't borrowed any books yet. Browse our collection to find interesting books!
                      </p>
                      <button
                        onClick={() => setActiveTab('available')}
                        className="btn-primary px-6"
                      >
                        Browse Available Books
                      </button>
                    </div>
                  )}

                  {/* Borrowing History */}
                  {myBooks.length > 0 && (
                    <div className="mt-12">
                      <h3 className="text-xl font-bold text-gray-800 mb-6">Borrowing History</h3>
                      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="overflow-x-auto">
                          <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Book
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Borrow Date
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Due Date
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Status
                                </th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                              {myBooks.map(book => {
                                const isOverdue = book.returnDate && new Date(book.returnDate) < new Date();
                                
                                return (
                                  <tr key={book.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      <div className="flex items-center">
                                        <div className="flex-shrink-0 h-10 w-10 bg-primary-100 rounded-lg flex items-center justify-center">
                                          <FaBook className="text-primary-600" />
                                        </div>
                                        <div className="ml-4">
                                          <div className="text-sm font-medium text-gray-900">{book.title}</div>
                                          <div className="text-sm text-gray-500">{book.author}</div>
                                        </div>
                                      </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      <div className="text-sm text-gray-900">{book.borrowDate}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      <div className={`text-sm font-medium ${
                                        isOverdue ? 'text-red-600' : 'text-gray-900'
                                      }`}>
                                        {book.returnDate}
                                      </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                        isOverdue 
                                          ? 'bg-red-100 text-red-800' 
                                          : 'bg-green-100 text-green-800'
                                      }`}>
                                        {isOverdue ? 'Overdue' : 'Active'}
                                      </span>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'stats' && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-8">Library Statistics</h2>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Category Distribution */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                      <h3 className="text-lg font-semibold text-gray-800 mb-6">Books by Category</h3>
                      <div className="space-y-4">
                        {bookCategories.map(category => (
                          <div key={category.name} className="flex items-center justify-between">
                            <div className="flex items-center">
                              <div className={`w-3 h-3 rounded-full mr-3 ${category.color}`}></div>
                              <span className="text-gray-700">{category.name}</span>
                            </div>
                            <div className="flex items-center">
                              <span className="font-medium text-gray-800 mr-4">{category.count} books</span>
                              <div className="w-32 bg-gray-200 rounded-full h-2">
                                <div 
                                  className={`h-2 rounded-full ${category.color.replace('bg-', 'bg-').replace('500', '500')}`}
                                  style={{ width: `${(category.count / stats.totalBooks) * 100}%` }}
                                ></div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* User Stats */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                      <h3 className="text-lg font-semibold text-gray-800 mb-6">Your Library Activity</h3>
                      <div className="space-y-6">
                        <div className="flex items-center justify-between p-4 bg-blue-50 rounded-xl">
                          <div>
                            <p className="text-sm text-gray-600">Total Books Borrowed</p>
                            <p className="text-2xl font-bold text-gray-800">{myBooks.length}</p>
                          </div>
                          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                            <FaBook className="text-blue-600 text-xl" />
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between p-4 bg-green-50 rounded-xl">
                          <div>
                            <p className="text-sm text-gray-600">Current Borrowings</p>
                            <p className="text-2xl font-bold text-gray-800">{myBooks.length}</p>
                          </div>
                          <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                            <FaHistory className="text-green-600 text-xl" />
                          </div>
                        </div>
                        
                        {stats.overdueBooks > 0 && (
                          <div className="flex items-center justify-between p-4 bg-red-50 rounded-xl">
                            <div>
                              <p className="text-sm text-gray-600">Overdue Books</p>
                              <p className="text-2xl font-bold text-gray-800">{stats.overdueBooks}</p>
                            </div>
                            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                              <FaClock className="text-red-600 text-xl" />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 lg:col-span-2">
                      <h3 className="text-lg font-semibold text-gray-800 mb-6">Quick Actions</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <button
                          onClick={() => setActiveTab('available')}
                          className="p-6 bg-gradient-to-r from-primary-50 to-blue-50 rounded-xl border border-primary-100 hover:border-primary-300 transition-all duration-200 text-left group"
                        >
                          <FaBook className="text-3xl text-primary-600 mb-4 group-hover:scale-110 transition-transform duration-200" />
                          <h4 className="font-semibold text-gray-800 mb-2">Browse Books</h4>
                          <p className="text-sm text-gray-600">Find new books to read</p>
                        </button>
                        
                        <button
                          onClick={() => {
                            if (myBooks.length > 0) {
                              setActiveTab('mybooks');
                            } else {
                              alert('You have no books to return');
                            }
                          }}
                          className="p-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-100 hover:border-green-300 transition-all duration-200 text-left group"
                        >
                          <FaHistory className="text-3xl text-green-600 mb-4 group-hover:scale-110 transition-transform duration-200" />
                          <h4 className="font-semibold text-gray-800 mb-2">Return Books</h4>
                          <p className="text-sm text-gray-600">Manage your borrowings</p>
                        </button>
                        
                        <button
                          onClick={() => {
                            localStorage.clear();
                            window.location.reload();
                          }}
                          className="p-6 bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl border border-gray-200 hover:border-gray-300 transition-all duration-200 text-left group"
                        >
                          <FaSignOutAlt className="text-3xl text-gray-600 mb-4 group-hover:scale-110 transition-transform duration-200" />
                          <h4 className="font-semibold text-gray-800 mb-2">Reset Data</h4>
                          <p className="text-sm text-gray-600">Clear all demo data</p>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <footer className="bg-white border-t border-gray-200 py-6 mt-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col md:flex-row justify-between items-center">
                <div className="mb-4 md:mb-0">
                  <div className="flex items-center">
                    <FaBook className="text-primary-600 mr-2" />
                    <span className="font-bold text-gray-800">Library Management System</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">Student Dashboard</p>
                </div>
                
                <div className="text-sm text-gray-500">
                  <p>Logged in as: <span className="font-medium text-gray-700">{currentUser.firstName} {currentUser.lastName}</span></p>
                  <p className="mt-1">Student ID: <span className="font-medium text-gray-700">{currentUser.id}</span></p>
                </div>
                
                <div className="mt-4 md:mt-0">
                  <button
                    onClick={handleLogout}
                    className="flex items-center text-sm text-red-600 hover:text-red-700 hover:bg-red-50 px-4 py-2 rounded-lg transition-colors"
                  >
                    <FaSignOutAlt className="mr-2" />
                    Logout
                  </button>
                </div>
              </div>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;