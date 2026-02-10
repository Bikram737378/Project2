import express from 'express';
import Joi from 'joi';
import { BookService } from '../services/book.service.js';
import { authenticate, ROLES } from '../middleware/auth.middleware.js';

const router = express.Router();

const bookSchema = Joi.object({
  title: Joi.string().required(),
  author: Joi.string().allow('', null),
  isbn: Joi.string().allow('', null),
  genre: Joi.string().allow('', null),
  shelfLocation: Joi.string().allow('', null),
  totalCopies: Joi.number().integer().min(0).default(1),
  availableCopies: Joi.number().integer().min(0),
  lowStockThreshold: Joi.number().integer().min(0).default(1)
});

router.get('/', authenticate(), async (req, res, next) => {
  try {
    const books = await BookService.listBooks(req.query);
    res.json({ success: true, data: books });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/',
  authenticate([ROLES.SUPER_ADMIN, ROLES.LIBRARY_MANAGER, ROLES.ASSISTANT_ADMIN]),
  async (req, res, next) => {
    try {
      const { error, value } = bookSchema.validate(req.body);
      if (error) return next(error);
      const book = await BookService.createBook(value);
      res.status(201).json({ success: true, data: book });
    } catch (err) {
      next(err);
    }
  }
);

router.put(
  '/:id',
  authenticate([ROLES.SUPER_ADMIN, ROLES.LIBRARY_MANAGER, ROLES.ASSISTANT_ADMIN]),
  async (req, res, next) => {
    try {
      const book = await BookService.updateBook(req.params.id, req.body);
      res.json({ success: true, data: book });
    } catch (err) {
      next(err);
    }
  }
);

router.delete(
  '/:id',
  authenticate([ROLES.SUPER_ADMIN, ROLES.LIBRARY_MANAGER]),
  async (req, res, next) => {
    try {
      await BookService.deleteBook(req.params.id);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  }
);

router.get('/metadata/:isbn', authenticate(), async (req, res, next) => {
  try {
    const metadata = await BookService.fetchMetadataFromOpenLibrary(req.params.isbn);
    res.json({ success: true, data: metadata });
  } catch (err) {
    next(err);
  }
});

export default router;

