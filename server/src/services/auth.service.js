import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import createError from 'http-errors';
import { Admin, ADMIN_ROLES } from '../models/admin.model.js';
import { Student } from '../models/student.model.js';
import { env } from '../config/env.js';
import { AuditLog } from '../models/auditLog.model.js';

const SALT_ROUNDS = 10;

const signToken = (payload) =>
  jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn
  });

export const AuthService = {
  /**
   * Admin registration by an existing admin.
   */
  async createAdmin({ email, password, name, role = ADMIN_ROLES.ASSISTANT_ADMIN, createdByAdminId }) {
    const existing = await Admin.findOne({ email });
    if (existing) {
      throw createError(409, 'Admin with this email already exists');
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const admin = await Admin.create({
      email,
      passwordHash,
      name,
      role,
      createdBy: createdByAdminId || null
    });

    await AuditLog.create({
      actorAdmin: createdByAdminId,
      action: 'ADMIN_CREATED',
      entityType: 'ADMIN',
      entityId: admin._id.toString(),
      metadata: { email, role }
    });

    return admin;
  },

  /**
   * Admin login using email + password.
   */
  async loginAdmin({ email, password, ip }) {
    const admin = await Admin.findOne({ email });
    if (!admin || !admin.isActive) {
      throw createError(401, 'Invalid credentials');
    }

    const isMatch = await bcrypt.compare(password, admin.passwordHash);
    if (!isMatch) {
      throw createError(401, 'Invalid credentials');
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const token = signToken({
      sub: admin._id.toString(),
      type: 'ADMIN',
      role: admin.role
    });

    await AuditLog.create({
      actorAdmin: admin._id,
      action: 'ADMIN_LOGIN',
      entityType: 'ADMIN',
      entityId: admin._id.toString(),
      metadata: { ip }
    });

    return {
      token,
      admin: {
        id: admin._id.toString(),
        email: admin.email,
        name: admin.name,
        role: admin.role
      }
    };
  },

  /**
   * Student registration.
   */
  async registerStudent({ email, password, firstName, lastName, studentId, studentType, phone, nationalId }) {
    const existing = await Student.findOne({ email });
    if (existing) {
      throw createError(409, 'Student with this email already exists');
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const student = await Student.create({
      email,
      passwordHash,
      firstName,
      lastName,
      studentId,
      studentType,
      phone,
      nationalId
    });

    await AuditLog.create({
      actorStudent: student._id,
      action: 'STUDENT_REGISTERED',
      entityType: 'STUDENT',
      entityId: student._id.toString(),
      metadata: { email, studentId, studentType }
    });

    return student;
  },

  /**
   * Student login by email + password.
   */
  async loginStudent({ email, password, ip }) {
    const student = await Student.findOne({ email });
    if (!student || !student.isActive) {
      throw createError(401, 'Invalid credentials');
    }

    const isMatch = await bcrypt.compare(password, student.passwordHash);
    if (!isMatch) {
      throw createError(401, 'Invalid credentials');
    }

    student.lastLoginAt = new Date();
    await student.save();

    const token = signToken({
      sub: student._id.toString(),
      type: 'STUDENT',
      role: 'STUDENT'
    });

    await AuditLog.create({
      actorStudent: student._id,
      action: 'STUDENT_LOGIN',
      entityType: 'STUDENT',
      entityId: student._id.toString(),
      metadata: { ip }
    });

    return {
      token,
      student: {
        id: student._id.toString(),
        email: student.email,
        firstName: student.firstName,
        lastName: student.lastName,
        studentId: student.studentId,
        studentType: student.studentType
      }
    };
  }
};

