'use client'
import { useEffect, useRef, useState } from 'react'

// psychedelics and plasticity — a ~10-min screening narrated by phronesis ai
// over a network that loosens (coherence drops, like circle's coupling lowered) and regrows.
// honest, cited, harm-reduction throughout. it is a toy that explains; it treats nobody.
// browser-only; optional voice via Web Speech. keeps nothing.

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.38)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, boxShadow: '0 8px 40px rgba(24,24,26,0.06)', padding: '18px 20px' }
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />
const MONO = 'var(--font-mono), monospace'

type Sec = { t: string; clock: string; dur: number; text: string; order: number; growth: number; reopen: number }
const SECTIONS: Sec[] = [
  { t: 'this network is you', clock: '0:00', dur: 70, order: 0.9, growth: 0, reopen: 0,
    text: "your brain is a network of links. the ones you use get stronger; the ones you don't get pruned. that's the network — learning, made physical. it's hebbian: cells that fire together, wire together. it's how a child soaks up a language, and why it's harder later. everything here turns on one honest claim — in animals, psychedelics briefly loosen this network and spur it to regrow, then it resettles. this is neuroscience, not advice, and not encouragement. i'll hold that line the whole way." },
  { t: 'what grows back', clock: '1:10', dur: 105, order: 0.85, growth: 0.65, reopen: 0,
    text: "olson's lab named these molecules psychoplastogens — small molecules that quickly grow new structure. ly and colleagues, 2018: lsd, dmt and others grew more branches, more spines, more synapses in cortical neurons. and the new spines weren't just shape — they carried current, electrically alive. the path ran through the 5-ht2a receptor and a bdnf–trkb–mtor cascade; block any of it and the growth stops. shao, 2021, watched it live in a mouse brain: one dose of psilocybin, about a ten percent rise in spine density in the frontal cortex — formed within a day, and still there a month later." },
  { t: 'the receptor underneath', clock: '2:55', dur: 65, order: 0.8, growth: 0.55, reopen: 0,
    text: "castrén's group, 2023, found that lsd and psilocin bind trkb — the receptor for bdnf — directly, and about a thousand times more tightly than a typical antidepressant. in mice, the regrowth needed that trkb binding and the brain's own bdnf, and didn't need 5-ht2a at all. the trip-like behavior was the opposite: it needed 5-ht2a, not trkb. a hint that the regrowth and the trip may be partly separable. and to say it straight: this is mice. it tells us a mechanism, not what happens in a person." },
  { t: 'loosening the network', clock: '4:00', dur: 90, order: 0.18, growth: 0.4, reopen: 0,
    text: "carhart-harris's entropic brain: psychedelics raise the entropy of spontaneous activity — more disorder, mirrored by richer experience. the adult brain usually sits just below the edge, tightly ordered; the drug nudges it back toward the border between order and noise. in humans, 2012, psilocybin during a brain scan showed only decreases in flow — strongest in the hubs, the posterior cingulate and prefrontal cortex. the bigger the drop in those hubs, the more intense it felt. this is the loosening — but measured at the coarse scale of blood flow, not single synapses." },
  { t: 'relaxed priors', clock: '5:30', dur: 75, order: 0.12, growth: 0.3, reopen: 0,
    text: "rebus — relaxed beliefs under psychedelics, carhart-harris and friston, 2019. the drugs loosen the grip of your highest-level priors, your strongest assumptions, letting the world's signal flow back up. their metaphor is annealing: heat the system soft so it can leave the grooves it's stuck in, then let it cool. the hope is that overweighted beliefs — in depression, in addiction — can be revised. that's a hypothesis, not a settled result. the cleanest meaning of loosening the network: not erasing what you know — briefly holding it less tightly." },
  { t: 'the window reopens', clock: '6:45', dur: 90, order: 0.4, growth: 0.5, reopen: 1,
    text: "critical periods are windows when the network learns easily, then close. dölen's lab, 2019: one dose of mdma reopened the closed window for social-reward learning in mice — needing oxytocin, and the right setting: given with others, not alone. 2023: it's shared. ketamine, psilocybin, lsd, mdma, ibogaine all reopened that window. and the striking part — how long it stayed open tracked how long the drug lasts: ketamine about two days, psilocybin and mdma about two weeks, lsd three, ibogaine four or more. they called it a possible master key. all of it, in mice." },
  { t: 'it resettles — the honest ledger', clock: '8:15', dur: 80, order: 0.72, growth: 0.35, reopen: 0,
    text: "the window closes. the network resettles. what changed while it was open is what stays — which is exactly why set, setting, and what you do in there matter. now the honest gap: the regrowth is robust in animals and cells, even shared across species — but as of these reviews, no one had directly imaged this spine growth in a living human. the human evidence is coarse proxies, and contested: the leading head-to-head trial, 2021, found psilocybin no better than an ssri on its main measure. i'm not telling you to do anything. this is plasticity, explained — and the map is still mostly drawn in mice." },
  { t: 'before you go — risks & law', clock: '9:35', dur: 40, order: 0.82, growth: 0.2, reopen: 0,
    text: "no classic psychedelic is approved for any psychiatric condition; psilocybin for depression is still investigational, and mdma therapy was rejected — the fda sent lykos a complete response letter in august 2024. real risks: a personal or family history of psychosis or bipolar is a recognized contraindication — these can trigger a manic switch. hppd, lasting visual changes, is rare but real; there are serotonin and heart cautions worth screening. legally, psilocybin, lsd, mdma and dmt are schedule i; oregon and colorado have supervised or decriminalized frameworks, not retail legality, and it varies. this was education and harm reduction — not advice, not encouragement. talk to a clinician, and know your jurisdiction." },
]

const SOURCES = "Ly et al. 2018, Cell Reports · Shao et al. 2021, Neuron · Moliner/Castrén et al. 2023, Nature Neuroscience · Carhart-Harris 2014 (entropic brain) · Carhart-Harris & Friston 2019 (REBUS) · Carhart-Harris et al. 2012, PNAS · Nardou & Dölen 2019/2023, Nature · Carhart-Harris et al. 2021, NEJM · FDA CRL to Lykos, Aug 2024."

const N = 64, W = 520, Hh = 300
const TAU = Math.PI * 2

export default function PsychPlasticity() {
  const cv = useRef<HTMLCanvasElement | null>(null)
  const [idx, setIdx] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [voice, setVoice] = useState(false)
  const [prog, setProg] = useState(0)
  const idxR = useRef(0), playR = useRef(false), voiceR = useRef(false)
  const cur = useRef({ order: 0.9, growth: 0, reopen: 0 })
  const elapsed = useRef(0)
  const nodes = useRef<{ x0: number; y0: number; a: number }[]>([])

  useEffect(() => { idxR.current = idx; elapsed.current = 0; setProg(0); speak() /* eslint-disable-next-line */ }, [idx])
  useEffect(() => { playR.current = playing; if (playing) speak() }, [playing]) // eslint-disable-line
  useEffect(() => { voiceR.current = voice; if (!voice) try { window.speechSynthesis?.cancel() } catch {} }, [voice])

  const speak = () => {
    if (!voiceR.current || !playR.current) return
    try {
      const sy = window.speechSynthesis; if (!sy) return
      sy.cancel()
      const u = new SpeechSynthesisUtterance(SECTIONS[idxR.current].text)
      u.rate = 0.96; u.pitch = 1.0
      sy.speak(u)
    } catch {}
  }

  useEffect(() => {
    const el = cv.current!; const ctx = el.getContext('2d')!
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    el.width = W * dpr; el.height = Hh * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const ns: { x0: number; y0: number; a: number }[] = []
    for (let i = 0; i < N; i++) ns.push({ x0: 40 + Math.random() * (W - 80), y0: 30 + Math.random() * (Hh - 60), a: Math.random() * TAU })
    nodes.current = ns
    // links between nearby nodes
    const links: [number, number, number][] = []
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      const d = Math.hypot(ns[i].x0 - ns[j].x0, ns[i].y0 - ns[j].y0)
      if (d < 86) links.push([i, j, d])
    }
    let raf = 0, last = performance.now(), t = 0
    const loop = (now: number) => {
      let dt = (now - last) / 1000; last = now; dt = Math.min(0.05, dt); t += dt
      const S = SECTIONS[idxR.current]
      cur.current.order += (S.order - cur.current.order) * Math.min(1, dt * 1.6)
      cur.current.growth += (S.growth - cur.current.growth) * Math.min(1, dt * 1.6)
      cur.current.reopen += (S.reopen - cur.current.reopen) * Math.min(1, dt * 1.6)
      const { order, growth, reopen } = cur.current
      const jit = (1 - order) * 9
      ctx.clearRect(0, 0, W, Hh)
      // links
      for (const [i, j, d] of links) {
        const a = ns[i], b = ns[j]
        const ax = a.x0 + Math.cos(t * 1.3 + a.a) * jit, ay = a.y0 + Math.sin(t * 1.1 + a.a) * jit
        const bx = b.x0 + Math.cos(t * 1.3 + b.a) * jit, by = b.y0 + Math.sin(t * 1.1 + b.a) * jit
        const lit = 0.10 + order * 0.20
        ctx.strokeStyle = `rgba(58,111,190,${lit})`; ctx.lineWidth = 1
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke()
      }
      // grown spines — extra bright green links that bud with growth
      const gN = Math.floor(growth * links.length * 0.5)
      for (let k = 0; k < gN; k++) {
        const [i, j] = links[(k * 7) % links.length]
        const a = ns[i], b = ns[j]
        const pulse = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 3 + k))
        ctx.strokeStyle = `rgba(95,189,72,${0.5 * pulse})`; ctx.lineWidth = 1.8
        const ax = a.x0 + Math.cos(t * 1.3 + a.a) * jit, ay = a.y0 + Math.sin(t * 1.1 + a.a) * jit
        const bx = b.x0 + Math.cos(t * 1.3 + b.a) * jit, by = b.y0 + Math.sin(t * 1.1 + b.a) * jit
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke()
      }
      // reopened window — a glowing region
      if (reopen > 0.02) {
        const rx = W * 0.5, ry = Hh * 0.5, rad = 70
        ctx.fillStyle = `rgba(176,134,58,${0.12 * reopen})`
        ctx.beginPath(); ctx.arc(rx, ry, rad + Math.sin(t * 2) * 4, 0, TAU); ctx.fill()
        ctx.strokeStyle = `rgba(176,134,58,${0.5 * reopen})`; ctx.lineWidth = 1.5
        ctx.beginPath(); ctx.arc(rx, ry, rad + Math.sin(t * 2) * 4, 0, TAU); ctx.stroke()
      }
      // nodes
      for (const nd of ns) {
        const x = nd.x0 + Math.cos(t * 1.3 + nd.a) * jit, y = nd.y0 + Math.sin(t * 1.1 + nd.a) * jit
        ctx.fillStyle = `rgba(24,24,26,${0.35 + order * 0.4})`
        ctx.beginPath(); ctx.arc(x, y, 2.4, 0, TAU); ctx.fill()
      }
      // advance
      if (playR.current) {
        elapsed.current += dt
        const p = Math.min(1, elapsed.current / S.dur)
        if (Math.floor(t * 4) % 2 === 0) setProg(p)
        if (p >= 1) {
          if (idxR.current < SECTIONS.length - 1) setIdx(i => i + 1)
          else { playR.current = false; setPlaying(false) }
        }
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); try { window.speechSynthesis?.cancel() } catch {} }
  }, [])

  const S = SECTIONS[idx]
  const btn: React.CSSProperties = { padding: '7px 13px', borderRadius: 10, border: '1px solid rgba(24,24,26,0.14)', background: 'rgba(255,255,255,0.6)', fontSize: 13, color: '#18181a', cursor: 'pointer', fontFamily: MONO }

  return (
    <div className="max-w-2xl mx-auto space-y-7" style={{ color: '#3a3a36' }}>
      <header className="space-y-3">
        <p style={LABEL}>// the field · a screening</p>
        <h1 style={{ ...H, fontSize: 36, lineHeight: 1.05 }}>psychedelics and plasticity</h1>
        <p style={{ color: '#52524c', fontSize: 16, lineHeight: 1.55 }}>this network is your brain learning — strengthening what it uses, pruning what it doesn't. the honest claim: in animals, psychedelics briefly <i>loosen</i> that network and spur it to <i>regrow</i>, reopening windows that normally close, before it resettles. ~10 minutes, narrated by phronesis ai. watch the network loosen and grow as it goes.</p>
        <p style={{ fontSize: 12.5, color: '#9a3a2a', margin: 0, fontFamily: MONO }}>education + harm reduction. not medical advice, not encouragement. mostly evidence from mice.</p>
        {RULE}
      </header>

      <section style={PANEL} className="space-y-3">
        <canvas ref={cv} style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 12, background: 'rgba(252,252,250,0.5)', border: '1px solid rgba(24,24,26,0.06)' }} aria-label="a network that loosens and regrows through the screening" />

        <div>
          <div className="flex justify-between items-baseline" style={{ marginBottom: 4 }}>
            <span style={{ ...H, fontSize: 18 }}>{S.t}</span>
            <span style={{ fontFamily: MONO, fontSize: 11, color: '#6b6b64' }}>{S.clock} · {idx + 1}/{SECTIONS.length}</span>
          </div>
          <div style={{ height: 3, borderRadius: 3, background: 'rgba(24,24,26,0.08)', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${prog * 100}%`, background: '#3a6fbe', transition: 'width 0.2s' }} />
          </div>
        </div>

        <p style={{ fontSize: 15.5, lineHeight: 1.6, color: '#26302f', minHeight: 132, margin: 0 }}>{S.text}</p>

        <div className="flex flex-wrap items-center gap-2">
          <button style={btn} onClick={() => setIdx(i => Math.max(0, i - 1))} disabled={idx === 0}>← prev</button>
          <button style={{ ...btn, background: playing ? '#db3a2a' : '#18181a', color: '#fcfcfa', border: 'none' }} onClick={() => setPlaying(p => !p)}>{playing ? '❚❚ pause' : '▶ play'}</button>
          <button style={btn} onClick={() => setIdx(i => Math.min(SECTIONS.length - 1, i + 1))} disabled={idx === SECTIONS.length - 1}>next →</button>
          <button style={{ ...btn, background: voice ? '#5fbd48' : 'rgba(255,255,255,0.6)', color: voice ? '#fff' : '#18181a' }} onClick={() => setVoice(v => !v)} title="browser text-to-speech">{voice ? 'phronesis ai reading' : 'phronesis ai: read aloud'}</button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {SECTIONS.map((s, i) => (
            <button key={i} onClick={() => setIdx(i)} aria-label={s.t} title={s.t} style={{ width: 22, height: 7, borderRadius: 4, border: 'none', cursor: 'pointer', background: i === idx ? '#18181a' : i < idx ? '#9a9a90' : 'rgba(24,24,26,0.16)' }} />
          ))}
        </div>
        <p style={{ fontSize: 11.5, color: '#6b6b64', margin: 0 }}>blue = the network · green = new spines budding · amber = a reopened window. read-aloud uses your browser's voice; captions carry it either way.</p>
      </section>

      <section style={{ ...PANEL, borderColor: 'rgba(219,58,42,0.25)' }} className="space-y-2">
        <p style={LABEL}>// the honest ledger</p>
        <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14, color: '#52524c', lineHeight: 1.6 }}>
          <li>almost all the strong rewiring evidence — spine growth, reopened windows, the trip-length scaling — is in <b>mice and cells</b>. no one has directly imaged psychedelic-driven synapse growth in a living human.</li>
          <li>the human clinical evidence is promising but early and <b>contested</b> — the leading head-to-head trial (2021, NEJM) found psilocybin no better than an SSRI on its primary outcome.</li>
          <li>no classic psychedelic is FDA-approved for any psychiatric condition; MDMA-assisted therapy was rejected (FDA complete response letter to Lykos, Aug 2024).</li>
          <li>real risks: a personal or family history of psychosis or bipolar is a recognized contraindication (manic-switch risk); HPPD is rare but real; serotonergic and cardiac cautions exist.</li>
          <li>psilocybin, LSD, MDMA, DMT are federally <b>Schedule I</b>; state frameworks (Oregon, Colorado) are supervised/decriminalized, not retail-legal, and vary.</li>
          <li>this is education and harm reduction — <b>not advice, not encouragement</b>. if you're considering anything, talk to a qualified clinician and know your local law.</li>
        </ul>
      </section>

      <section className="space-y-2" style={{ fontSize: 12, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// sources</p>
        <p style={{ margin: 0 }}>{SOURCES}</p>
        <p style={{ margin: '4px 0 0' }}>kin to <a href="/field/magnets" style={{ borderBottom: '1px solid #6b6b64' }}>brain magnets</a> · <a href="/field/circle" style={{ borderBottom: '1px solid #6b6b64' }}>circle</a> (coupled oscillators — the same loosening).</p>
      </section>
    </div>
  )
}
