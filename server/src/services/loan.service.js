import createError from 'http-errors';
import { Loan } from '../models/loan.model.js';
import { Book } from '../models/book.model.js';
import { Student } from '../models/student.model.js';

const DEFAULT_LOAN_DAYS = 30;
const DAILY_FINE = 1; // currency units per day overdue – adjust per institution

export const LoanService = {
  async borrowBook({ studentId, bookId, dueDate }) {
    const student = await Student.findById(studentId);
    if (!student || !student.isActive) throw createError(404, 'Student not found or inactive');

    const book = await Book.findById(bookId);
    if (!book || book.isArchived) throw createError(404, 'Book not found');
    if (book.availableCopies <= 0) throw createError(400, 'No available copies for this book');

    const borrowedAt = new Date();
    const finalDueDate =
      dueDate instanceof Date
        ? dueDate
        : new Date(borrowedAt.getTime() + DEFAULT_LOAN_DAYS * 24 * 60 * 60 * 1000);

    const loan = await Loan.create({
      student: student._id,
      book: book._id,
      borrowedAt,
      dueAt: finalDueDate,
      status: 'BORROWED'
    });

    book.availableCopies -= 1;
    await book.save();

    return loan;
  },

  async returnBook({ loanId }) {
    const loan = await Loan.findById(loanId).populate('book');
    if (!loan) throw createError(404, 'Loan not found');
    if (loan.status === 'RETURNED') throw createError(400, 'Book already returned');

    const now = new Date();
    loan.returnedAt = now;

    if (now > loan.dueAt) {
      const daysOverdue = Math.ceil((now - loan.dueAt) / (1000 * 60 * 60 * 24));
      loan.fineAccrued = daysOverdue * DAILY_FINE;
      loan.status = 'OVERDUE';
    } else {
      loan.status = 'RETURNED';
    }

    await loan.save();

    const book = await Book.findById(loan.book._id);
    book.availableCopies += 1;
    await book.save();

    return loan;
  },

  async listLoans(filter = {}) {
    const query = {};
    if (filter.studentId) query.student = filter.studentId;
    if (filter.status) query.status = filter.status;

    return Loan.find(query).populate('student').populate('book').sort({ createdAt: -1 });
  }
};

