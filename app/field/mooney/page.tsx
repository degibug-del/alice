'use client'
import { useEffect, useRef, useState, useCallback } from 'react'

// the mooney — perceptual hysteresis, touchable. A recognizable glyph is rendered
// to an offscreen canvas, grayscaled, box-blurred a few passes, then hard-thresholded
// to black and white. Cold, the two-tone reads as abstract blobs. After the source
// is shown once, the same two-tone is obvious — and stays obvious. That lock is the
// point: Mooney closure / perceptual hysteresis (Mooney 1957). All client-side,
// glyph rendered with the system font. Zero network, zero storage, no assets.

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '20px 22px' }
const MONO = 'var(--font-mono), monospace'
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />

const S = 320          // display size in CSS px
const R = 3            // hidden-canvas supersample factor
const W = S * R        // working resolution

type Glyph = { emoji: string; name: string; draw: (ctx: CanvasRenderingContext2D) => void }

// A procedural silhouette fallback per glyph, used when the emoji renders as an empty
// box (no color glyph in the system font). Simple high-contrast canvas paths.
const GLYPHS: Glyph[] = [
  {
    emoji: '\u{1F415}', name: 'a dog',
    draw: (c) => { // head + snout + two ears
      c.beginPath(); c.ellipse(W * 0.5, W * 0.56, W * 0.26, W * 0.24, 0, 0, Math.PI * 2); c.fill()
      c.beginPath(); c.ellipse(W * 0.5, W * 0.74, W * 0.14, W * 0.16, 0, 0, Math.PI * 2); c.fill()
      c.beginPath(); c.moveTo(W * 0.30, W * 0.36); c.lineTo(W * 0.20, W * 0.16); c.lineTo(W * 0.40, W * 0.34); c.closePath(); c.fill()
      c.beginPath(); c.moveTo(W * 0.70, W * 0.36); c.lineTo(W * 0.80, W * 0.16); c.lineTo(W * 0.60, W * 0.34); c.closePath(); c.fill()
    },
  },
  {
    emoji: '\u{1F408}', name: 'a cat',
    draw: (c) => { // round head + two tall triangular ears
      c.beginPath(); c.ellipse(W * 0.5, W * 0.58, W * 0.25, W * 0.24, 0, 0, Math.PI * 2); c.fill()
      c.beginPath(); c.moveTo(W * 0.30, W * 0.40); c.lineTo(W * 0.24, W * 0.14); c.lineTo(W * 0.46, W * 0.34); c.closePath(); c.fill()
      c.beginPath(); c.moveTo(W * 0.70, W * 0.40); c.lineTo(W * 0.76, W * 0.14); c.lineTo(W * 0.54, W * 0.34); c.closePath(); c.fill()
    },
  },
  {
    emoji: '\u{1F44B}', name: 'a hand',
    draw: (c) => { // palm + four fingers + thumb
      c.beginPath(); c.roundRect(W * 0.34, W * 0.44, W * 0.32, W * 0.34, W * 0.10); c.fill()
      for (let i = 0; i < 4; i++) {
        const x = W * (0.36 + i * 0.083)
        c.beginPath(); c.roundRect(x, W * 0.18, W * 0.058, W * 0.30, W * 0.03); c.fill()
      }
      c.save(); c.translate(W * 0.30, W * 0.54); c.rotate(-0.6)
      c.beginPath(); c.roundRect(0, 0, W * 0.055, W * 0.22, W * 0.03); c.fill(); c.restore()
    },
  },
  {
    emoji: '\u{1F642}', name: 'a face',
    draw: (c) => { // circle head + two eyes + curved mouth
      c.beginPath(); c.arc(W * 0.5, W * 0.5, W * 0.30, 0, Math.PI * 2); c.fill()
      c.save(); c.globalCompositeOperation = 'destination-out'
      c.beginPath(); c.arc(W * 0.40, W * 0.44, W * 0.035, 0, Math.PI * 2); c.fill()
      c.beginPath(); c.arc(W * 0.60, W * 0.44, W * 0.035, 0, Math.PI * 2); c.fill()
      c.lineWidth = W * 0.03; c.strokeStyle = '#000'
      c.beginPath(); c.arc(W * 0.5, W * 0.52, W * 0.14, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke()
      c.restore()
    },
  },
  {
    emoji: '\u{1F41F}', name: 'a fish',
    draw: (c) => { // body ellipse + tail triangle
      c.beginPath(); c.ellipse(W * 0.46, W * 0.5, W * 0.28, W * 0.17, 0, 0, Math.PI * 2); c.fill()
      c.beginPath(); c.moveTo(W * 0.70, W * 0.5); c.lineTo(W * 0.90, W * 0.34); c.lineTo(W * 0.90, W * 0.66); c.closePath(); c.fill()
    },
  },
  {
    emoji: '\u{1F344}', name: 'a mushroom',
    draw: (c) => { // cap + stem
      c.beginPath(); c.arc(W * 0.5, W * 0.46, W * 0.30, Math.PI, 0); c.fill()
      c.beginPath(); c.roundRect(W * 0.40, W * 0.46, W * 0.20, W * 0.30, W * 0.05); c.fill()
    },
  },
]

// Render a glyph sharply to an offscreen canvas. Tries the emoji first; if its drawn
// pixels look empty (a tofu box or nothing), falls back to the procedural silhouette.
function drawSource(useEmoji: boolean, g: Glyph): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null
  const cv = document.createElement('canvas')
  cv.width = W; cv.height = W
  const ctx = cv.getContext('2d', { willReadFrequently: true })
  if (!ctx) return null
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, W)
  ctx.fillStyle = '#111111'

  if (useEmoji) {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.font = `${Math.floor(W * 0.72)}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`
    ctx.fillText(g.emoji, W / 2, W / 2)
    if (!looksEmpty(ctx)) return cv
    // wipe and fall through to procedural
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, W); ctx.fillStyle = '#111111'
  }
  g.draw(ctx)
  return cv
}

// True if the central region has almost no ink — an emoji that rendered as empty/box.
function looksEmpty(ctx: CanvasRenderingContext2D): boolean {
  const x0 = Math.floor(W * 0.2), y0 = Math.floor(W * 0.2), s = Math.floor(W * 0.6)
  const d = ctx.getImageData(x0, y0, s, s).data
  let ink = 0
  for (let i = 0; i < d.length; i += 4) {
    // count pixels meaningfully darker than the white background
    if (d[i] < 200 || d[i + 3] < 200) ink++
  }
  return ink < (s * s) * 0.01
}

// Grayscale → several box-blur passes → hard threshold to pure black/white.
// The mooney pipeline. Returns an ImageData at working resolution.
function toMooney(src: HTMLCanvasElement): ImageData | null {
  const ctx = src.getContext('2d')
  if (!ctx) return null
  const img = ctx.getImageData(0, 0, W, W)
  const px = img.data
  const gray = new Float32Array(W * W)
  for (let i = 0, j = 0; i < px.length; i += 4, j++) {
    gray[j] = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]
  }
  boxBlur(gray, W, W, Math.max(4, Math.round(W * 0.045)))
  boxBlur(gray, W, W, Math.max(4, Math.round(W * 0.045)))
  boxBlur(gray, W, W, Math.max(4, Math.round(W * 0.045)))
  const out = new ImageData(W, W)
  const o = out.data
  for (let j = 0, i = 0; j < gray.length; j++, i += 4) {
    const v = gray[j] < 148 ? 0 : 255
    o[i] = v; o[i + 1] = v; o[i + 2] = v; o[i + 3] = 255
  }
  return out
}

// Separable box blur, in place, radius r. Two passes (horizontal, vertical).
function boxBlur(buf: Float32Array, w: number, h: number, r: number) {
  const tmp = new Float32Array(buf.length)
  const norm = 1 / (2 * r + 1)
  for (let y = 0; y < h; y++) {
    let acc = 0
    const row = y * w
    for (let k = -r; k <= r; k++) acc += buf[row + clamp(k, 0, w - 1)]
    for (let x = 0; x < w; x++) {
      tmp[row + x] = acc * norm
      const add = buf[row + clamp(x + r + 1, 0, w - 1)]
      const sub = buf[row + clamp(x - r, 0, w - 1)]
      acc += add - sub
    }
  }
  for (let x = 0; x < w; x++) {
    let acc = 0
    for (let k = -r; k <= r; k++) acc += tmp[clamp(k, 0, h - 1) * w + x]
    for (let y = 0; y < h; y++) {
      buf[y * w + x] = acc * norm
      const add = tmp[clamp(y + r + 1, 0, h - 1) * w + x]
      const sub = tmp[clamp(y - r, 0, h - 1) * w + x]
      acc += add - sub
    }
  }
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v
}

type State = 'mooney' | 'reveal'

export default function Mooney() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const srcRef = useRef<HTMLCanvasElement | null>(null)
  const mooneyRef = useRef<ImageData | null>(null)
  const [idx, setIdx] = useState(0)
  const [state, setState] = useState<State>('mooney')
  const [seen, setSeen] = useState(false) // has the source been revealed at least once
  const [ready, setReady] = useState(false)

  const glyph = GLYPHS[idx]
  const dpr = typeof window !== 'undefined' ? Math.min(2, window.devicePixelRatio || 1) : 1

  // Build the source + mooney for the current glyph. Runs client-side only.
  useEffect(() => {
    setReady(false)
    const src = drawSource(true, glyph)
    if (!src) return
    srcRef.current = src
    mooneyRef.current = toMooney(src)
    setReady(true)
    return () => { srcRef.current = null; mooneyRef.current = null }
  }, [idx, glyph])

  // Paint the visible canvas whenever the state or the built data changes.
  const paint = useCallback(() => {
    const cv = canvasRef.current
    if (!cv) return
    const ctx = cv.getContext('2d')
    if (!ctx) return
    // Backing store is S*dpr; scale so S-sized destination rects fill it.
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.imageSmoothingEnabled = true
    ctx.clearRect(0, 0, S, S)
    if (state === 'reveal') {
      if (srcRef.current) ctx.drawImage(srcRef.current, 0, 0, W, W, 0, 0, S, S)
    } else {
      const m = mooneyRef.current
      if (m) {
        // draw the working-res mooney onto an offscreen, then scale down to display
        const off = document.createElement('canvas')
        off.width = W; off.height = W
        const octx = off.getContext('2d')
        if (octx) { octx.putImageData(m, 0, 0); ctx.drawImage(off, 0, 0, W, W, 0, 0, S, S) }
      }
    }
  }, [state, dpr])

  useEffect(() => { if (ready) paint() }, [ready, state, paint])

  const toggle = () => {
    if (state === 'mooney') { setState('reveal'); setSeen(true) }
    else setState('mooney')
  }

  const another = () => {
    setState('mooney'); setSeen(false)
    setIdx((i) => (i + 1) % GLYPHS.length)
  }

  const btnPrimary: React.CSSProperties = { border: 'none', borderRadius: 11, padding: '11px 22px', fontSize: 15, fontFamily: MONO, color: '#fcfcfa', background: '#18181a', cursor: 'pointer' }
  const btnGhost: React.CSSProperties = { border: '1px solid rgba(24,24,26,0.14)', borderRadius: 11, padding: '10px 18px', fontSize: 14, fontFamily: MONO, color: '#18181a', background: 'rgba(255,255,255,0.6)', cursor: 'pointer' }

  const toggleLabel = state === 'reveal' ? 'back to mooney' : (seen ? 'show source' : 'reveal source')

  return (
    <div className="max-w-2xl mx-auto space-y-6" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>// instruments · the mooney</p>
        <h1 style={{ ...H, fontSize: 36, lineHeight: 1.05 }}>the mooney</h1>
        <p style={{ fontSize: 16, lineHeight: 1.55, color: '#52524c' }}>A two-tone image you cannot parse cold becomes obvious once its source is shown — and then you cannot un-see it. The image below is one glyph, grayscaled, blurred, and hard-thresholded to black and white. Read it first. Then reveal.</p>
        {RULE}
      </header>

      <section style={PANEL} className="space-y-4">
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <canvas
            ref={canvasRef}
            width={Math.round(S * dpr)}
            height={Math.round(S * dpr)}
            role="img"
            aria-label={state === 'reveal' ? `the source: ${glyph.name}` : 'a two-tone image, black and white blobs'}
            onClick={toggle}
            style={{ width: S, height: S, maxWidth: '100%', display: 'block', borderRadius: 12, border: '1px solid rgba(24,24,26,0.12)', background: '#fff', cursor: 'pointer', imageRendering: 'auto' }}
          />
        </div>

        <div className="flex items-center gap-3 flex-wrap" style={{ justifyContent: 'center' }}>
          <button onClick={toggle} style={btnPrimary}>{toggleLabel} →</button>
          <button onClick={another} style={btnGhost}>try another</button>
        </div>

        <p style={{ ...LABEL, fontSize: 10, textAlign: 'center' }}>
          {state === 'reveal' ? `the source · ${glyph.name}` : (seen ? 'the same two-tone · now obvious' : 'the two-tone · name it if you can')}
        </p>
      </section>

      <section style={{ ...PANEL, borderColor: 'rgba(58,111,190,0.3)' }} className="space-y-2">
        <p style={{ ...LABEL, color: '#3a6fbe' }}>// the readout</p>
        <p style={{ fontSize: 15, lineHeight: 1.6, color: '#26302f', margin: 0 }}>Before the reveal, the two-tone reads as blobs. After it, the same image is obvious — and stays obvious. That lock is the point.</p>
      </section>

      <section className="space-y-2" style={{ fontSize: 13.5, color: '#52524c', lineHeight: 1.65 }}>
        <p style={LABEL}>// what this is</p>
        <p style={{ margin: 0 }}>This is Mooney closure, a case of perceptual hysteresis (Mooney 1957). A degraded two-tone image is hard to recognize cold; once vision resolves it, it stays resolved — the same input now looks obvious, and reverting is difficult. The change in how you see runs one way. The effect here is milder than lab Mooney faces because the source is a rendered glyph, not a photograph — a glyph is more regular and easier to resolve, so the cold state is weaker. It stands as the perceptual case of &ldquo;you cannot un-know&rdquo;: a small, one-way shift in seeing.</p>
      </section>

      <section className="space-y-2" style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// the proposal, and its limit</p>
        <p style={{ margin: 0 }}>The broader claim — that knowledge relocates the ground state, so knowing is an irreversible displacement — is a proposal, argued in the paper, clearly its own reading. The demonstration here is narrow and true: one perceptual lock, one glyph, one reveal. It shows the perceptual case, not the general one. Mooney closure is an established result; nothing here is original to it. Kin to encapsulation — some knowledge is walled off and does not leak into perception, which is the other half of the picture.</p>
      </section>

      <section className="space-y-2" style={{ fontSize: 13, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// kin</p>
        <p style={{ margin: 0 }}>
          <a href="/papers/knowledge-irreversible" style={{ borderBottom: '1px solid #6b6b64' }}>knowledge is irreversible</a> — the proposal ·{' '}
          <a href="/papers/perception-minus" style={{ borderBottom: '1px solid #6b6b64' }}>perception minus</a> — encapsulation, the other half
        </p>
      </section>

      <section className="space-y-1" style={{ fontSize: 12, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// cite</p>
        <p style={{ margin: 0 }}>Mooney, C. M. (1957). Age in the development of closure ability in children. <i>Canadian Journal of Psychology</i>, 11(4), 219&ndash;226.</p>
      </section>

      <p style={{ fontSize: 12, color: '#6b6b64', margin: 0 }}>Runs entirely in the browser. The glyph is drawn with the system font; the mooney is made on-device. Nothing is sent, nothing is stored.</p>
    </div>
  )
}
