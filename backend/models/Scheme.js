// backend/models/Scheme.js
// Represents a government health-insurance / welfare scheme (e.g. Ayushman
// Bharat, state health cards). Eligibility rules are stored as simple
// structured criteria so the backend can auto-match patients to schemes.

const mongoose = require('mongoose');

const SchemeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    issuingBody: { type: String, required: true }, // e.g. "Ministry of Health & Family Welfare"
    description: { type: String, required: true },
    coverageAmount: { type: Number, required: true }, // in local currency
    eligibility: {
      incomeCategories: [{ type: String, enum: ['BPL', 'APL', 'EWS', 'unspecified'] }],
      maxAge: { type: Number },
      minAge: { type: Number },
      applicableStates: [{ type: String }], // empty array = nationwide
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Scheme', SchemeSchema);
