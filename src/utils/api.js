// API simulation functions for book management
export const bookAPI = {
  // Get all books
  getAllBooks: () => {
    const books = JSON.parse(localStorage.getItem('library_books') || '[]');
    return books;
  },

  // Get available books
  getAvailableBooks: () => {
    const books = JSON.parse(localStorage.getItem('library_books') || '[]');
    return books.filter(book => book.available);
  },

  // Get books by category
  getBooksByCategory: (category) => {
    const books = JSON.parse(localStorage.getItem('library_books') || '[]');
    return books.filter(book => book.category === category);
  },

  // Get user's borrowed books
  getUserBooks: (userId) => {
    const books = JSON.parse(localStorage.getItem('library_books') || '[]');
    return books.filter(book => book.borrowedBy === userId);
  },

  // Borrow a book
  borrowBook: (bookId, userId) => {
    const books = JSON.parse(localStorage.getItem('library_books') || '[]');
    const users = JSON.parse(localStorage.getItem('library_users') || '[]');
    
    const bookIndex = books.findIndex(b => b.id === bookId);
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (bookIndex === -1 || userIndex === -1) {
      return { success: false, message: 'Book or user not found' };
    }
    
    if (!books[bookIndex].available) {
      return { success: false, message: 'Book is not available' };
    }
    
    // Update book
    const borrowDate = new Date().toISOString().split('T')[0];
    const returnDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    
    books[bookIndex].available = false;
    books[bookIndex].borrowedBy = userId;
    books[bookIndex].borrowDate = borrowDate;
    books[bookIndex].returnDate = returnDate;
    
    // Update user
    users[userIndex].borrowedBooks.push(bookId);
    
    // Save changes
    localStorage.setItem('library_books', JSON.stringify(books));
    localStorage.setItem('library_users', JSON.stringify(users));
    
    // Update current user in localStorage if it's the same user
    const currentUser = JSON.parse(localStorage.getItem('current_user') || 'null');
    if (currentUser && currentUser.id === userId) {
      currentUser.borrowedBooks = users[userIndex].borrowedBooks;
      localStorage.setItem('current_user', JSON.stringify(currentUser));
    }
    
    return { success: true, book: books[bookIndex] };
  },

  // Return a book
  returnBook: (bookId, userId) => {
    const books = JSON.parse(localStorage.getItem('library_books') || '[]');
    const users = JSON.parse(localStorage.getItem('library_users') || '[]');
    
    const bookIndex = books.findIndex(b => b.id === bookId);
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (bookIndex === -1 || userIndex === -1) {
      return { success: false, message: 'Book or user not found' };
    }
    
    if (books[bookIndex].borrowedBy !== userId) {
      return { success: false, message: 'Book not borrowed by this user' };
    }
    
    // Update book
    books[bookIndex].available = true;
    books[bookIndex].borrowedBy = null;
    books[bookIndex].borrowDate = null;
    books[bookIndex].returnDate = null;
    
    // Update user
    users[userIndex].borrowedBooks = users[userIndex].borrowedBooks.filter(id => id !== bookId);
    
    // Save changes
    localStorage.setItem('library_books', JSON.stringify(books));
    localStorage.setItem('library_users', JSON.stringify(users));
    
    // Update current user in localStorage if it's the same user
    const currentUser = JSON.parse(localStorage.getItem('current_user') || 'null');
    if (currentUser && currentUser.id === userId) {
      currentUser.borrowedBooks = users[userIndex].borrowedBooks;
      localStorage.setItem('current_user', JSON.stringify(currentUser));
    }
    
    return { success: true };
  },

  // Renew a book (admin only)
  renewBook: (bookId, newReturnDate) => {
    const books = JSON.parse(localStorage.getItem('library_books') || '[]');
    const bookIndex = books.findIndex(b => b.id === bookId);
    
    if (bookIndex === -1) {
      return { success: false, message: 'Book not found' };
    }
    
    books[bookIndex].returnDate = newReturnDate;
    localStorage.setItem('library_books', JSON.stringify(books));
    
    return { success: true, book: books[bookIndex] };
  },

  // Add a new book (admin only)
  addBook: (bookData) => {
    const books = JSON.parse(localStorage.getItem('library_books') || '[]');
    
    // Generate book ID
    const bookId = 'BK' + (books.length + 1).toString().padStart(3, '0');
    
    const newBook = {
      id: bookId,
      ...bookData,
      available: true,
      borrowedBy: null,
      borrowDate: null,
      returnDate: null
    };
    
    books.push(newBook);
    localStorage.setItem('library_books', JSON.stringify(books));
    
    return { success: true, book: newBook };
  },

  // Delete a book (admin only)
  deleteBook: (bookId) => {
    let books = JSON.parse(localStorage.getItem('library_books') || '[]');
    const bookIndex = books.findIndex(b => b.id === bookId);
    
    if (bookIndex === -1) {
      return { success: false, message: 'Book not found' };
    }
    
    // Check if book is borrowed
    if (!books[bookIndex].available) {
      return { success: false, message: 'Cannot delete a borrowed book' };
    }
    
    books = books.filter(b => b.id !== bookId);
    localStorage.setItem('library_books', JSON.stringify(books));
    
    return { success: true };
  },

  // Get all users (admin only)
  getAllUsers: () => {
    const users = JSON.parse(localStorage.getItem('library_users') || '[]');
    return users;
  },

  // Search users (admin only)
  searchUsers: (query) => {
    const users = JSON.parse(localStorage.getItem('library_users') || '[]');
    const lowerQuery = query.toLowerCase();
    
    return users.filter(user => 
      user.id.toLowerCase().includes(lowerQuery) ||
      user.firstName.toLowerCase().includes(lowerQuery) ||
      user.lastName.toLowerCase().includes(lowerQuery) ||
      user.email.toLowerCase().includes(lowerQuery)
    );
  }
};