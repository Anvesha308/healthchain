// frontend/src/components/DoctorPortal.jsx
import React, { useEffect, useState } from 'react';
import { authFetch } from '../utils/auth';

const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:5000/api';

export default function DoctorPortal({ account }) {
  const [patients, setPatients] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [form, setForm] = useState({
    patientId: '', hospitalId: '', recordType: 'diagnosis',
    title: '', content: '', issuedBy: account?.fullName || '',
  });
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const load = async () => {
      const [pRes, hRes] = await Promise.all([
        authFetch(`${API_BASE}/patients`),
        authFetch(`${API_BASE}/hospitals`),
      ]);
      if (pRes.ok) setPatients(await pRes.json());
      if (hRes.ok) setHospitals(await hRes.json());
    };
    load();
  }, []);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);

    try {
      const fileBuffer = btoa(unescape(encodeURIComponent(form.content)));
      const res = await authFetch(`${API_BASE}/records`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, fileBuffer }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit record.');

      setStatus({ type: 'success', message: `Record anchored on-chain: ${data.blockchainTxHash}` });
      setForm((f) => ({ ...f, title: '', content: '' }));
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="portal">
      <h2>Submit a Health Record</h2>
      <p className="portal-subtitle">
        This gets encrypted, hashed, and anchored on Ethereum before it's stored — the Administrator will review it from their portal.
      </p>

      <form className="record-form" onSubmit={submit}>
        <label>Patient</label>
        <select value={form.patientId} onChange={update('patientId')} required>
          <option value="">Select a patient</option>
          {patients.map((p) => <option key={p._id} value={p._id}>{p.fullName}</option>)}
        </select>

        <label>Hospital</label>
        <select value={form.hospitalId} onChange={update('hospitalId')} required>
          <option value="">Select a hospital</option>
          {hospitals.map((h) => <option key={h._id} value={h._id}>{h.name}</option>)}
        </select>

        <label>Record type</label>
        <select value={form.recordType} onChange={update('recordType')}>
          <option value="diagnosis">Diagnosis</option>
          <option value="prescription">Prescription</option>
          <option value="lab_report">Lab Report</option>
          <option value="discharge_summary">Discharge Summary</option>
          <option value="vaccination">Vaccination</option>
        </select>

        <label>Title</label>
        <input value={form.title} onChange={update('title')} placeholder="e.g. Blood test results" required />

        <label>Record content</label>
        <textarea value={form.content} onChange={update('content')} rows={6} placeholder="Enter the record details..." required />

        <label>Issued by</label>
        <input value={form.issuedBy} onChange={update('issuedBy')} required />

        <button type="submit" disabled={submitting}>
          {submitting ? 'Encrypting & anchoring...' : 'Submit Record'}
        </button>
      </form>

      {status && <div className={`portal-status portal-status--${status.type}`}>{status.message}</div>}
      {hospitals.length === 0 && <p className="portal-hint">No hospitals exist yet — an admin needs to register one first.</p>}
      {patients.length === 0 && <p className="portal-hint">No patients exist yet.</p>}
    </div>
  );
}