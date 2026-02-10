import mongoose from 'mongoose';

export const ADMIN_ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  LIBRARY_MANAGER: 'LIBRARY_MANAGER',
  ASSISTANT_ADMIN: 'ASSISTANT_ADMIN'
};

const AdminSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true },
    role: {
      type: String,
      enum: Object.values(ADMIN_ROLES),
      default: ADMIN_ROLES.ASSISTANT_ADMIN
    },
    isActive: { type: Boolean, default: true },
    twoFactorEnabled: { type: Boolean, default: false },
    // In a real system you would store 2FA secrets/backup codes in a secure vault or encrypted field
    twoFactorSecret: { type: String },
    lastLoginAt: { type: Date },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' }
  },
  { timestamps: true }
);

export const Admin = mongoose.model('Admin', AdminSchema);

