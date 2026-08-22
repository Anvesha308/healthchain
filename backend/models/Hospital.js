// backend/models/Hospital.js
// Minimal hospital/provider record so records and patients can reference
// which institution issued/linked them.

const mongoose = require('mongoose');

const HospitalSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    registrationId: { type: String, required: true, unique: true },
    address: { type: String, required: true },
    isGovernmentEmpaneled: { type: Boolean, default: false },
    walletAddress: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Hospital', HospitalSchema);