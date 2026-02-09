import React from 'react';
import { FaTrash, FaPlus, FaSync } from 'react-icons/fa';

/**
 * Book Table Component for displaying books in a table (Admin view)
 * @param {Object} props - Component props
 * @param {Array} props.books - Array of book objects
 * @param {Function} props.onDelete - Delete book handler
 * @param {Function} props.onRenew - Renew book handler
 * @param {Function} props.onAdd - Add book handler
 */
const BookTable = ({ books, onDelete, onRenew, onAdd }) => {
  const [showAddForm, setShowAddForm] = React.useState(false);
  const [newBook, setNewBook] = React.useState({
    title: '',
    author: '',
    category: 'Class 11 Technical'
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewBook(prev => ({ ...prev, [name]: value }));
  };

  const handleAddBook = () => {
    if (newBook.title && newBook.author && newBook.category) {
      onAdd(newBook);
      setNewBook({ title: '', author: '', category: 'Class 11 Technical' });
      setShowAddForm(false);
    }
  };

  return (
    <div className="card">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800">Book Management</h2>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="btn-primary flex items-center"
        >
          <FaPlus className="mr-2" /> Add New Book
        </button>
      </div>

      {showAddForm && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-medium text-gray-700 mb-3">Add New Book</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input
                type="text"
                name="title"
                value={newBook.title}
                onChange={handleInputChange}
                className="input-field"
                placeholder="Book title"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Author</label>
              <input
                type="text"
                name="author"
                value={newBook.author}
                onChange={handleInputChange}
                className="input-field"
                placeholder="Author name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select
                name="category"
                value={newBook.category}
                onChange={handleInputChange}
                className="input-field"
              >
                <option value="Class 11 Technical">Class 11 Technical</option>
                <option value="Class 11 General">Class 11 General</option>
                <option value="Class 12 Technical">Class 12 Technical</option>
                <option value="Class 12 General">Class 12 General</option>
                <option value="Other Books">Other Books</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end mt-3">
            <button
              onClick={() => setShowAddForm(false)}
              className="btn-secondary mr-2"
            >
              Cancel
            </button>
            <button
              onClick={handleAddBook}
              className="btn-primary"
            >
              Add Book
            </button>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Book ID
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Title
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Author
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Category
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {books.map((book) => (
              <tr key={book.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {book.id}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                  {book.title}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                  {book.author}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${
                    book.category === 'Class 11 Technical' ? 'bg-blue-100 text-blue-800' :
                    book.category === 'Class 12 Technical' ? 'bg-purple-100 text-purple-800' :
                    book.category === 'Class 11 General' ? 'bg-green-100 text-green-800' :
                    book.category === 'Class 12 General' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {book.category}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`text-sm font-medium ${
                    book.available ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {book.available ? 'Available' : `Borrowed by ${book.borrowedBy}`}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                  {!book.available && onRenew && (
                    <button
                      onClick={() => {
                        const newDate = prompt('Enter new return date (YYYY-MM-DD):', book.returnDate);
                        if (newDate) onRenew(book.id, newDate);
                      }}
                      className="text-blue-600 hover:text-blue-900"
                      title="Renew Book"
                    >
                      <FaSync />
                    </button>
                  )}
                  {onDelete && (
                    <button
                      onClick={() => onDelete(book.id)}
                      className="text-red-600 hover:text-red-900"
                      title="Delete Book"
                      disabled={!book.available}
                    >
                      <FaTrash />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BookTable;