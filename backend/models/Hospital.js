// backend/models/Hospital.js
// Minimal hospital/provider record so records and patients can reference
// which institution issued/linked them — this is what enables the
// "coordination between hospitals and healthcare programs" bullet point.

const mongoose = require('mongoose');

const HospitalSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    registrationId: { type: String, required: true, unique: true },
    address: { type: String, required: true },
    isGovernmentEmpaneled: { type: Boolean, default: false }, // eligible to bill schemes directly
    // walletAddress currently unused — blockchain signing uses a single shared backend wallet, not per-hospital wallets
    walletAddress: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Hospital', HospitalSchema);
