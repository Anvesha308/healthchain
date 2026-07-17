// frontend/src/utils/auth.js
const TOKEN_KEY = 'healthchain_token';
const ACCOUNT_KEY = 'healthchain_account';

export function saveSession({ token, account, patientId }) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(ACCOUNT_KEY, JSON.stringify({ ...account, patientId }));
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getAccount() {
  const raw = localStorage.getItem(ACCOUNT_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ACCOUNT_KEY);
}

export async function authFetch(url, options = {}) {
  const token = getToken();
  return fetch(url, {
    ...options,
    headers: {
      ...(options.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
}