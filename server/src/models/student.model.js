import mongoose from 'mongoose';

const StudentSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    studentId: { type: String, required: true, unique: true },
    studentType: {
      type: String,
      enum: ['TECHNICAL', 'GENERAL', 'OTHER'],
      default: 'TECHNICAL'
    },
    phone: { type: String },
    nationalId: { type: String },
    qrCode: { type: String }, // stores QR code data or URL
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date }
  },
  { timestamps: true }
);

export const Student = mongoose.model('Student', StudentSchema);

