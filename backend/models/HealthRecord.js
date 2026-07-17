// backend/models/HealthRecord.js
const mongoose = require('mongoose');

const HealthRecordSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
    createdByAccount: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
    recordType: {
      type: String,
      enum: ['diagnosis', 'prescription', 'lab_report', 'discharge_summary', 'vaccination'],
      required: true,
    },
    title: { type: String, required: true },
    encryptedContent: { type: String, required: true },
    iv: { type: String, required: true },
    authTag: { type: String, required: true },
    recordHash: { type: String, required: true },
    blockchainTxHash: { type: String, required: true },
    blockNumber: { type: Number },
    issuedBy: { type: String, required: true },
    isVerified: { type: Boolean, default: false },
    reviewStatus: { type: String, enum: ['pending', 'reviewed'], default: 'pending' },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Account' },
    reviewedAt: { type: Date },
  },
  { timestamps: true }
);

HealthRecordSchema.index({ patient: 1, createdAt: -1 });
HealthRecordSchema.index({ reviewStatus: 1, createdAt: -1 });

module.exports = mongoose.model('HealthRecord', HealthRecordSchema);