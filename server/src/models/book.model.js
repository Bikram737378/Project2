import mongoose from 'mongoose';

const BookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    author: { type: String },
    isbn: { type: String, index: true },
    genre: { type: String },
    shelfLocation: { type: String },
    totalCopies: { type: Number, default: 1, min: 0 },
    availableCopies: { type: Number, default: 1, min: 0 },
    barcode: { type: String, unique: true, index: true },
    qrCode: { type: String },
    metadata: {
      coverUrl: String,
      publisher: String,
      publishDate: String,
      language: String,
      pages: Number
    },
    lowStockThreshold: { type: Number, default: 1 },
    isArchived: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const Book = mongoose.model('Book', BookSchema);

