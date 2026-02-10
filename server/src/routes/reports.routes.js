import express from 'express';
import { ReportService } from '../services/report.service.js';
import { authenticate, ROLES } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get(
  '/dashboard-summary',
  authenticate([ROLES.SUPER_ADMIN, ROLES.LIBRARY_MANAGER, ROLES.ASSISTANT_ADMIN]),
  async (req, res, next) => {
    try {
      const summary = await ReportService.getDashboardSummary();
      res.json({ success: true, data: summary });
    } catch (err) {
      next(err);
    }
  }
);

router.get(
  '/daily-transactions',
  authenticate([ROLES.SUPER_ADMIN, ROLES.LIBRARY_MANAGER, ROLES.ASSISTANT_ADMIN]),
  async (req, res, next) => {
    try {
      const date = req.query.date || new Date().toISOString().substring(0, 10);
      const data = await ReportService.getDailyTransactions({ date });
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }
);

export default router;

