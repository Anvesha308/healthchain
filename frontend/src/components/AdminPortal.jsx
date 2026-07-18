// frontend/src/components/AdminPortal.jsx
import React, { useEffect, useState } from 'react';
import { authFetch } from '../utils/auth';

const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:5000/api';

export default function AdminPortal() {
  const [view, setView] = useState('pending');
  const [records, setRecords] = useState([]);
  const [patients, setPatients] = useState([]);
  const [decrypted, setDecrypted] = useState({});
  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    if (view === 'pending') {
      loadPending();
    } else {
      loadPatients();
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

  return (
    <div className="portal">
      <div className="admin-tabs">
        <button className={view === 'pending' ? 'active' : ''} onClick={() => setView('pending')}>
          Pending Review
        </button>
        <button className={view === 'patients' ? 'active' : ''} onClick={() => setView('patients')}>
          All Patients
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
    </div>
  );
}