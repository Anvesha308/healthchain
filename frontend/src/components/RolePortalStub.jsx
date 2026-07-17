// frontend/src/components/RolePortalStub.jsx
// Doctor and Administrator flows aren't built out yet — this is an honest
// "coming soon" screen rather than fake data, so the demo never pretends
// to have functionality it doesn't.

import React from 'react';

const COPY = {
  doctor: {
    title: 'Doctor / Hospital Portal',
    body: "This is where hospital staff will upload patient records, which get hashed and anchored on-chain automatically. Not built yet — today, records are created directly via the backend API for demo purposes.",
  },
  admin: {
    title: 'Government Administrator Portal',
    body: 'This is where an administrator will manage welfare scheme definitions and review enrollment across hospitals. Not built yet — today, schemes are seeded directly into the database for demo purposes.',
  },
};

export default function RolePortalStub({ role, walletAddress, onBack }) {
  const copy = COPY[role] || COPY.doctor;

  return (
    <div className="portal-stub">
      <h2>{copy.title}</h2>
      <p className="portal-stub-wallet">Connected as {walletAddress}</p>
      <p className="portal-stub-body">{copy.body}</p>
      <button className="portal-stub-back" onClick={onBack}>
        ← Back to role selection
      </button>
    </div>
  );
}