// backend/models/Account.js
// Login identity (email + hashed password). Kept separate from Patient's
// wallet-based blockchain identity — an Account is "who can log in", a
// Patient's walletAddress is "whose records get anchored on Ethereum".
// For patient accounts, `patientProfile` links to the matching Patient doc.

const mongoose = require('mongoose');

const AccountSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['patient', 'doctor', 'admin'], required: true },
    doctorId: { type: String }, // only set for role === 'doctor'
    patientProfile: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Account', AccountSchema);