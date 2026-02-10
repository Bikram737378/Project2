import express from 'express';
import Joi from 'joi';
import { LoanService } from '../services/loan.service.js';
import { authenticate, ROLES } from '../middleware/auth.middleware.js';

const router = express.Router();

const borrowSchema = Joi.object({
  studentId: Joi.string().required(),
  bookId: Joi.string().required(),
  dueDate: Joi.date().optional()
});

router.get(
  '/',
  authenticate([ROLES.SUPER_ADMIN, ROLES.LIBRARY_MANAGER, ROLES.ASSISTANT_ADMIN]),
  async (req, res, next) => {
    try {
      const loans = await LoanService.listLoans(req.query);
      res.json({ success: true, data: loans });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/borrow',
  authenticate([ROLES.SUPER_ADMIN, ROLES.LIBRARY_MANAGER, ROLES.ASSISTANT_ADMIN, ROLES.STUDENT]),
  async (req, res, next) => {
    try {
      const { error, value } = borrowSchema.validate(req.body);
      if (error) return next(error);
      const loan = await LoanService.borrowBook(value);
      res.status(201).json({ success: true, data: loan });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/return/:loanId',
  authenticate([ROLES.SUPER_ADMIN, ROLES.LIBRARY_MANAGER, ROLES.ASSISTANT_ADMIN, ROLES.STUDENT]),
  async (req, res, next) => {
    try {
      const loan = await LoanService.returnBook({ loanId: req.params.loanId });
      res.json({ success: true, data: loan });
    } catch (err) {
      next(err);
    }
  }
);

export default router;

