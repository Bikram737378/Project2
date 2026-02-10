import jwt from 'jsonwebtoken';
import createError from 'http-errors';
import { env } from '../config/env.js';
import { Admin, ADMIN_ROLES } from '../models/admin.model.js';
import { Student } from '../models/student.model.js';

export const ROLES = {
  ...ADMIN_ROLES,
  STUDENT: 'STUDENT'
};

export const authenticate = (allowedRoles = []) => {
  return async (req, res, next) => {
    try {
      const authHeader = req.headers.authorization || '';
      const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

      if (!token) {
        return next(createError(401, 'Authentication token missing'));
      }

      const payload = jwt.verify(token, env.jwtSecret);

      if (!payload || !payload.sub || !payload.role) {
        return next(createError(401, 'Invalid authentication token'));
      }

      let principal = null;
      if (payload.type === 'ADMIN') {
        principal = await Admin.findById(payload.sub);
      } else if (payload.type === 'STUDENT') {
        principal = await Student.findById(payload.sub);
      }

      if (!principal || principal.isActive === false) {
        return next(createError(401, 'Account is inactive or not found'));
      }

      req.user = {
        id: principal._id.toString(),
        role: payload.role,
        type: payload.type
      };

      if (allowedRoles.length && !allowedRoles.includes(payload.role)) {
        return next(createError(403, 'You do not have permission to perform this action'));
      }

      return next();
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return next(createError(401, 'Session expired, please log in again'));
      }
      return next(createError(401, 'Invalid or missing authentication token'));
    }
  };
};

