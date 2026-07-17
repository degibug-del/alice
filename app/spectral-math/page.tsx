'use client'

import Link from 'next/link'
import { useState } from 'react'

export default function SpectralMathPage() {
  const [copied, setCopied] = useState(false)

  const copyNpm = () => {
    navigator.clipboard.writeText('npm install spectral-math')
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div style={{ background: '#f4f4f1', minHeight: '100vh', padding: '60px 40px', fontFamily: 'var(--font-mono), monospace' }}>
      <Link href="/" style={{ color: '#18181a', textDecoration: 'none', fontWeight: 600, marginBottom: 40, display: 'block' }}>
        ← back to phronesis
      </Link>

      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: 60, paddingBottom: 40, borderBottom: '2px solid #2563eb' }}>
          <h1 style={{ fontSize: 48, fontWeight: 400, color: '#18181a', marginBottom: 12, letterSpacing: '-0.03em' }}>
            Spectral Math
          </h1>
          <p style={{ fontSize: 16, color: '#2563eb', fontWeight: 600, marginBottom: 24 }}>
            Universal mathematical library for language clarity analysis
          </p>
          <p style={{ fontSize: 14, color: '#6b6b64', lineHeight: 1.8, maxWidth: 600 }}>
            Unified implementation across TypeScript, JavaScript, Python, and Cloudflare Workers.
            Measure language clarity as brain oscillation frequency (4-12 Hz theta-alpha band).
          </p>
        </div>

        {/* Core Formula */}
        <div style={{ background: 'white', padding: 40, borderRadius: 8, border: '1px solid #e5e5e0', marginBottom: 40 }}>
          <h2 style={{ fontSize: 18, fontWeight: 600, color: '#18181a', marginBottom: 24 }}>The Math</h2>

          <div style={{ background: '#f4f4f1', padding: 24, borderRadius: 6, fontFamily: 'monospace', marginBottom: 24, overflow: 'auto' }}>
            <p style={{ margin: '0 0 16px 0', color: '#6b6b64' }}>
              <strong>Frequency Prediction:</strong>
              <br />
              f = 5 + 2.5·log(Δλ + 1)
              <br />
              <span style={{ fontSize: 12 }}>Range: 4-12 Hz (theta-alpha brain oscillations)</span>
            </p>

            <p style={{ margin: '0 0 16px 0', color: '#6b6b64' }}>
              <strong>Confidence Score:</strong>
              <br />
              C = 1 / (1 + exp(-10·(Δλ - 0.5)))
              <br />
              <span style={{ fontSize: 12 }}>Sigmoid centered at Δλ = 0.5, range [0, 1]</span>
            </p>

            <p style={{ margin: 0, color: '#6b6b64' }}>
              <strong>Spectral Gap:</strong>
              <br />
              Δλ = λ₁ - λ₂
              <br />
              <span style={{ fontSize: 12 }}>Structure clarity: largest two eigenvalues</span>
            </p>
          </div>

          <p style={{ fontSize: 13, color: '#9a988f', fontStyle: 'italic' }}>
            Where λ₁, λ₂ are computed via power iteration on the adjacency matrix.
            Identical implementation across all platforms.
          </p>
        </div>

        {/* Installation */}
        <div style={{ background: 'white', padding: 40, borderRadius: 8, border: '1px solid #e5e5e0', marginBottom: 40 }}>
          <h2 style={{ fontSize: 18, fontWeight: 600, color: '#18181a', marginBottom: 24 }}>Installation</h2>

          <div style={{ background: '#2563eb08', padding: 20, borderRadius: 6, marginBottom: 16, position: 'relative' }}>
            <code style={{ color: '#18181a', fontSize: 14 }}>npm install spectral-math</code>
            <button
              onClick={copyNpm}
              style={{
                position: 'absolute',
                right: 16,
                top: 16,
                background: '#2563eb',
                color: 'white',
                border: 'none',
                padding: '6px 12px',
                borderRadius: 4,
                fontSize: 12,
                cursor: 'pointer',
              }}
            >
              {copied ? '✓ Copied' : 'Copy'}
            </button>
          </div>

          <p style={{ fontSize: 13, color: '#6b6b64', margin: 0 }}>
            Available on npm. Works in Node.js, browsers, Cloudflare Workers, and Deno.
          </p>
        </div>

        {/* Usage */}
        <div style={{ background: 'white', padding: 40, borderRadius: 8, border: '1px solid #e5e5e0', marginBottom: 40 }}>
          <h2 style={{ fontSize: 18, fontWeight: 600, color: '#18181a', marginBottom: 24 }}>Usage</h2>

          <div style={{ background: '#f4f4f1', padding: 20, borderRadius: 6, fontFamily: 'monospace', fontSize: 13, overflow: 'auto', marginBottom: 24 }}>
            <pre style={{ margin: 0, color: '#18181a' }}>
{`import { computeEigenvalues, predictFrequency } from 'spectral-math'

// Adjacency matrix from text
const matrix = [
  [0, 1, 0.5, 0],
  [1, 0, 1, 0.5],
  [0.5, 1, 0, 1],
  [0, 0.5, 1, 0]
]

// Compute eigenvalues
const eigenvalues = computeEigenvalues(matrix)
// → [2.081, 0.0]

// Predict frequency
const delta = eigenvalues[0] - (eigenvalues[1] || 0)
const frequency = predictFrequency(delta)
// → 7.81 Hz

// Interpret
console.log(\`Structure clarity: \${frequency.toFixed(1)} Hz\`)
// Output: Structure clarity: 7.81 Hz`}
            </pre>
          </div>

          <h3 style={{ fontSize: 14, fontWeight: 600, color: '#18181a', marginBottom: 12 }}>API Reference</h3>
          <div style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.8 }}>
            <p style={{ margin: '0 0 12px 0' }}>
              <code style={{ color: '#18181a' }}>computeEigenvalues(matrix: number[][]): number[]</code>
              <br />
              Power iteration algorithm for largest two eigenvalues.
            </p>
            <p style={{ margin: '0 0 12px 0' }}>
              <code style={{ color: '#18181a' }}>predictFrequency(deltaLambda: number): number</code>
              <br />
              Brain oscillation frequency from spectral gap (Hz).
            </p>
            <p style={{ margin: '0 0 12px 0' }}>
              <code style={{ color: '#18181a' }}>predictConfidence(deltaLambda: number): number</code>
              <br />
              Analysis confidence score [0, 1].
            </p>
            <p style={{ margin: '0 0 12px 0' }}>
              <code style={{ color: '#18181a' }}>spectralGap(eigenvalues: number[]): number</code>
              <br />
              Structure clarity measure (λ₁ - λ₂).
            </p>
            <p style={{ margin: 0 }}>
              <code style={{ color: '#18181a' }}>analyze(matrix: number[][]): SpectralAnalysis</code>
              <br />
              Full pipeline: eigenvalues → frequency → confidence.
            </p>
          </div>
        </div>

        {/* Implementation Notes */}
        <div style={{ background: 'white', padding: 40, borderRadius: 8, border: '1px solid #e5e5e0', marginBottom: 40 }}>
          <h2 style={{ fontSize: 18, fontWeight: 600, color: '#18181a', marginBottom: 24 }}>Implementation</h2>

          <ul style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.8, paddingLeft: 20 }}>
            <li style={{ marginBottom: 12 }}>
              <strong>Power Iteration</strong> — Efficient eigenvalue computation that works in constrained environments (Cloudflare Workers, browsers)
            </li>
            <li style={{ marginBottom: 12 }}>
              <strong>Deflation Method</strong> — Extract second eigenvalue via matrix deflation, identical to dense solvers
            </li>
            <li style={{ marginBottom: 12 }}>
              <strong>Convergence</strong> — 20 iterations typically sufficient; adaptive tolerance (1e-6)
            </li>
            <li style={{ marginBottom: 12 }}>
              <strong>Numerical Stability</strong> — Clamping and normalization prevent overflow/underflow
            </li>
            <li>
              <strong>Cross-Platform</strong> — Identical TypeScript implementation used in Workers, browsers, Node.js, Python (via porting)
            </li>
          </ul>
        </div>

        {/* Deployment */}
        <div style={{ background: 'white', padding: 40, borderRadius: 8, border: '1px solid #e5e5e0', marginBottom: 40 }}>
          <h2 style={{ fontSize: 18, fontWeight: 600, color: '#18181a', marginBottom: 24 }}>Deployment</h2>

          <div style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.8 }}>
            <p style={{ margin: '0 0 12px 0' }}>
              <strong>Live endpoint:</strong> <code style={{ color: '#18181a' }}>https://phronesis.world/api/spectral/analyze</code>
            </p>
            <p style={{ margin: '0 0 12px 0' }}>
              <strong>Cloudflare Worker:</strong> Uses spectral-math on edge for &lt;50ms analysis
            </p>
            <p style={{ margin: '0 0 12px 0' }}>
              <strong>React Component:</strong> SpectralAnalyzer (Know, Learn, Connect, Reflect modes)
            </p>
            <p style={{ margin: 0 }}>
              <strong>Python Research:</strong> Import spectral_math for training, analysis, hyperparameter tuning
            </p>
          </div>
        </div>

        {/* Footer */}
        <div style={{ background: '#2563eb08', padding: 40, borderRadius: 8, border: '1px solid #2563eb20', textAlign: 'center' }}>
          <p style={{ fontSize: 13, color: '#6b6b64', fontStyle: 'italic', margin: 0 }}>
            Spectral Grammar measures language clarity as brain oscillation.
            <br />
            Same math across all platforms. Open, transparent, universal.
          </p>
        </div>
      </div>
    </div>
  )
}
