import createError from 'http-errors';
import axios from 'axios';
import QRCode from 'qrcode';
import { Book } from '../models/book.model.js';
import { env } from '../config/env.js';

export const BookService = {
  async listBooks(filter = {}) {
    const query = {};
    if (filter.search) {
      const regex = new RegExp(filter.search, 'i');
      query.$or = [{ title: regex }, { author: regex }, { isbn: regex }];
    }
    if (filter.genre) query.genre = filter.genre;
    if (filter.isArchived !== undefined) query.isArchived = filter.isArchived;
    return Book.find(query).sort({ createdAt: -1 });
  },

  async createBook(payload) {
    const count = await Book.countDocuments();
    const barcode = payload.barcode || `BK${(count + 1).toString().padStart(6, '0')}`;

    const existing = await Book.findOne({ barcode });
    if (existing) {
      throw createError(409, 'Book with this barcode already exists');
    }

    const qrCode = await QRCode.toDataURL(barcode);

    const book = await Book.create({
      ...payload,
      barcode,
      qrCode,
      availableCopies: payload.availableCopies ?? payload.totalCopies ?? 1
    });

    return book;
  },

  async updateBook(id, updates) {
    const book = await Book.findById(id);
    if (!book) throw createError(404, 'Book not found');

    Object.assign(book, updates);
    await book.save();
    return book;
  },

  async deleteBook(id) {
    const book = await Book.findById(id);
    if (!book) throw createError(404, 'Book not found');
    if (book.availableCopies < book.totalCopies) {
      throw createError(400, 'Cannot delete a book that currently has active loans');
    }
    await book.remove();
  },

  async fetchMetadataFromOpenLibrary(isbn) {
    if (!isbn) throw createError(400, 'ISBN is required');
    const url = `${env.openLibraryBaseUrl}/isbn/${isbn}.json`;
    const { data } = await axios.get(url);

    return {
      title: data.title,
      authors: data.authors,
      publishers: data.publishers,
      publish_date: data.publish_date,
      pages: data.number_of_pages
    };
  }
};

