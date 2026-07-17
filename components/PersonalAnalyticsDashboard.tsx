'use client'

import { useEffect, useState } from 'react'
import {
  getOverallStats,
  getStatsByMode,
  getFrequencyTrend,
  getIntegrationTrend,
  getTopModes,
  formatTrend,
  loadUserSessions,
} from '@/lib/personal-analytics'

export default function PersonalAnalyticsDashboard() {
  const [stats, setStats] = useState<any>(null)
  const [byMode, setByMode] = useState<any>(null)
  const [freqTrend, setFreqTrend] = useState<any>(null)
  const [intTrend, setIntTrend] = useState<any>(null)
  const [topModes, setTopModes] = useState<any[]>([])
  const [sessions, setSessions] = useState<any[]>([])

  useEffect(() => {
    setStats(getOverallStats())
    setByMode(getStatsByMode())
    setFreqTrend(getFrequencyTrend())
    setIntTrend(getIntegrationTrend())
    setTopModes(getTopModes())
    setSessions(loadUserSessions())
  }, [])

  if (!stats) {
    return (
      <div
        style={{
          background: '#0f172a',
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#cbd5e1',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: 18 }}>No sessions yet</p>
          <p style={{ fontSize: 13, color: '#6b7280', marginTop: 12 }}>
            Start practicing modes to see your growth trajectory.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div
      style={{
        background: 'linear-gradient(180deg, #0f172a 0%, #1a2f4a 100%)',
        minHeight: '100vh',
        color: 'white',
        padding: '40px 20px',
      }}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: 50 }}>
          <h1 style={{ fontSize: 40, fontWeight: 300, margin: '0 0 12px 0', letterSpacing: '-0.03em' }}>
            Your Growth
          </h1>
          <p style={{ fontSize: 14, color: '#cbd5e1', maxWidth: 600 }}>
            Not benchmarks. Just: how are YOU evolving? What's working for you?
          </p>
        </div>

        {/* Overview Stats */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 20,
            marginBottom: 40,
          }}
        >
          {/* Total Sessions */}
          <div
            style={{
              background: '#1a2f4a',
              border: '1px solid #334155',
              padding: 24,
              borderRadius: 8,
            }}
          >
            <p style={{ fontSize: 12, color: '#6b7280', textTransform: 'uppercase', margin: 0 }}>
              Total Sessions
            </p>
            <p style={{ fontSize: 36, fontWeight: 600, color: '#2563eb', margin: '8px 0 0 0' }}>
              {stats.totalSessions}
            </p>
          </div>

          {/* Avg Baseline Frequency */}
          <div
            style={{
              background: '#1a2f4a',
              border: '1px solid #334155',
              padding: 24,
              borderRadius: 8,
            }}
          >
            <p style={{ fontSize: 12, color: '#6b7280', textTransform: 'uppercase', margin: 0 }}>
              Avg Baseline
            </p>
            <p style={{ fontSize: 36, fontWeight: 600, color: '#22c55e', margin: '8px 0 0 0' }}>
              {stats.averageBaselineFrequency.toFixed(1)} Hz
            </p>
          </div>

          {/* Avg Frequency Delta */}
          <div
            style={{
              background: '#1a2f4a',
              border: '1px solid #334155',
              padding: 24,
              borderRadius: 8,
            }}
          >
            <p style={{ fontSize: 12, color: '#6b7280', textTransform: 'uppercase', margin: 0 }}>
              Avg Delta Per Session
            </p>
            <p
              style={{
                fontSize: 36,
                fontWeight: 600,
                color: stats.averageFrequencyDelta > 0 ? '#22c55e' : '#ef4444',
                margin: '8px 0 0 0',
              }}
            >
              {stats.averageFrequencyDelta > 0 ? '+' : ''}
              {stats.averageFrequencyDelta.toFixed(2)} Hz
            </p>
          </div>

          {/* Integration Quality */}
          <div
            style={{
              background: '#1a2f4a',
              border: '1px solid #334155',
              padding: 24,
              borderRadius: 8,
            }}
          >
            <p style={{ fontSize: 12, color: '#6b7280', textTransform: 'uppercase', margin: 0 }}>
              Avg Integration
            </p>
            <p style={{ fontSize: 36, fontWeight: 600, color: '#f59e0b', margin: '8px 0 0 0' }}>
              {stats.averageIntegrationQuality.toFixed(1)} / 5
            </p>
          </div>

          {/* Shift Rate */}
          <div
            style={{
              background: '#1a2f4a',
              border: '1px solid #334155',
              padding: 24,
              borderRadius: 8,
            }}
          >
            <p style={{ fontSize: 12, color: '#6b7280', textTransform: 'uppercase', margin: 0 }}>
              Shift Rate
            </p>
            <p style={{ fontSize: 36, fontWeight: 600, color: '#ec4899', margin: '8px 0 0 0' }}>
              {stats.shiftRate.toFixed(0)}%
            </p>
            <p style={{ fontSize: 11, color: '#6b7280', margin: '4px 0 0 0' }}>
              Sessions with noticed shift
            </p>
          </div>
        </div>

        {/* Trends */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 20,
            marginBottom: 40,
          }}
        >
          {/* Frequency Trend */}
          <div
            style={{
              background: '#1a2f4a',
              border: '1px solid #334155',
              padding: 24,
              borderRadius: 8,
            }}
          >
            <p style={{ fontSize: 12, color: '#6b7280', textTransform: 'uppercase', marginBottom: 12, margin: '0 0 12px 0' }}>
              Clarity Trend
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <p style={{ fontSize: 11, color: '#6b7280', margin: 0 }}>This week</p>
                <p style={{ fontSize: 18, fontWeight: 600, color: '#2563eb', margin: '4px 0 0 0' }}>
                  {freqTrend.thisWeek?.toFixed(1) || '—'} Hz
                </p>
              </div>
              <div>
                <p style={{ fontSize: 11, color: '#6b7280', margin: 0 }}>Last week</p>
                <p style={{ fontSize: 18, fontWeight: 600, color: '#6b7280', margin: '4px 0 0 0' }}>
                  {freqTrend.lastWeek?.toFixed(1) || '—'} Hz
                </p>
              </div>
            </div>
            <p style={{ fontSize: 12, color: '#22c55e', marginTop: 12, margin: '12px 0 0 0' }}>
              {formatTrend(freqTrend)}
            </p>
          </div>

          {/* Integration Trend */}
          <div
            style={{
              background: '#1a2f4a',
              border: '1px solid #334155',
              padding: 24,
              borderRadius: 8,
            }}
          >
            <p style={{ fontSize: 12, color: '#6b7280', textTransform: 'uppercase', marginBottom: 12, margin: '0 0 12px 0' }}>
              Integration Trend
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <p style={{ fontSize: 11, color: '#6b7280', margin: 0 }}>This week</p>
                <p style={{ fontSize: 18, fontWeight: 600, color: '#f59e0b', margin: '4px 0 0 0' }}>
                  {intTrend.thisWeek?.toFixed(1) || '—'} / 5
                </p>
              </div>
              <div>
                <p style={{ fontSize: 11, color: '#6b7280', margin: 0 }}>Last week</p>
                <p style={{ fontSize: 18, fontWeight: 600, color: '#6b7280', margin: '4px 0 0 0' }}>
                  {intTrend.lastWeek?.toFixed(1) || '—'} / 5
                </p>
              </div>
            </div>
            <p style={{ fontSize: 12, color: '#22c55e', marginTop: 12, margin: '12px 0 0 0' }}>
              {formatTrend(intTrend)}
            </p>
          </div>
        </div>

        {/* Top Modes */}
        {topModes.length > 0 && (
          <div style={{ marginBottom: 40 }}>
            <p style={{ fontSize: 12, color: '#6b7280', textTransform: 'uppercase', marginBottom: 16 }}>
              Your Top Modes
            </p>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: 12,
              }}
            >
              {topModes.map((mode, i) => (
                <div
                  key={mode.modeId}
                  style={{
                    background: '#1a2f4a',
                    border: '1px solid #334155',
                    padding: 16,
                    borderRadius: 6,
                  }}
                >
                  <p style={{ fontSize: 14, fontWeight: 600, margin: '0 0 8px 0', textTransform: 'capitalize' }}>
                    {i + 1}. {mode.modeId}
                  </p>
                  <div style={{ fontSize: 12, color: '#cbd5e1' }}>
                    <p style={{ margin: '0 0 4px 0' }}>
                      {mode.sessions} sessions
                    </p>
                    <p style={{ margin: '0 0 4px 0' }}>
                      Quality: {mode.averageIntegrationQuality.toFixed(1)} / 5
                    </p>
                    <p style={{ margin: 0, color: mode.averageFrequencyDelta > 0 ? '#22c55e' : '#6b7280' }}>
                      Delta: {mode.averageFrequencyDelta > 0 ? '+' : ''}
                      {mode.averageFrequencyDelta.toFixed(2)} Hz
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Sessions */}
        {sessions.length > 0 && (
          <div>
            <p style={{ fontSize: 12, color: '#6b7280', textTransform: 'uppercase', marginBottom: 16 }}>
              Recent Sessions
            </p>
            <div style={{ overflowX: 'auto' }}>
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: 12,
                  color: '#cbd5e1',
                }}
              >
                <thead>
                  <tr style={{ borderBottom: '1px solid #334155' }}>
                    <th style={{ padding: 12, textAlign: 'left', color: '#6b7280' }}>Mode</th>
                    <th style={{ padding: 12, textAlign: 'left', color: '#6b7280' }}>Before</th>
                    <th style={{ padding: 12, textAlign: 'left', color: '#6b7280' }}>After</th>
                    <th style={{ padding: 12, textAlign: 'left', color: '#6b7280' }}>Quality</th>
                    <th style={{ padding: 12, textAlign: 'left', color: '#6b7280' }}>Shift</th>
                  </tr>
                </thead>
                <tbody>
                  {sessions.slice(-10).reverse().map((s, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #334155' }}>
                      <td style={{ padding: 12, textTransform: 'capitalize' }}>{s.modeId}</td>
                      <td style={{ padding: 12 }}>{s.beforeFrequency.toFixed(1)} Hz</td>
                      <td style={{ padding: 12, color: s.frequencyDelta > 0 ? '#22c55e' : '#ef4444' }}>
                        {s.afterFrequency.toFixed(1)} Hz
                      </td>
                      <td style={{ padding: 12 }}>{s.integrationQuality} / 5</td>
                      <td style={{ padding: 12, color: s.shiftNoticed ? '#22c55e' : '#6b7280' }}>
                        {s.shiftNoticed ? 'Yes' : 'No'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Footer */}
        <div
          style={{
            marginTop: 50,
            paddingTop: 40,
            borderTop: '1px solid #334155',
            fontSize: 12,
            color: '#6b7280',
            textAlign: 'center',
          }}
        >
          <p style={{ margin: 0 }}>
            This is YOUR data. Your growth. Not compared to anyone. Just: how are you changing?
          </p>
        </div>
      </div>
    </div>
  )
}
