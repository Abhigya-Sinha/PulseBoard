// frontend/src/App.jsx
import React, { useState } from 'react';
import { login } from './services/api';
import Dashboard from './pages/Dashboard';

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('pulse_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [email, setEmail] = useState('aarav@pulseboard.dev');
  const [password, setPassword] = useState('PulsePass123!');
  const [err, setErr] = useState('');

  async function handleLogin(e) {
    e.preventDefault();
    try {
      setErr('');
      const loggedInUser = await login(email, password);
      setUser(loggedInUser);
    } catch (error) {
      setErr(error.message);
    }
  }

  function handleLogout() {
    localStorage.removeItem('pulse_token');
    localStorage.removeItem('pulse_user');
    setUser(null);
  }

  if (!user) {
    return (
      <form
        onSubmit={handleLogin}
        style={{
          maxWidth: '360px',
          margin: '80px auto',
          padding: '24px',
          border: '1px solid #cbd5e1',
          borderRadius: '10px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}
      >
        <h2 style={{ margin: 0 }}>PulseBoard Sign In</h2>
        {err && <span style={{ color: '#dc2626', fontSize: '13px' }}>{err}</span>}
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit">Sign In</button>
      </form>
    );
  }

  return <Dashboard user={user} onLogout={handleLogout} />;
}
