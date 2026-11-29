// frontend/src/pages/Dashboard.jsx
import React, { useCallback, useEffect, useState } from 'react';
import {
  createBlocker,
  fetchBlockers,
  fetchStandups,
  submitStandup,
  updateBlocker
} from '../services/api';
import KanbanBoard from '../components/KanbanBoard';
import StandupModal from '../components/StandupModal';

export default function Dashboard({ user, onLogout }) {
  const [keyword, setKeyword] = useState('');
  const [standups, setStandups] = useState([]);
  const [blockers, setBlockers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState('');

  const loadData = useCallback(async (q = '') => {
    try {
      setError('');
      const today = new Date().toISOString().slice(0, 10);
      const [sRows, bRows] = await Promise.all([
        fetchStandups({ date: today, q }),
        fetchBlockers({ q })
      ]);
      setStandups(sRows);
      setBlockers(bRows);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData(keyword);
    }, 150);
    return () => clearTimeout(timer);
  }, [keyword, loadData]);

  async function handleStatusChange(blockerId, nextStatus) {
    await updateBlocker(blockerId, { status: nextStatus });
    await loadData(keyword);
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px' }}>
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px'
        }}
      >
        <div>
          <h1 style={{ margin: 0 }}>PulseBoard</h1>
          <small>
            {user.name} · Role: <strong>{user.role}</strong> · Squad: {user.squad}
          </small>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={() => setModalOpen(true)}>+ Post Standup</button>
          <button onClick={onLogout}>Sign Out</button>
        </div>
      </header>

      <div style={{ marginBottom: '20px' }}>
        <input
          type="search"
          placeholder="Filter standups and blockers by keyword, squad, or engineer..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
        />
      </div>

      {error && <p style={{ color: '#dc2626' }}>{error}</p>}

      <h2>Blocker Escalation Kanban</h2>
      <KanbanBoard
        blockers={blockers}
        userRole={user.role}
        onStatusChange={handleStatusChange}
      />

      <h2 style={{ marginTop: '28px' }}>Today&apos;s Standups ({standups.length})</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '12px' }}>
        {standups.map((s) => (
          <div
            key={s.id}
            style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '12px', background: '#fff' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <strong>{s.author_name}</strong>
              <span>{s.mood.toUpperCase()}</span>
            </div>
            <p style={{ fontSize: '13px', margin: '8px 0 4px' }}>
              <strong>Yesterday:</strong> {s.yesterday_work}
            </p>
            <p style={{ fontSize: '13px', margin: 0 }}>
              <strong>Today:</strong> {s.today_plan}
            </p>
          </div>
        ))}
      </div>

      <StandupModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmitStandup={async (payload) => {
          await submitStandup(payload);
          await loadData(keyword);
        }}
        onSubmitBlocker={async (payload) => {
          await createBlocker(payload);
          await loadData(keyword);
        }}
      />
    </div>
  );
}
