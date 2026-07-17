// backend/routes/schemes.js
// Lists government schemes and matches a patient to schemes they qualify
// for, based on income category, age, and state — this is what streamlines
// "access to government health-insurance and welfare schemes".

const express = require('express');
const router = express.Router();
const Scheme = require('../models/Scheme');
const Patient = require('../models/Patient');

// @route   GET /api/schemes
// @desc    List all active schemes
router.get('/', async (req, res) => {
  try {
    const schemes = await Scheme.find({ isActive: true });
    res.json(schemes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @route   GET /api/schemes/match/:patientId
// @desc    Return schemes a given patient is eligible for
router.get('/match/:patientId', async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.patientId);
    if (!patient) return res.status(404).json({ error: 'Patient not found' });

    const age = Math.floor(
      (Date.now() - new Date(patient.dateOfBirth).getTime()) / (365.25 * 24 * 60 * 60 * 1000)
    );

    const allSchemes = await Scheme.find({ isActive: true });

    const matches = allSchemes.filter((scheme) => {
      const incomeOk =
        scheme.eligibility.incomeCategories.length === 0 ||
        scheme.eligibility.incomeCategories.includes(patient.incomeCategory);

      const minAgeOk = !scheme.eligibility.minAge || age >= scheme.eligibility.minAge;
      const maxAgeOk = !scheme.eligibility.maxAge || age <= scheme.eligibility.maxAge;

      const stateOk =
        scheme.eligibility.applicableStates.length === 0 ||
        scheme.eligibility.applicableStates.includes(patient.homeState);

      return incomeOk && minAgeOk && maxAgeOk && stateOk;
    });

    res.json({ patientAge: age, eligibleSchemes: matches });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @route   POST /api/schemes/:id/enroll/:patientId
// @desc    Enroll a patient into a scheme they're eligible for
router.post('/:id/enroll/:patientId', async (req, res) => {
  try {
    const patient = await Patient.findByIdAndUpdate(
      req.params.patientId,
      { $addToSet: { enrolledSchemes: req.params.id } },
      { new: true }
    ).populate('enrolledSchemes', 'name coverageAmount');

    if (!patient) return res.status(404).json({ error: 'Patient not found' });
    res.json(patient);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
