'use client';

import React, { useState } from 'react';

export default function Decide() {
  const [Y, setY] = useState('');
  const [X, setX] = useState<'yes' | 'no' | 'maybe' | 'yes-do' | null>(null);
  const [history, setHistory] = useState<Array<{ Y: string; X: string; time: string }>>([]);

  const decide = (choice: 'yes' | 'no' | 'maybe' | 'yes-do') => {
    if (!Y.trim()) return;
    setX(choice);
    const time = new Date().toLocaleTimeString();
    setHistory([{ Y: Y.trim(), X: choice, time }, ...history]);
    setY('');
  };

  const labels = {
    'yes': 'yes',
    'no': 'no',
    'maybe': 'may be',
    'yes-do': 'yes, do',
  };

  const colors = {
    'yes': '#6ee7b7',
    'no': '#f87171',
    'maybe': '#fbbf24',
    'yes-do': '#60a5fa',
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#fff',
      padding: '40px 20px',
      fontFamily: '"Courier New", monospace',
    }}>
      <div style={{ maxWidth: '700px', margin: '0 auto' }}>
        <div style={{ marginBottom: '60px', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', letterSpacing: '.2em', fontWeight: 'bold', color: '#333', marginBottom: '8px' }}>
            Y → X
          </div>
          <div style={{ fontSize: '.85rem', letterSpacing: '.08em', color: '#999' }}>
            prompt determines object
          </div>
        </div>

        <div style={{ marginBottom: '40px' }}>
          <div style={{ fontSize: '.75rem', letterSpacing: '.12em', color: '#666', marginBottom: '8px', fontWeight: 'bold' }}>
            Y (source / attentional object)
          </div>
          <input
            type="text"
            value={Y}
            onChange={(e) => setY(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && Y.trim()) {
                decide('yes');
              }
            }}
            placeholder="your question"
            style={{
              width: '100%',
              padding: '12px',
              fontSize: '1rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontFamily: 'inherit',
              marginBottom: '24px',
              boxSizing: 'border-box',
            }}
            autoFocus
          />

          {Y.trim() && (
            <>
              <div style={{ fontSize: '.75rem', letterSpacing: '.12em', color: '#666', marginBottom: '12px', fontWeight: 'bold' }}>
                X (determined by decision)
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '24px' }}>
                {(Object.entries(labels) as Array<[keyof typeof labels, string]>).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => decide(key)}
                    style={{
                      padding: '16px',
                      fontSize: '.95rem',
                      border: 'none',
                      borderRadius: '4px',
                      background: colors[key],
                      color: '#fff',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      letterSpacing: '.08em',
                      transition: 'all .2s',
                    }}
                    onMouseOver={(e) => {
                      (e.target as HTMLButtonElement).style.transform = 'scale(1.05)';
                    }}
                    onMouseOut={(e) => {
                      (e.target as HTMLButtonElement).style.transform = 'scale(1)';
                    }}
                  >
                    {label.toUpperCase()}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {X && (
          <div style={{
            padding: '20px',
            background: colors[X],
            color: '#fff',
            borderRadius: '4px',
            marginBottom: '40px',
            textAlign: 'center',
            fontSize: '.9rem',
            letterSpacing: '.06em',
            fontWeight: 'bold',
          }}>
            X = {labels[X].toUpperCase()}
          </div>
        )}

        {history.length > 0 && (
          <div>
            <h2 style={{ fontSize: '.85rem', letterSpacing: '.12em', marginBottom: '16px', color: '#666' }}>
              HISTORY (Y → X)
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {history.map((entry, i) => (
                <div
                  key={i}
                  style={{
                    padding: '12px',
                    background: '#f9fafb',
                    borderLeft: `3px solid ${colors[entry.X as keyof typeof colors]}`,
                    borderRadius: '2px',
                    fontSize: '.85rem',
                  }}
                >
                  <div style={{ marginBottom: '8px' }}>
                    <span style={{ color: '#666' }}>Y:</span> <span style={{ fontWeight: 'bold' }}>{entry.Y}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#666', fontSize: '.75rem' }}>
                    <span>
                      <span style={{ color: '#666' }}>X:</span>{' '}
                      <span style={{ color: colors[entry.X as keyof typeof colors], fontWeight: 'bold' }}>
                        {entry.X.toUpperCase()}
                      </span>
                    </span>
                    <span>{entry.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
