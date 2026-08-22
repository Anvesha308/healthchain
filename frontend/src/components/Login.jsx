// frontend/src/components/Login.jsx
import React, { useState } from 'react';
import { saveSession } from '../utils/auth';

const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:5000/api';

export default function Login({ role, onSuccess }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    fullName: '', email: '', password: '', dateOfBirth: '',
    gender: 'other', contactNumber: '', homeState: '', incomeCategory: 'unspecified',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = mode === 'login' ? 'login' : 'register';
      const body = mode === 'login' ? { email: form.email, password: form.password } : { ...form, role };

      const res = await fetch(`${API_BASE}/auth/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

     const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong.');

      if (data.account.role !== role) {
        throw new Error(`This account is registered as a ${data.account.role}, not a ${role}. Please choose the correct role.`);
      }

      saveSession(data);
      onSuccess(data);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="auth-form" onSubmit={submit}>
      {role !== 'admin' ? (
        <div className="auth-toggle">
          <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Sign In</button>
          <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>Create Account</button>
        </div>
      ) : (
        <p className="auth-admin-note">Administrator accounts are issued directly — sign in below.</p>
      )}

      {mode === 'register' && (
        <input placeholder="Full name" value={form.fullName} onChange={update('fullName')} required />
      )}

      {mode === 'register' && role === 'doctor' && (
        <input placeholder="Doctor ID (provided by admin)" value={form.doctorId || ''} onChange={update('doctorId')} required />
      )}

      <input type="email" placeholder="Email" value={form.email} onChange={update('email')} required />
      <input type="password" placeholder="Password" value={form.password} onChange={update('password')} minLength={6} required />

      {mode === 'register' && role === 'patient' && (
        <>
          <label className="auth-field-label">Date of birth</label>
          <input type="date" value={form.dateOfBirth} onChange={update('dateOfBirth')} />

          <label className="auth-field-label">Gender</label>
          <select value={form.gender} onChange={update('gender')}>
            <option value="female">Female</option>
            <option value="male">Male</option>
            <option value="other">Other</option>
          </select>

          <input placeholder="Contact number" value={form.contactNumber} onChange={update('contactNumber')} />
          <input placeholder="Home state" value={form.homeState} onChange={update('homeState')} />

          <label className="auth-field-label">Income category</label>
          <select value={form.incomeCategory} onChange={update('incomeCategory')}>
            <option value="unspecified">Unspecified</option>
            <option value="BPL">BPL</option>
            <option value="APL">APL</option>
            <option value="EWS">EWS</option>
          </select>
        </>
      )}

      {error && <div className="auth-error">{error}</div>}

      <button type="submit" className="auth-submit" disabled={loading}>
        {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
      </button>
    </form>
  );
}