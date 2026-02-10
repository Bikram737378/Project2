import mongoose from 'mongoose';

const AuditLogSchema = new mongoose.Schema(
  {
    actorAdmin: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
    actorStudent: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
    action: { type: String, required: true },
    entityType: { type: String }, // e.g. 'ADMIN', 'STUDENT', 'BOOK', 'LOAN'
    entityId: { type: String },
    metadata: { type: Object }
  },
  { timestamps: true }
);

export const AuditLog = mongoose.model('AuditLog', AuditLogSchema);

