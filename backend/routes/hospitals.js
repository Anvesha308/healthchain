// backend/routes/hospitals.js
const express = require('express');
const router = express.Router();
const Hospital = require('../models/Hospital');
const { requireAuth } = require('../middleware/auth');

router.get('/', requireAuth, async (req, res) => {
  try {
    const hospitals = await Hospital.find().select('name registrationId isGovernmentEmpaneled');
    res.json(hospitals);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    if (req.account.role !== 'admin') {
      return res.status(403).json({ error: 'Only admins can register hospitals.' });
    }
    const hospital = await Hospital.create(req.body);
    res.status(201).json(hospital);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;