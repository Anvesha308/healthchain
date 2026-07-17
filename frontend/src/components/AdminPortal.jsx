// frontend/src/components/AdminPortal.jsx
import React, { useEffect, useState } from 'react';
import { authFetch } from '../utils/auth';

const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:5000/api';

export default function AdminPortal() {
  const [records, setRecords] = useState([]);
  const [decrypted, setDecrypted] = useState({});
  const [loading, setLoading] = useState(true);

  const loadPending = async () => {
    setLoading(true);
    const res = await authFetch(`${API_BASE}/records/pending`);
    if (res.ok) setRecords(await res.json());
    setLoading(false);
  };

  useEffect(() => { loadPending(); }, []);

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
      <h2>Pending Record Review</h2>
      <p className="portal-subtitle">
        Records submitted by hospitals, encrypted in transit and anchored on Ethereum. Decrypt to inspect, then mark reviewed.
      </p>

      {loading && <p>Loading...</p>}
      {!loading && records.length === 0 && <p className="portal-hint">Nothing pending review right now.</p>}

      <div className="review-list">
        {records.map((r) => (
          <div key={r._id} className="review-card">
            <div className="review-card-header">
              <strong>{r.title}</strong>
              <span className="review-type">{r.recordType.replace('_', ' ')}</span>
            </div>
            <p className="review-meta">Patient: {r.patient?.fullName || 'Unknown'} &middot; Hospital: {r.hospital?.name || 'Unknown'}</p>
            <p className="review-meta">Hash: <code>{r.recordHash.slice(0, 16)}...</code></p>
            <a href={`https://sepolia.etherscan.io/tx/${r.blockchainTxHash}`} target="_blank" rel="noreferrer" className="review-tx-link">
              View anchoring transaction →
            </a>

            {decrypted[r._id] ? (
              <div className="review-decrypted">{decrypted[r._id]}</div>
            ) : (
              <button onClick={() => handleDecrypt(r._id)}>Decrypt & View</button>
            )}

            <button className="review-mark-btn" onClick={() => handleMarkReviewed(r._id)}>Mark Reviewed</button>
          </div>
        ))}
      </div>
    </div>
  );
}