import React, { useEffect, useState } from 'react';
import { authFetch } from '../utils/auth';

const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:5000/api';

export default function SchemeAccess({ patientId }) {
  const [eligibleSchemes, setEligibleSchemes] = useState([]);
  const [enrolling, setEnrolling] = useState(null);

  useEffect(() => {
    const load = async () => {
      const res = await authFetch(`${API_BASE}/schemes/match/${patientId}`);
      if (res.ok) {
        const data = await res.json();
        setEligibleSchemes(data.eligibleSchemes || []);
      }
    };
    if (patientId) load();
  }, [patientId]);

  const handleEnroll = async (schemeId) => {
    setEnrolling(schemeId);
    await authFetch(`${API_BASE}/schemes/${schemeId}/enroll/${patientId}`, { method: 'POST' });
    setEnrolling(null);
    alert('Enrollment successful!');
  };

  return (
    <div className="scheme-access">
      <h2>Eligible Government Schemes</h2>
      {eligibleSchemes.length === 0 && <p>No matching schemes found based on your current profile.</p>}
      <div className="scheme-grid">
        {eligibleSchemes.map((scheme) => (
          <div className="scheme-card" key={scheme._id}>
            <h3>{scheme.name}</h3>
            <p className="scheme-issuer">{scheme.issuingBody}</p>
            <p>{scheme.description}</p>
            <p className="scheme-coverage">Coverage: ₹{scheme.coverageAmount.toLocaleString()}</p>
            <button disabled={enrolling === scheme._id} onClick={() => handleEnroll(scheme._id)}>
              {enrolling === scheme._id ? 'Enrolling...' : 'Enroll Now'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}