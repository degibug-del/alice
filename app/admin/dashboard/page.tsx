'use client'

import { HOT_LEADS, createTrackedUrl } from '@/lib/lead-router'
import Link from 'next/link'

export default function AnalyticsDashboard() {
  return (
    <div style={{ padding: '40px', maxWidth: 1400, margin: '0 auto' }}>
      <h1 style={{ fontSize: 32, fontWeight: 600, marginBottom: 8 }}>Lead Analytics</h1>
      <p style={{ fontSize: 14, color: '#666', marginBottom: 40 }}>Track leads through the wheel → conversion</p>

      {/* Overview */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 40 }}>
        {[
          { label: 'Total Leads', value: HOT_LEADS.length, color: '#3b82f6' },
          { label: 'Contacted', value: 0, color: '#8b5cf6' },
          { label: 'Viewing', value: 0, color: '#ec4899' },
          { label: 'Converted', value: 0, color: '#10b981' },
        ].map(stat => (
          <div key={stat.label} style={{ background: '#f9f9f9', border: '1px solid #eee', borderRadius: 8, padding: 20 }}>
            <div style={{ fontSize: 12, color: '#666', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {stat.label}
            </div>
            <div style={{ fontSize: 32, fontWeight: 600, color: stat.color }}>
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      {/* Lead Status Table */}
      <div style={{ background: '#fff', border: '1px solid #eee', borderRadius: 8, overflow: 'hidden', marginBottom: 40 }}>
        <div style={{ padding: 20, borderBottom: '1px solid #eee', background: '#f9f9f9' }}>
          <h2 style={{ fontSize: 16, fontWeight: 600, margin: 0 }}>Hot Leads Status</h2>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #eee', background: '#f9f9f9' }}>
              <th style={{ padding: '12px 20px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: '#666' }}>Name</th>
              <th style={{ padding: '12px 20px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: '#666' }}>Platform</th>
              <th style={{ padding: '12px 20px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: '#666' }}>Problem</th>
              <th style={{ padding: '12px 20px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: '#666' }}>Type</th>
              <th style={{ padding: '12px 20px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: '#666' }}>Entry Mode</th>
              <th style={{ padding: '12px 20px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: '#666' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {HOT_LEADS.map(lead => (
              <tr key={lead.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '12px 20px', fontSize: 14, fontWeight: 500 }}>{lead.name}</td>
                <td style={{ padding: '12px 20px', fontSize: 12 }}>
                  {lead.platform === 'x' ? '𝕏' : lead.platform === 'email' ? '📧' : '💬'}
                  {' '}
                  {lead.handle || lead.platform}
                </td>
                <td style={{ padding: '12px 20px', fontSize: 13, color: '#666' }}>{lead.problem}</td>
                <td style={{ padding: '12px 20px', fontSize: 12 }}>
                  <span style={{ background: lead.type === 'build' ? '#dbeafe' : lead.type === 'consult' ? '#fce7f3' : '#d1fae5', color: lead.type === 'build' ? '#0c4a6e' : lead.type === 'consult' ? '#831843' : '#065f46', padding: '4px 8px', borderRadius: 3, display: 'inline-block' }}>
                    {lead.type}
                  </span>
                </td>
                <td style={{ padding: '12px 20px', fontSize: 13, fontWeight: 500 }}>{lead.entry_mode}</td>
                <td style={{ padding: '12px 20px', fontSize: 12 }}>
                  <span style={{ background: '#fee2e2', color: '#7f1d1d', padding: '4px 8px', borderRadius: 3, display: 'inline-block' }}>
                    {lead.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Conversion Funnel */}
      <div style={{ background: '#f9f9f9', border: '1px solid #eee', borderRadius: 8, padding: 32, marginBottom: 40 }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 24 }}>Conversion Funnel</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {['Contacted', 'Viewing', 'Engaged', 'Converted'].map((stage, i) => (
            <div key={stage} style={{ flex: 1 }}>
              <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8, textTransform: 'uppercase', color: '#666' }}>
                {stage}
              </div>
              <div style={{ background: '#fff', border: '1px solid #ddd', borderRadius: 4, padding: '12px', textAlign: 'center', fontSize: 14, fontWeight: 600 }}>
                {i === 0 ? '0' : i === 1 ? '0' : i === 2 ? '0' : '0'}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Next Steps */}
      <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 8, padding: 24 }}>
        <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12, color: '#0c4a6e' }}>Next Steps</h3>
        <ul style={{ margin: 0, paddingLeft: 20, fontSize: 13, color: '#0c4a6e', lineHeight: 1.8 }}>
          <li>Go to <Link href="/admin/leads" style={{ fontWeight: 600, textDecoration: 'underline' }}>/admin/leads</Link> to generate personalized responses for each lead</li>
          <li>Copy the tracked URL and send to each lead (via X/email)</li>
          <li>When they visit the link, they'll land on their entry mode (See, Flow, etc)</li>
          <li>If they click a CTA, we'll track the conversion</li>
          <li>Check Cloudflare logs (Settings → Analytics) to see events in real-time</li>
        </ul>
      </div>

      {/* How It Works */}
      <div style={{ marginTop: 40, padding: 24, background: '#f9f9f9', borderRadius: 8 }}>
        <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>How Lead Tracking Works</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, fontSize: 13, lineHeight: 1.8 }}>
          <div>
            <h4 style={{ fontWeight: 600, marginBottom: 8 }}>Tracked URL Structure</h4>
            <code style={{ background: '#fff', padding: '8px 12px', borderRadius: 4, display: 'block', fontSize: 11, fontFamily: 'monospace', wordBreak: 'break-all' }}>
              https://phronesis.world/modes/see?lead_source=marcel-deer&entry_mode=see
            </code>
            <p style={{ margin: '12px 0 0', color: '#666' }}>Each lead gets a unique URL with their ID and entry mode</p>
          </div>
          <div>
            <h4 style={{ fontWeight: 600, marginBottom: 8 }}>Events Captured</h4>
            <ul style={{ margin: 0, paddingLeft: 16 }}>
              <li><code>mode_view</code> — they visited the mode</li>
              <li><code>cta_click</code> — they clicked Learn/Studio/Consulting</li>
              <li>All events include lead_source for attribution</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
