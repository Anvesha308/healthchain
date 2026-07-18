
const express = require('express');
const router = express.Router();
const Patient = require('../models/Patient');

const { requireAuth } = require('../middleware/auth');

router.get('/', requireAuth, async (req, res) => {
  try {
    if (!['doctor', 'admin'].includes(req.account.role)) {
      return res.status(403).json({ error: 'Only doctors/admins can list all patients.' });
    }

    const fields =
      req.account.role === 'admin'
        ? 'fullName dateOfBirth gender contactNumber homeState incomeCategory createdAt'
        : 'fullName homeState incomeCategory';

    const patients = await Patient.find().select(fields).sort({ fullName: 1 });
    res.json(patients);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @route   POST /api/patients
// @desc    Register a new patient
router.post('/', async (req, res) => {
  try {
    const patient = await Patient.create(req.body);
    res.status(201).json(patient);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// @route   GET /api/patients/:id
// @desc    Get a single patient profile, with linked hospitals + schemes populated
router.get('/:id', async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id)
      .populate('linkedHospitals', 'name registrationId')
      .populate('enrolledSchemes', 'name coverageAmount');

    if (!patient) return res.status(404).json({ error: 'Patient not found' });
    res.json(patient);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @route   GET /api/patients/wallet/:walletAddress
// @desc    Look up a patient by their Ethereum wallet address
//          (used when a MetaMask login happens on the frontend)
router.get('/wallet/:walletAddress', async (req, res) => {
  try {
    const patient = await Patient.findOne({
      walletAddress: req.params.walletAddress.toLowerCase(),
    });
    if (!patient) return res.status(404).json({ error: 'No patient linked to this wallet' });
    res.json(patient);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @route   PUT /api/patients/:id
// @desc    Update patient profile (e.g. add a linked hospital)
router.put('/:id', async (req, res) => {
  try {
    const patient = await Patient.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!patient) return res.status(404).json({ error: 'Patient not found' });
    res.json(patient);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
