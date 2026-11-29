const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function getHeaders() {
  const token = localStorage.getItem('pulse_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

export async function login(email, password) {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Login failed');
  localStorage.setItem('pulse_token', data.token);
  localStorage.setItem('pulse_user', JSON.stringify(data.user));
  return data.user;
}

export async function fetchStandups({ date, q } = {}) {
  const params = new URLSearchParams();
  if (date) params.set('date', date);
  if (q) params.set('q', q);
  const res = await fetch(`${BASE_URL}/standups?${params.toString()}`, {
    headers: getHeaders()
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to fetch standups');
  return data.standups;
}

export async function submitStandup(payload) {
  const res = await fetch(`${BASE_URL}/standups`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to submit standup');
  return data;
}

export async function fetchBlockers({ status, severity, q } = {}) {
  const params = new URLSearchParams();
  if (status) params.set('status', status);
  if (severity) params.set('severity', severity);
  if (q) params.set('q', q);
  const res = await fetch(`${BASE_URL}/blockers?${params.toString()}`, {
    headers: getHeaders()
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to fetch blockers');
  return data.blockers;
}

export async function createBlocker(payload) {
  const res = await fetch(`${BASE_URL}/blockers`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to create blocker');
  return data;
}

export async function updateBlocker(id, payload) {
  const res = await fetch(`${BASE_URL}/blockers/${id}`, {
    method: 'PATCH',
    headers: getHeaders(),
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to update blocker');
  return data;
}
