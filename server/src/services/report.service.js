import { Loan } from '../models/loan.model.js';
import { Book } from '../models/book.model.js';
import { Student } from '../models/student.model.js';

export const ReportService = {
  async getDashboardSummary() {
    const [totalBooks, totalStudents, totalLoans, overdueLoans] = await Promise.all([
      Book.countDocuments(),
      Student.countDocuments({ isActive: true }),
      Loan.countDocuments(),
      Loan.countDocuments({ status: 'OVERDUE' })
    ]);

    const mostBorrowedBooks = await Loan.aggregate([
      { $group: { _id: '$book', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    return {
      totalBooks,
      totalStudents,
      totalLoans,
      overdueLoans,
      mostBorrowedBooks
    };
  },

  async getDailyTransactions({ date }) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);

    const loans = await Loan.find({
      createdAt: { $gte: start, $lt: end }
    })
      .populate('student')
      .populate('book');

    return loans;
  }
};

