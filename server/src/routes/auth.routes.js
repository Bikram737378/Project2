import express from 'express';
import Joi from 'joi';
import { AuthService } from '../services/auth.service.js';

const router = express.Router();

const adminLoginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required()
});

const studentLoginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required()
});

const studentRegisterSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  firstName: Joi.string().required(),
  lastName: Joi.string().required(),
  studentId: Joi.string().required(),
  studentType: Joi.string().valid('TECHNICAL', 'GENERAL', 'OTHER').required(),
  phone: Joi.string().allow('', null),
  nationalId: Joi.string().allow('', null)
});

router.post('/admin/login', async (req, res, next) => {
  try {
    const { error, value } = adminLoginSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ 
        success: false, 
        error: { message: error.details[0].message } 
      });
    }
    const result = await AuthService.loginAdmin({ ...value, ip: req.ip });
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

router.post('/students/login', async (req, res, next) => {
  try {
    const { error, value } = studentLoginSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ 
        success: false, 
        error: { message: error.details[0].message } 
      });
    }
    const result = await AuthService.loginStudent({ ...value, ip: req.ip });
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

router.post('/students/register', async (req, res, next) => {
  try {
    const { error, value } = studentRegisterSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ 
        success: false, 
        error: { message: error.details[0].message } 
      });
    }
    const student = await AuthService.registerStudent(value);
    res.status(201).json({
      success: true,
      student: {
        id: student._id.toString(),
        email: student.email,
        firstName: student.firstName,
        lastName: student.lastName,
        studentId: student.studentId,
        studentType: student.studentType
      }
    });
  } catch (err) {
    next(err);
  }
});

export default router;

