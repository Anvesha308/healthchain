// backend/routes/records.js
const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const HealthRecord = require('../models/HealthRecord');
const Patient = require('../models/Patient');
const { anchorRecordHash, verifyRecordHash } = require('../../blockchain/services/web3Service');
const { encryptPayload, decryptPayload } = require('../utils/encryption');
const { requireAuth } = require('../middleware/auth');

function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.account.role)) {
      return res.status(403).json({ error: `Only ${roles.join(' or ')} accounts can do this.` });
    }
    next();
  };
}

router.post('/', requireAuth, requireRole('doctor', 'admin'), async (req, res) => {
  try {
    const { patientId, hospitalId, recordType, title, fileBuffer, issuedBy } = req.body;
    const { encryptedContent, iv, authTag } = encryptPayload(fileBuffer);
    const recordHash = crypto.createHash('sha256').update(encryptedContent).digest('hex');
    const { txHash, blockNumber } = await anchorRecordHash(patientId, recordHash);

    const record = await HealthRecord.create({
      patient: patientId,
      hospital: hospitalId,
      createdByAccount: req.account.id,
      recordType,
      title,
      encryptedContent,
      iv,
      authTag,
      recordHash,
      blockchainTxHash: txHash,
      blockNumber,
      issuedBy,
      isVerified: true,
    });

    const { encryptedContent: _c, iv: _iv, authTag: _at, ...safeRecord } = record.toObject();
    res.status(201).json(safeRecord);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/patient/:patientId', requireAuth, async (req, res) => {
  try {
    if (req.account.role === 'patient') {
      const patient = await Patient.findById(req.params.patientId);
      const requesterOwnsThis = patient && String(patient._id) === req.params.patientId;
      if (!requesterOwnsThis) {
        return res.status(403).json({ error: 'You can only view your own records.' });
      }
    }

    const records = await HealthRecord.find({ patient: req.params.patientId })
      .select('-encryptedContent -iv -authTag')
      .populate('hospital', 'name')
      .sort({ createdAt: -1 });

    res.json(records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id/content', requireAuth, async (req, res) => {
  try {
    const record = await HealthRecord.findById(req.params.id);
    if (!record) return res.status(404).json({ error: 'Record not found.' });

    const isOwner = req.account.role === 'patient';
    const isSubmittingDoctor = String(record.createdByAccount) === req.account.id;
    const isAdmin = req.account.role === 'admin';

    if (!isOwner && !isSubmittingDoctor && !isAdmin) {
      return res.status(403).json({ error: 'Not authorized to view this record.' });
    }

    const content = decryptPayload({
      encryptedContent: record.encryptedContent,
      iv: record.iv,
      authTag: record.authTag,
    });

    res.json({ content, recordHash: record.recordHash, blockchainTxHash: record.blockchainTxHash });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/pending', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const records = await HealthRecord.find({ reviewStatus: 'pending' })
      .select('-encryptedContent -iv -authTag')
      .populate('patient', 'fullName')
      .populate('hospital', 'name')
      .sort({ createdAt: -1 });

    res.json(records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id/review', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const record = await HealthRecord.findByIdAndUpdate(
      req.params.id,
      { reviewStatus: 'reviewed', reviewedBy: req.account.id, reviewedAt: new Date() },
      { new: true }
    ).select('-encryptedContent -iv -authTag');

    if (!record) return res.status(404).json({ error: 'Record not found.' });
    res.json(record);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/:id/verify', requireAuth, async (req, res) => {
  try {
    const record = await HealthRecord.findById(req.params.id);
    if (!record) return res.status(404).json({ error: 'Record not found.' });

    const onChainHash = await verifyRecordHash(record.patient.toString());
    const tampered = onChainHash !== record.recordHash;

    res.json({
      recordId: record._id,
      storedHash: record.recordHash,
      onChainHash,
      tampered,
      status: tampered ? 'TAMPERED — hash mismatch' : 'VERIFIED — record integrity intact',
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;