// backend/routes/auth.js
const express = require('express');
const router = express.Router();
console.log('AUTH.JS FILE LOADED');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Account = require('../models/Account');
const Patient = require('../models/Patient');
const { requireAuth } = require('../middleware/auth');

const SALT_ROUNDS = 10;

function signToken(account) {
  return jwt.sign(
    { id: account._id, role: account.role, email: account.email },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

router.post('/register', async (req, res) => {
  try {
    const { fullName, email, password, role, dateOfBirth, gender, contactNumber, homeState, incomeCategory, doctorId } = req.body;

    if (!fullName || !email || !password || !role) {
      return res.status(400).json({ error: 'fullName, email, password, and role are required.' });
    }

    if (role === 'admin') {
      return res.status(403).json({ error: 'Admin accounts cannot be self-registered.' });
    }

        if (role === 'doctor') {
      const validIds = (process.env.VALID_DOCTOR_IDS || '')
        .split(',')
        .map((id) => id.trim())
        .filter((id) => id.length > 0);

      if (!doctorId || doctorId.trim().length === 0 || !validIds.includes(doctorId.trim())) {
        return res.status(403).json({ error: 'Invalid or missing Doctor ID. Contact your administrator for a valid ID.' });
      }
    }

    const existing = await Account.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const account = new Account({ fullName, email, passwordHash, role, doctorId: role === 'doctor' ? doctorId : undefined });

    if (role === 'patient') {
      const patient = await Patient.create({
        fullName,
        dateOfBirth: dateOfBirth || '2000-01-01',
        gender: gender || 'other',
        contactNumber: contactNumber || '',
        aadhaarLast4: '0000',
        homeState: homeState || '',
        incomeCategory: incomeCategory || 'unspecified',
      });
      account.patientProfile = patient._id;
    }

    await account.save();

    const token = signToken(account);
    res.status(201).json({
      token,
      account: { id: account._id, fullName: account.fullName, email: account.email, role: account.role },
      patientId: account.patientProfile || null,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const account = await Account.findOne({ email: email.toLowerCase() });
    if (!account) return res.status(401).json({ error: 'Invalid email or password.' });

    const isMatch = await bcrypt.compare(password, account.passwordHash);
    if (!isMatch) return res.status(401).json({ error: 'Invalid email or password.' });

    const token = signToken(account);
    res.json({
      token,
      account: { id: account._id, fullName: account.fullName, email: account.email, role: account.role },
      patientId: account.patientProfile || null,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  try {
    const account = await Account.findById(req.account.id).select('-passwordHash');
    if (!account) return res.status(404).json({ error: 'Account not found.' });
    res.json(account);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @route   POST /api/auth/create-admin
// @desc    Creates an admin account. Requires a secret setup key 
//          instead of being open to registration 
router.post('/create-admin', async (req, res) => {
  try {
    const { fullName, email, password, setupKey } = req.body;

    if (setupKey !== process.env.ADMIN_SETUP_KEY) {
      return res.status(403).json({ error: 'Invalid setup key.' });
    }

    if (!fullName || !email || !password) {
      return res.status(400).json({ error: 'fullName, email, and password are required.' });
    }

    const existing = await Account.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const account = await Account.create({ fullName, email, passwordHash, role: 'admin' });

    const token = signToken(account);
    res.status(201).json({
      token,
      account: { id: account._id, fullName: account.fullName, email: account.email, role: account.role },
      patientId: null,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
module.exports = router;
