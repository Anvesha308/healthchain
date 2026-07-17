// frontend/src/components/LandingPage.jsx
// The front door of the app: a welcoming hero explaining what HealthChain
// does, an animated visual of records being anchored on-chain (the actual
// mechanism this project is built on), and a role picker so patients,
// doctors, and administrators each land in the right place.

import React from 'react';

const ROLES = [
  {
    id: 'patient',
    title: 'Patient',
    description: 'View your health records and discover welfare schemes you qualify for.',
    icon: (
      <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="24" cy="16" r="8" stroke="currentColor" strokeWidth="2.5" />
        <path
          d="M8 40c0-8.837 7.163-14 16-14s16 5.163 16 14"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    ),
    accent: 'patient',
  },
  {
    id: 'doctor',
    title: 'Doctor / Hospital',
    description: 'Issue and anchor patient records, and coordinate care across schemes.',
    icon: (
      <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M17 6v12a7 7 0 0014 0V6"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path d="M24 25v6a10 10 0 01-20 0v-3" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="38" cy="30" r="4" stroke="currentColor" strokeWidth="2.5" />
      </svg>
    ),
    accent: 'doctor',
  },
  {
    id: 'admin',
    title: 'Government Administrator',
    description: 'Manage welfare schemes and oversee cross-hospital scheme enrollment.',
    icon: (
      <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M24 5l17 6v10c0 11-7.5 17.5-17 22C14.5 38.5 7 32 7 21V11l17-6z"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="M17 24l5 5 10-11" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    accent: 'admin',
  },
];

export default function LandingPage({ onSelectRole }) {
  return (
    <div className="landing">
      <section className="landing-hero">
        <div className="landing-hero-copy">
          <span className="landing-eyebrow">Health records, made tamper-evident</span>
          <h1>
            One record.
            <br />
            Every hospital.
            <br />
            <em>Provably unaltered.</em>
          </h1>
          <p>
            HealthChain links patient health data across hospitals and government
            welfare schemes — while anchoring every record to Ethereum, so no one
            can quietly edit history.
          </p>
        </div>

        <div className="chain-visual" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <React.Fragment key={i}>
              <div className="chain-node" style={{ animationDelay: `${i * 0.5}s` }}>
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M5 13l4 4L19 7" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              {i < 4 && <div className="chain-link" style={{ animationDelay: `${i * 0.5 + 0.25}s` }} />}
            </React.Fragment>
          ))}
        </div>
      </section>

      <section className="role-select">
        <h2>Continue as</h2>
        <div className="role-grid">
          {ROLES.map((role) => (
            <button
              key={role.id}
              className={`role-card role-card--${role.accent}`}
              onClick={() => onSelectRole(role.id)}
            >
              <span className="role-icon">{role.icon}</span>
              <span className="role-title">{role.title}</span>
              <span className="role-desc">{role.description}</span>
              <span className="role-cta">Continue →</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}