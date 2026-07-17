'use client'

import { useEffect, useState } from 'react'
import { getResearchAnalytics, getModeEffectiveness, exportResearchData } from '@/lib/research'

export default function ResearchDashboard() {
  const [analytics, setAnalytics] = useState<any>(null)
  const [modeEffects, setModeEffects] = useState<any>(null)

  useEffect(() => {
    setAnalytics(getResearchAnalytics())
    setModeEffects(getModeEffectiveness())
  }, [])

  const downloadData = () => {
    const csv = exportResearchData()
    if (!csv) return

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `spectral-grammar-research-${Date.now()}.csv`
    a.click()
  }

  if (!analytics) {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: '#9a988f' }}>
        <p>No research data yet. Start asking Alice to build the dataset.</p>
      </div>
    )
  }

  return (
    <div style={{ padding: 0 }}>
      {/* Header */}
      <div style={{ marginBottom: 40, paddingBottom: 20, borderBottom: '1px solid #e5e5e0' }}>
        <h2 style={{ fontSize: 18, fontWeight: 600, color: '#18181a', marginBottom: 8 }}>
          Research Dashboard
        </h2>
        <p style={{ fontSize: 12, color: '#9a988f', margin: 0 }}>
          {analytics.totalRecords} asks recorded. Hypothesis: higher clarity → faster resolution.
        </p>
      </div>

      {/* Overall Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16, marginBottom: 40 }}>
        <div style={{ background: '#f4f4f1', padding: 16, borderRadius: 6 }}>
          <p style={{ fontSize: 11, color: '#9a988f', textTransform: 'uppercase', margin: '0 0 8px 0' }}>
            Total Asks
          </p>
          <p style={{ fontSize: 24, fontWeight: 600, color: '#18181a', margin: 0 }}>
            {analytics.totalRecords}
          </p>
        </div>
      </div>

      {/* Clarity Band Analysis */}
      <div style={{ marginBottom: 40 }}>
        <h3 style={{ fontSize: 14, fontWeight: 600, color: '#18181a', marginBottom: 16 }}>
          Clarity → Resolution Correlation
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
          {[
            { label: 'Confused (4-6 Hz)', data: analytics.confused, color: '#ef4444' },
            { label: 'Uncertain (6-7 Hz)', data: analytics.uncertain, color: '#f59e0b' },
            { label: 'Clear (7-8 Hz)', data: analytics.clear, color: '#22c55e' },
            { label: 'Very Clear (8-12 Hz)', data: analytics.veryClear, color: '#2563eb' },
          ].map(band => (
            <div
              key={band.label}
              style={{
                background: `${band.color}08`,
                border: `1px solid ${band.color}30`,
                padding: 16,
                borderRadius: 6,
              }}
            >
              <p style={{ fontSize: 11, color: '#9a988f', textTransform: 'uppercase', margin: '0 0 12px 0' }}>
                {band.label}
              </p>
              {band.data ? (
                <>
                  <p style={{ fontSize: 12, color: '#18181a', margin: '0 0 8px 0' }}>
                    <strong>{band.data.count}</strong> asks
                  </p>
                  <p style={{ fontSize: 12, color: band.color, margin: '0 0 8px 0' }}>
                    <strong>{band.data.resolutionRate.toFixed(0)}%</strong> resolved
                  </p>
                  <p style={{ fontSize: 11, color: '#6b6b64', margin: 0 }}>
                    Avg time: {(band.data.avgResolutionTime / 60).toFixed(0)}m
                  </p>
                </>
              ) : (
                <p style={{ fontSize: 11, color: '#9a988f', margin: 0 }}>No data</p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Mode Effectiveness */}
      {modeEffects && Object.keys(modeEffects).length > 0 && (
        <div style={{ marginBottom: 40 }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, color: '#18181a', marginBottom: 16 }}>
            Mode Effectiveness
          </h3>

          <div style={{ background: '#f4f4f1', borderRadius: 6, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#e5e5e0' }}>
                  <th style={{ padding: 12, textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#18181a' }}>
                    Mode
                  </th>
                  <th style={{ padding: 12, textAlign: 'center', fontSize: 11, fontWeight: 600, color: '#18181a' }}>
                    Count
                  </th>
                  <th style={{ padding: 12, textAlign: 'center', fontSize: 11, fontWeight: 600, color: '#18181a' }}>
                    Resolution Rate
                  </th>
                  <th style={{ padding: 12, textAlign: 'center', fontSize: 11, fontWeight: 600, color: '#18181a' }}>
                    Avg Time
                  </th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(modeEffects).map(([mode, data]: any) => (
                  <tr key={mode} style={{ borderTop: '1px solid #e5e5e0' }}>
                    <td style={{ padding: 12, fontSize: 12, color: '#18181a', fontWeight: 500 }}>
                      {mode.charAt(0).toUpperCase() + mode.slice(1)}
                    </td>
                    <td style={{ padding: 12, textAlign: 'center', fontSize: 12, color: '#6b6b64' }}>
                      {data.count}
                    </td>
                    <td style={{ padding: 12, textAlign: 'center', fontSize: 12, color: '#18181a', fontWeight: 600 }}>
                      {data.resolutionRate.toFixed(0)}%
                    </td>
                    <td style={{ padding: 12, textAlign: 'center', fontSize: 12, color: '#6b6b64' }}>
                      {(data.avgResolutionTime / 60).toFixed(0)}m
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Export Data */}
      <div style={{ background: '#2563eb08', border: '1px solid #2563eb20', padding: 16, borderRadius: 6, textAlign: 'center' }}>
        <p style={{ fontSize: 12, color: '#6b6b64', margin: '0 0 12px 0' }}>
          Export data for analysis and publication
        </p>
        <button
          onClick={downloadData}
          style={{
            padding: '8px 16px',
            background: '#2563eb',
            color: 'white',
            border: 'none',
            borderRadius: 4,
            fontSize: 12,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Download CSV
        </button>
      </div>
    </div>
  )
}
