import React from 'react';

const COLUMNS = [
  { key: 'open', title: 'Open Escalations' },
  { key: 'in_progress', title: 'In Progress' },
  { key: 'resolved', title: 'Resolved' }
];

export default function KanbanBoard({ blockers, userRole, onStatusChange }) {
  const canManage = userRole === 'lead' || userRole === 'admin';

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
      {COLUMNS.map((col) => {
        const items = blockers.filter((b) => b.status === col.key);
        return (
          <section
            key={col.key}
            style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '10px',
              padding: '12px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
              <strong>{col.title}</strong>
              <span>{items.length}</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {items.map((item) => (
                <article
                  key={item.id}
                  style={{
                    background: '#ffffff',
                    border: '1px solid #cbd5e1',
                    borderRadius: '8px',
                    padding: '12px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                    <strong>{item.title}</strong>
                    <span style={{ fontSize: '12px', textTransform: 'uppercase' }}>
                      {item.severity}
                    </span>
                  </div>
                  <p style={{ margin: '6px 0', fontSize: '14px', color: '#475569' }}>
                    {item.description}
                  </p>
                  <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>
                    Reported by {item.reporter_name} ({item.squad})
                  </div>

                  {canManage && col.key !== 'resolved' && (
                    <div style={{ display: 'flex', gap: '6px' }}>
                      {col.key === 'open' && (
                        <button onClick={() => onStatusChange(item.id, 'in_progress')}>
                          Start Triage
                        </button>
                      )}
                      <button onClick={() => onStatusChange(item.id, 'resolved')}>
                        Resolve
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
