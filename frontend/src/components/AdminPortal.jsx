// frontend/src/components/AdminPortal.jsx
import React, { useEffect, useState } from 'react';
import { authFetch } from '../utils/auth';

const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:5000/api';

export default function AdminPortal() {
  const [view, setView] = useState('pending');
  const [records, setRecords] = useState([]);
  const [patients, setPatients] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [decrypted, setDecrypted] = useState({});
  const [loading, setLoading] = useState(true);

  const [hospitalForm, setHospitalForm] = useState({
    name: '',
    registrationId: '',
    address: '',
    isGovernmentEmpaneled: false,
  });
  const [hospitalStatus, setHospitalStatus] = useState(null);

  const loadPending = async () => {
    setLoading(true);
    const res = await authFetch(`${API_BASE}/records/pending`);
    if (res.ok) setRecords(await res.json());
    setLoading(false);
  };

  const loadPatients = async () => {
    setLoading(true);
    const res = await authFetch(`${API_BASE}/patients`);
    if (res.ok) setPatients(await res.json());
    setLoading(false);
  };

  const loadHospitals = async () => {
    setLoading(true);
    const res = await authFetch(`${API_BASE}/hospitals`);
    if (res.ok) setHospitals(await res.json());
    setLoading(false);
  };

  useEffect(() => {
    if (view === 'pending') {
      loadPending();
    } else if (view === 'patients') {
      loadPatients();
    } else if (view === 'hospitals') {
      loadHospitals();
    }
  }, [view]);

  const handleDecrypt = async (recordId) => {
    const res = await authFetch(`${API_BASE}/records/${recordId}/content`);
    const data = await res.json();
    if (res.ok) {
      const text = decodeURIComponent(escape(atob(data.content)));
      setDecrypted((prev) => ({ ...prev, [recordId]: text }));
    } else {
      setDecrypted((prev) => ({ ...prev, [recordId]: `Error: ${data.error}` }));
    }
  };

  const handleMarkReviewed = async (recordId) => {
    await authFetch(`${API_BASE}/records/${recordId}/review`, { method: 'PUT' });
    loadPending();
  };

  const updateHospitalForm = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setHospitalForm((f) => ({ ...f, [field]: value }));
  };

  const submitHospital = async (e) => {
    e.preventDefault();
    setHospitalStatus(null);
    try {
      const res = await authFetch(`${API_BASE}/hospitals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(hospitalForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to register hospital.');
      setHospitalStatus({ type: 'success', message: `Hospital "${data.name}" registered.` });
      setHospitalForm({ name: '', registrationId: '', address: '', isGovernmentEmpaneled: false });
      loadHospitals();
    } catch (err) {
      setHospitalStatus({ type: 'error', message: err.message });
    }
  };

  return (
    <div className="portal">
      <div className="admin-tabs">
        <button className={view === 'pending' ? 'active' : ''} onClick={() => setView('pending')}>
          Pending Review
        </button>
        <button className={view === 'patients' ? 'active' : ''} onClick={() => setView('patients')}>
          All Patients
        </button>
        <button className={view === 'hospitals' ? 'active' : ''} onClick={() => setView('hospitals')}>
          Hospitals
        </button>
      </div>

      {loading && <p>Loading...</p>}

      {view === 'pending' && !loading && (
        <div>
          <h2>Pending Record Review</h2>
          <p className="portal-subtitle">
            Records submitted by hospitals, encrypted in transit and anchored on Ethereum. Decrypt to inspect, then mark reviewed.
          </p>

          {records.length === 0 && <p className="portal-hint">Nothing pending review right now.</p>}

          <div className="review-list">
            {records.map((r) => (
              <div key={r._id} className="review-card">
                <div className="review-card-header">
                  <strong>{r.title}</strong>
                  <span className="review-type">{r.recordType.replace('_', ' ')}</span>
                </div>
                <p className="review-meta">
                  Patient: {r.patient && r.patient.fullName ? r.patient.fullName : 'Unknown'} - Hospital: {r.hospital && r.hospital.name ? r.hospital.name : 'Unknown'}
                </p>
                <p className="review-meta">
                  Hash: <code>{r.recordHash.slice(0, 16)}...</code>
                </p>
                <a
                  href={`https://sepolia.etherscan.io/tx/${r.blockchainTxHash}`}
                  target="_blank"
                  rel="noreferrer"
                  className="review-tx-link"
                >
                  View anchoring transaction
                </a>

                {decrypted[r._id] ? (
                  <div className="review-decrypted">{decrypted[r._id]}</div>
                ) : (
                  <button onClick={() => handleDecrypt(r._id)}>Decrypt & View</button>
                )}

                <button className="review-mark-btn" onClick={() => handleMarkReviewed(r._id)}>
                  Mark Reviewed
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {view === 'patients' && !loading && (
        <div>
          <h2>Registered Patients</h2>
          <p className="portal-subtitle">Every patient currently registered on HealthChain.</p>

          {patients.length === 0 && <p className="portal-hint">No patients registered yet.</p>}

          <table className="records-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Date of Birth</th>
                <th>Gender</th>
                <th>Contact</th>
                <th>State</th>
                <th>Income Category</th>
                <th>Registered</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((p) => (
                <tr key={p._id}>
                  <td>{p.fullName}</td>
                  <td>{p.dateOfBirth ? new Date(p.dateOfBirth).toLocaleDateString() : '-'}</td>
                  <td>{p.gender}</td>
                  <td>{p.contactNumber || '-'}</td>
                  <td>{p.homeState || '-'}</td>
                  <td>{p.incomeCategory}</td>
                  <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {view === 'hospitals' && !loading && (
        <div>
          <h2>Hospitals</h2>
          <p className="portal-subtitle">Register a hospital so its doctors can submit patient records.</p>

          <form className="record-form" onSubmit={submitHospital}>
            <label>Hospital name</label>
            <input value={hospitalForm.name} onChange={updateHospitalForm('name')} required />

            <label>Registration ID</label>
            <input value={hospitalForm.registrationId} onChange={updateHospitalForm('registrationId')} required />

            <label>Address</label>
            <input value={hospitalForm.address} onChange={updateHospitalForm('address')} required />

            <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="checkbox"
                checked={hospitalForm.isGovernmentEmpaneled}
                onChange={updateHospitalForm('isGovernmentEmpaneled')}
                style={{ width: 'auto' }}
              />
              Government-empaneled
            </label>

            <button type="submit">Register Hospital</button>
          </form>

          {hospitalStatus && (
            <div className={`portal-status portal-status--${hospitalStatus.type}`}>{hospitalStatus.message}</div>
          )}

          <h3 style={{ marginTop: '32px' }}>Existing Hospitals</h3>
          {hospitals.length === 0 && <p className="portal-hint">No hospitals registered yet.</p>}
          <table className="records-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Registration ID</th>
                <th>Government Empaneled</th>
              </tr>
            </thead>
            <tbody>
              {hospitals.map((h) => (
                <tr key={h._id}>
                  <td>{h.name}</td>
                  <td>{h.registrationId}</td>
                  <td>{h.isGovernmentEmpaneled ? 'Yes' : 'No'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}