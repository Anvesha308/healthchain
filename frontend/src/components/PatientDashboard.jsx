// frontend/src/components/PatientDashboard.jsx
import React, { useEffect, useState } from 'react';

const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:5000/api';

export default function PatientDashboard({ walletAddress }) {
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPatient = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE}/patients/wallet/${walletAddress}`);
        if (!res.ok) throw new Error('No patient profile found for this wallet.');
        const data = await res.json();
        setPatient(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (walletAddress) fetchPatient();
  }, [walletAddress]);

  if (loading) return <p>Loading your profile...</p>;
  if (error) return <p className="error-text">{error}</p>;

  return (
    <div className="dashboard">
      <h2>Welcome, {patient.fullName}</h2>
      <div className="dashboard-cards">
        <div className="card">
          <h3>Linked Hospitals</h3>
          <p>{patient.linkedHospitals?.length || 0}</p>
        </div>
        <div className="card">
          <h3>Enrolled Schemes</h3>
          <p>{patient.enrolledSchemes?.length || 0}</p>
        </div>
        <div className="card">
          <h3>Income Category</h3>
          <p>{patient.incomeCategory}</p>
        </div>
      </div>

      <section className="scheme-summary">
        <h3>Your Enrolled Schemes</h3>
        {patient.enrolledSchemes?.length ? (
          <ul>
            {patient.enrolledSchemes.map((s) => (
              <li key={s._id}>
                {s.name} — Coverage: ₹{s.coverageAmount.toLocaleString()}
              </li>
            ))}
          </ul>
        ) : (
          <p>You are not enrolled in any schemes yet. Check the Welfare Schemes tab for eligible options.</p>
        )}
      </section>
    </div>
  );
}