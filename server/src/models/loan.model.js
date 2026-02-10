import mongoose from 'mongoose';

const LoanSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
    borrowedAt: { type: Date, default: Date.now },
    dueAt: { type: Date, required: true },
    returnedAt: { type: Date },
    fineAccrued: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['BORROWED', 'RETURNED', 'OVERDUE'],
      default: 'BORROWED'
    }
  },
  { timestamps: true }
);

export const Loan = mongoose.model('Loan', LoanSchema);

