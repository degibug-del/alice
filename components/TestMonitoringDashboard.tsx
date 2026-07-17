'use client'

import { useEffect, useState } from 'react'
import {
  loadTestRuns,
  getTestMetrics,
  getModeDistribution,
  getClarityDistribution,
  exportTestRunsCSV,
  clearTestRuns,
} from '@/lib/test-monitoring'
import type { TestRun } from '@/lib/test-monitoring'

export default function TestMonitoringDashboard() {
  const [runs, setRuns] = useState<TestRun[]>([])
  const [metrics, setMetrics] = useState<any>(null)
  const [modeDistribution, setModeDistribution] = useState<any>(null)
  const [clarityDistribution, setClarityDistribution] = useState<any>(null)

  useEffect(() => {
    const loadedRuns = loadTestRuns()
    setRuns(loadedRuns)
    setMetrics(getTestMetrics())
    setModeDistribution(getModeDistribution())
    setClarityDistribution(getClarityDistribution())
  }, [])

  const handleExportCSV = () => {
    const csv = exportTestRunsCSV()
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `test-runs-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  const handleClearRuns = () => {
    if (confirm('Clear all test runs? This cannot be undone.')) {
      clearTestRuns()
      setRuns([])
      setMetrics(null)
    }
  }

  if (!metrics) {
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
          <p style={{ fontSize: 18 }}>No test runs yet</p>
          <p style={{ fontSize: 13, color: '#6b7280', marginTop: 12 }}>
            Route asks through the system to see metrics.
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
        <div style={{ marginBottom: 40, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <div>
            <h1 style={{ fontSize: 40, fontWeight: 300, margin: '0 0 12px 0', letterSpacing: '-0.03em' }}>
              Test Monitoring
            </h1>
            <p style={{ fontSize: 14, color: '#cbd5e1' }}>
              Real asks flowing through the system
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={handleExportCSV}
              style={{
                padding: '8px 16px',
                background: '#2563eb',
                color: 'white',
                border: 'none',
                borderRadius: 4,
                fontSize: 12,
                cursor: 'pointer',
              }}
            >
              Export CSV
            </button>
            <button
              onClick={handleClearRuns}
              style={{
                padding: '8px 16px',
                background: '#ef4444',
                color: 'white',
                border: 'none',
                borderRadius: 4,
                fontSize: 12,
                cursor: 'pointer',
              }}
            >
              Clear All
            </button>
          </div>
        </div>

        {/* Key Metrics */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 16,
            marginBottom: 40,
          }}
        >
          <div style={{ background: '#1a2f4a', border: '1px solid #334155', padding: 16, borderRadius: 6 }}>
            <p style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase', margin: 0 }}>Total Runs</p>
            <p style={{ fontSize: 28, fontWeight: 600, color: '#2563eb', margin: '8px 0 0 0' }}>
              {metrics.totalRuns}
            </p>
          </div>

          <div style={{ background: '#1a2f4a', border: '1px solid #334155', padding: 16, borderRadius: 6 }}>
            <p style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase', margin: 0 }}>Completed</p>
            <p style={{ fontSize: 28, fontWeight: 600, color: '#22c55e', margin: '8px 0 0 0' }}>
              {metrics.completedRuns} ({metrics.completionRate.toFixed(0)}%)
            </p>
          </div>

          <div style={{ background: '#1a2f4a', border: '1px solid #334155', padding: 16, borderRadius: 6 }}>
            <p style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase', margin: 0 }}>Avg Time</p>
            <p style={{ fontSize: 28, fontWeight: 600, color: '#f59e0b', margin: '8px 0 0 0' }}>
              {(metrics.averageCompletionTime / 60).toFixed(1)} min
            </p>
          </div>

          <div style={{ background: '#1a2f4a', border: '1px solid #334155', padding: 16, borderRadius: 6 }}>
            <p style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase', margin: 0 }}>Avg Quality</p>
            <p style={{ fontSize: 28, fontWeight: 600, color: '#ec4899', margin: '8px 0 0 0' }}>
              {metrics.averageIntegrationQuality.toFixed(1)} / 5
            </p>
          </div>

          <div style={{ background: '#1a2f4a', border: '1px solid #334155', padding: 16, borderRadius: 6 }}>
            <p style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase', margin: 0 }}>Shift Rate</p>
            <p style={{ fontSize: 28, fontWeight: 600, color: '#14b8a6', margin: '8px 0 0 0' }}>
              {metrics.shiftRate.toFixed(0)}%
            </p>
          </div>

          <div style={{ background: '#1a2f4a', border: '1px solid #334155', padding: 16, borderRadius: 6 }}>
            <p style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase', margin: 0 }}>Routing Accuracy</p>
            <p style={{ fontSize: 28, fontWeight: 600, color: '#06b6d4', margin: '8px 0 0 0' }}>
              {(metrics.modeSelectionAccuracy.suggested * 100).toFixed(0)}%
            </p>
            <p style={{ fontSize: 10, color: '#6b7280', margin: '4px 0 0 0' }}>Users took suggested mode</p>
          </div>
        </div>

        {/* Clarity Distribution */}
        {clarityDistribution && (
          <div style={{ marginBottom: 40 }}>
            <p style={{ fontSize: 12, color: '#6b7280', textTransform: 'uppercase', marginBottom: 12 }}>
              Clarity Distribution of Asks
            </p>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: 12,
              }}
            >
              {Object.entries(clarityDistribution).map(([band, count]) => (
                <div
                  key={band}
                  style={{
                    background: '#1a2f4a',
                    border: '1px solid #334155',
                    padding: 12,
                    borderRadius: 6,
                  }}
                >
                  <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>{band}</p>
                  <p style={{ fontSize: 20, fontWeight: 600, color: '#2563eb', margin: '4px 0 0 0' }}>
                    {count as number}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Mode Selection Distribution */}
        {modeDistribution && (
          <div style={{ marginBottom: 40 }}>
            <p style={{ fontSize: 12, color: '#6b7280', textTransform: 'uppercase', marginBottom: 12 }}>
              Mode Distribution
            </p>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: 12,
              }}
            >
              {Object.entries(modeDistribution).map(([mode, stats]: any) => (
                <div
                  key={mode}
                  style={{
                    background: '#1a2f4a',
                    border: '1px solid #334155',
                    padding: 12,
                    borderRadius: 6,
                  }}
                >
                  <p style={{ fontSize: 12, fontWeight: 600, margin: '0 0 8px 0', textTransform: 'capitalize' }}>
                    {mode}
                  </p>
                  <div style={{ fontSize: 11, color: '#cbd5e1' }}>
                    <p style={{ margin: '0 0 2px 0' }}>Suggested: {stats.suggested}</p>
                    <p style={{ margin: '0 0 2px 0' }}>Selected: {stats.selected}</p>
                    <p style={{ margin: 0, color: '#22c55e' }}>Completed: {stats.completed}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Runs */}
        {runs.length > 0 && (
          <div>
            <p style={{ fontSize: 12, color: '#6b7280', textTransform: 'uppercase', marginBottom: 12 }}>
              Recent Test Runs
            </p>
            <div style={{ overflowX: 'auto' }}>
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: 11,
                  color: '#cbd5e1',
                }}
              >
                <thead>
                  <tr style={{ borderBottom: '1px solid #334155' }}>
                    <th style={{ padding: 8, textAlign: 'left', color: '#6b7280' }}>Ask</th>
                    <th style={{ padding: 8, textAlign: 'left', color: '#6b7280' }}>Clarity</th>
                    <th style={{ padding: 8, textAlign: 'left', color: '#6b7280' }}>Suggested</th>
                    <th style={{ padding: 8, textAlign: 'left', color: '#6b7280' }}>Selected</th>
                    <th style={{ padding: 8, textAlign: 'left', color: '#6b7280' }}>Quality</th>
                    <th style={{ padding: 8, textAlign: 'left', color: '#6b7280' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {runs.slice(-15).reverse().map((r, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #334155' }}>
                      <td style={{ padding: 8, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {r.ask.substring(0, 50)}...
                      </td>
                      <td style={{ padding: 8 }}>{r.clarityFrequency.toFixed(1)} Hz</td>
                      <td style={{ padding: 8, textTransform: 'capitalize' }}>{r.suggestedMode}</td>
                      <td
                        style={{
                          padding: 8,
                          textTransform: 'capitalize',
                          color: r.selectedMode === r.suggestedMode ? '#22c55e' : '#f59e0b',
                        }}
                      >
                        {r.selectedMode}
                      </td>
                      <td style={{ padding: 8 }}>{r.integrationQuality || '—'} / 5</td>
                      <td style={{ padding: 8, color: r.status === 'integrated' ? '#22c55e' : '#6b7280' }}>
                        {r.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
