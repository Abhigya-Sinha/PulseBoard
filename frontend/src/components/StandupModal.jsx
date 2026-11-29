import React, { useState } from 'react';

export default function StandupModal({ isOpen, onClose, onSubmitStandup, onSubmitBlocker }) {
  const [yesterdayWork, setYesterdayWork] = useState('');
  const [todayPlan, setTodayPlan] = useState('');
  const [mood, setMood] = useState('green');
  const [hasBlocker, setHasBlocker] = useState(false);
  const [blockerTitle, setBlockerTitle] = useState('');
  const [blockerSeverity, setBlockerSeverity] = useState('high');
  const [blockerDesc, setBlockerDesc] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmitStandup({
        yesterday_work: yesterdayWork,
        today_plan: todayPlan,
        mood: hasBlocker ? 'red' : mood
      });

      if (hasBlocker && blockerTitle.trim() && blockerDesc.trim()) {
        await onSubmitBlocker({
          title: blockerTitle,
          description: blockerDesc,
          severity: blockerSeverity
        });
      }

      setYesterdayWork('');
      setTodayPlan('');
      setBlockerTitle('');
      setBlockerDesc('');
      setHasBlocker(false);
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.5)',
        display: 'grid',
        placeItems: 'center',
        zIndex: 50
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          background: '#fff',
          padding: '20px',
          borderRadius: '10px',
          width: '100%',
          maxWidth: '520px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}
      >
        <h3>Post Daily Standup</h3>

        <label>
          Yesterday
          <textarea
            required
            rows={2}
            value={yesterdayWork}
            onChange={(e) => setYesterdayWork(e.target.value)}
            style={{ width: '100%' }}
          />
        </label>

        <label>
          Today
          <textarea
            required
            rows={2}
            value={todayPlan}
            onChange={(e) => setTodayPlan(e.target.value)}
            style={{ width: '100%' }}
          />
        </label>

        <label>
          Status Pulse
          <select value={mood} onChange={(e) => setMood(e.target.value)}>
            <option value="green">Green — On Track</option>
            <option value="yellow">Yellow — Minor Risk</option>
            <option value="red">Red — Blocked</option>
          </select>
        </label>

        <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input
            type="checkbox"
            checked={hasBlocker}
            onChange={(e) => setHasBlocker(e.target.checked)}
          />
          Escalate a blocker right now
        </label>

        {hasBlocker && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <input
              type="text"
              placeholder="Blocker summary"
              required
              value={blockerTitle}
              onChange={(e) => setBlockerTitle(e.target.value)}
            />
            <select
              value={blockerSeverity}
              onChange={(e) => setBlockerSeverity(e.target.value)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
            <textarea
              rows={2}
              placeholder="Details, affected service, or dependency needed"
              required
              value={blockerDesc}
              onChange={(e) => setBlockerDesc(e.target.value)}
            />
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
          <button type="button" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" disabled={submitting}>
            {submitting ? 'Saving...' : 'Submit'}
          </button>
        </div>
      </form>
    </div>
  );
}
