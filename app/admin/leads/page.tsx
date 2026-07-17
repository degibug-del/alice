'use client'

import { HOT_LEADS, generateResponse, createTrackedUrl } from '@/lib/lead-router'
import { useState } from 'react'

export default function LeadsPage() {
  const [selectedLead, setSelectedLead] = useState(HOT_LEADS[0]?.id)

  const lead = HOT_LEADS.find(l => l.id === selectedLead)
  const response = lead ? generateResponse(lead) : null

  return (
    <div style={{ padding: '40px', maxWidth: 1200, margin: '0 auto' }}>
      <h1 style={{ fontSize: 32, fontWeight: 600, marginBottom: 40 }}>Lead Responses</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 40 }}>
        {/* Lead List */}
        <div>
          <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#888' }}>
            Hot Leads
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {HOT_LEADS.map(l => (
              <button
                key={l.id}
                onClick={() => setSelectedLead(l.id)}
                style={{
                  padding: '12px 16px',
                  border: selectedLead === l.id ? '2px solid #18181a' : '1px solid #ddd',
                  background: selectedLead === l.id ? '#f4f4f1' : '#fff',
                  cursor: 'pointer',
                  textAlign: 'left',
                  borderRadius: 6,
                  transition: 'all 0.2s',
                }}
              >
                <div style={{ fontWeight: 600, fontSize: 14 }}>{l.name}</div>
                <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>{l.platform === 'x' ? '𝕏' : '📧'} {l.handle || l.platform}</div>
                <div style={{ fontSize: 11, color: '#999', marginTop: 6 }}>{l.type}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Response Detail */}
        {response && lead && (
          <div style={{ background: '#f9f9f9', border: '1px solid #eee', borderRadius: 8, padding: 32 }}>
            <div style={{ marginBottom: 32 }}>
              <div style={{ fontSize: 12, color: '#666', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Email Subject
              </div>
              <div style={{
                fontSize: 16,
                fontWeight: 600,
                padding: '12px 16px',
                background: '#fff',
                border: '1px solid #ddd',
                borderRadius: 4,
              }}>
                {response.subject}
              </div>
            </div>

            <div style={{ marginBottom: 32 }}>
              <div style={{ fontSize: 12, color: '#666', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Message
              </div>
              <div style={{
                fontSize: 14,
                lineHeight: 1.8,
                padding: '16px',
                background: '#fff',
                border: '1px solid #ddd',
                borderRadius: 4,
                whiteSpace: 'pre-wrap',
                fontFamily: 'monospace',
              }}>
                {response.body}
              </div>
            </div>

            <div style={{ marginBottom: 32 }}>
              <div style={{ fontSize: 12, color: '#666', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Tracked URL
              </div>
              <div style={{
                fontSize: 12,
                padding: '12px 16px',
                background: '#fff',
                border: '1px solid #ddd',
                borderRadius: 4,
                wordBreak: 'break-all',
                fontFamily: 'monospace',
              }}>
                {response.url}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(response.subject + '\n\n' + response.body)
                  alert('Copied to clipboard!')
                }}
                style={{
                  flex: 1,
                  padding: '12px',
                  background: '#18181a',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 4,
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: 14,
                }}
              >
                Copy Full Response
              </button>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(response.url)
                  alert('URL copied!')
                }}
                style={{
                  flex: 1,
                  padding: '12px',
                  background: '#f4f4f1',
                  border: '1px solid #ddd',
                  borderRadius: 4,
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: 14,
                }}
              >
                Copy URL Only
              </button>
            </div>

            <div style={{ marginTop: 32, padding: 16, background: '#fff', border: '1px solid #eee', borderRadius: 4 }}>
              <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>Entry Mode: <span style={{ color: '#18181a', fontSize: 14 }}>{lead.entry_mode}</span></div>
              <div style={{ fontSize: 12, color: '#666' }}>
                They'll land on {lead.entry_mode} mode. If they click a CTA, we'll capture it in analytics.
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
