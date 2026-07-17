// backend/models/Patient.js
// Core patient profile. Sensitive medical data itself is NOT stored here in
// plaintext — only metadata + a reference (hash) to the blockchain-anchored
// record. This keeps MongoDB fast for queries while Ethereum guarantees
// the record hasn't been tampered with.

const mongoose = require('mongoose');

const PatientSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    dateOfBirth: { type: Date, required: true },
    gender: { type: String, enum: ['male', 'female', 'other'], required: true },
    contactNumber: { type: String, required: true },
    aadhaarLast4: { type: String, required: true, maxlength: 4 }, // never store full ID number
    walletAddress: { type: String, unique: true, sparse: true, lowercase: true },
    homeState: { type: String, required: true },
    incomeCategory: {
      type: String,
      enum: ['BPL', 'APL', 'EWS', 'unspecified'],
      default: 'unspecified',
    }, // used for government scheme eligibility matching
    linkedHospitals: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' }],
    enrolledSchemes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Scheme' }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Patient', PatientSchema);
