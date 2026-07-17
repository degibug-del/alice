'use client'
import { useEffect, useState } from 'react'

// geochembio — true or myth? the same shapes keep showing up across geology,
// chemistry, and biology. some of the popular stories about why are real; some
// are myths that just sound plausible. ten rounds, no math required — just a
// guess and an honest correction. sources at the end. browser-only, keeps nothing.

type Round = { claim: string; domain: 'geo' | 'chem' | 'bio' | 'geo/chem'; answer: boolean; explain: string }

const ROUNDS: Round[] = [
  { claim: "Honeybee comb cells are hexagons because that shape uses the least wax for the storage space needed — and that's a proven mathematical fact.", domain: 'bio', answer: true, explain: "Real, and proven. It's the Honeycomb Conjecture: hexagons tile a plane into equal-area cells using less total wall than any other shape. Thomas Hales proved it in 1999." },
  { claim: "Bees build round cells first, and body heat simply melts the wax into hexagons on its own — like soap bubbles settling.", domain: 'bio', answer: true, explain: "Truer than the tidy 'bees engineer perfect hexagons' story — and genuinely contested. Cells really do start circular: the bees' body heat softens the wax toward a near-liquid state at the triple junctions where three cells meet, and surface tension pulls the circles into hexagons — the soap-bubble mechanism, real and published (Pirk 2004; Karihaloo 2013). The one overstatement is 'on its own': the bees generate that heat and work the wax, and a 2016 study argues they actively shape it too. Round-start-and-flow: real. Fully hands-off: not quite." },
  { claim: "Every basalt column at the Giant's Causeway has exactly six sides.", domain: 'geo', answer: false, explain: "Six is the most common count, but real columns commonly run 4 to 8 sides. Hexagon is the statistically favored outcome of cooling stress, not an exceptionless rule." },
  { claim: "Basalt columns crack into hexagons for a reason close to why honeycomb cells are hexagons — both settle toward the same 120° angle.", domain: 'geo', answer: true, explain: "As lava cools and contracts, cracks first form near 90° then reorganize toward 120° — the angle that most evenly relieves the stress. Same angle, completely different material and cause." },
  { claim: "A nautilus shell's spiral grows at the golden ratio — 1.618 bigger with every turn.", domain: 'bio', answer: false, explain: "A famous claim, and wrong. Real measurements average closer to 1.3 per whorl — nearer 4:3 than to φ. The golden-ratio version comes mostly from popular writing, not from measuring shells." },
  { claim: "A nautilus shell really is a logarithmic spiral — each chamber is just a scaled-up copy of the one before it.", domain: 'bio', answer: true, explain: "This part holds up. The shape doesn't change as the animal grows, only the size — a genuine logarithmic spiral, just not one tuned to φ." },
  { claim: "Five-fold symmetry, like a starfish has, is mathematically impossible in any crystal — no exceptions.", domain: 'chem', answer: false, explain: "True for ordinary periodic crystals — forbidden by the crystallographic restriction theorem. But not exceptionless: in 1982 Dan Shechtman found real quasicrystals with forbidden five-fold symmetry, work that won the 2011 Nobel Prize in Chemistry. One such mineral was later found occurring naturally, in a meteorite." },
  { claim: "Those branching, fern-like patterns sometimes stained into flat rock surfaces are fossilized plants.", domain: 'geo', answer: false, explain: "A classic mix-up. They're usually manganese oxide dendrites — mineral-rich water precipitating in branching patterns as it seeps through cracks, no biology involved. Real fossils preserve cell structure; these don't." },
  { claim: "Snowflakes tend toward six-fold symmetry because water molecules lock into a hexagonal lattice when they freeze.", domain: 'chem', answer: true, explain: "Correct — the underlying ice lattice is hexagonal, which is why the branching arms fan out in six directions. The exact branch shape is separately controlled by temperature and humidity as the crystal falls (mapped by physicist Kenneth Libbrecht, building on Ukichiro Nakaya's 1930s work)." },
  { claim: "Blood vessels and tree branches split according to the same underlying 'minimum energy' math rule.", domain: 'bio', answer: true, explain: "Real. Murray's Law (1926) shows branching that balances the cost of pumping fluid against the cost of maintaining the vessel — the same optimization shows up in lungs, insect airways, and plant veins." },
]

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, padding: '22px 24px' }
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />
const MONO = 'var(--font-mono), monospace'

const domainColor: Record<string, string> = { geo: '#8a5a1e', chem: '#2f5aa8', bio: '#3f8a2e', 'geo/chem': '#6f4f8a' }

function shuffled(rounds: Round[]): Round[] {
  const a = rounds.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export default function Geochembio() {
  const [order, setOrder] = useState<Round[]>(ROUNDS)
  const [i, setI] = useState(0)
  const [score, setScore] = useState(0)
  const [picked, setPicked] = useState<boolean | null>(null)
  const [done, setDone] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => { setOrder(shuffled(ROUNDS)) }, [])

  const round = order[i]

  const pick = (guess: boolean) => {
    if (picked !== null) return
    setPicked(guess)
    if (guess === round.answer) setScore(s => s + 1)
  }

  const next = () => {
    if (i + 1 >= order.length) { setDone(true); return }
    setI(i + 1)
    setPicked(null)
  }

  const restart = () => { setOrder(shuffled(ROUNDS)); setI(0); setScore(0); setPicked(null); setDone(false); setCopied(false) }

  const share = () => {
    navigator.clipboard.writeText(`geochembio ${score}/${order.length} — phronesis.world/field/geochembio`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  useEffect(() => {
    if (done) return
    const onKey = (e: KeyboardEvent) => {
      if (picked === null) {
        if (e.key === 't' || e.key === 'T' || e.key === 'ArrowLeft') pick(true)
        else if (e.key === 'm' || e.key === 'M' || e.key === 'ArrowRight') pick(false)
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        next()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [done, picked, i, order])

  const btn: React.CSSProperties = { padding: '11px 22px', borderRadius: 10, border: '1px solid rgba(24,24,26,0.14)', background: 'rgba(255,255,255,0.6)', fontSize: 15, color: '#18181a', cursor: 'pointer', fontFamily: MONO, fontWeight: 600 }
  const ghostBtn: React.CSSProperties = { padding: '9px 18px', borderRadius: 10, border: '1px solid rgba(24,24,26,0.14)', background: 'rgba(255,255,255,0.6)', color: '#18181a', fontSize: 14, cursor: 'pointer', fontFamily: MONO }

  return (
    <div className="max-w-2xl mx-auto space-y-7" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>// instruments · geochembio</p>
        <h1 style={{ ...H, fontSize: 36, lineHeight: 1.05 }}>geochembio</h1>
        <p style={{ fontSize: 16, lineHeight: 1.55, color: '#52524c' }}>True or myth? The same shapes keep showing up across geology, chemistry, and biology — hexagons, spirals, branches, symmetry. Some of the popular stories about why are real. Some just sound plausible.</p>
        {RULE}
      </header>

      <section style={PANEL} className="space-y-4">
        {!done ? (
          <>
            <div className="flex items-center justify-between">
              <span style={{ fontFamily: MONO, fontSize: 12.5, color: '#6b6b64' }}>round {i + 1} / {order.length}</span>
              <span style={{ fontFamily: MONO, fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: domainColor[round.domain], border: `1px solid ${domainColor[round.domain]}`, borderRadius: 999, padding: '3px 10px' }}>{round.domain}</span>
            </div>

            <p style={{ ...H, fontSize: 20, lineHeight: 1.4, margin: 0 }}>{round.claim}</p>

            {picked === null ? (
              <div className="flex justify-center gap-3">
                <button style={btn} onClick={() => pick(true)}>true</button>
                <button style={btn} onClick={() => pick(false)}>myth</button>
              </div>
            ) : (
              <div className="space-y-3">
                <p style={{ ...H, fontSize: 18, color: picked === round.answer ? '#3a8a3a' : '#9a3a2a' }}>
                  {picked === round.answer ? 'right — ' : 'not quite — '}{round.answer ? 'true.' : 'myth.'}
                </p>
                <p style={{ fontSize: 14, lineHeight: 1.6, color: '#3a3a36', margin: 0 }}>{round.explain}</p>
                <div style={{ textAlign: 'center' }}>
                  <button style={ghostBtn} onClick={next}>{i + 1 >= order.length ? 'see your score →' : 'next →'}</button>
                </div>
                <p style={{ fontSize: 11.5, color: '#6b6b64', margin: 0, textAlign: 'center' }}>t / m or ← / → to pick · enter or space for next</p>
              </div>
            )}
          </>
        ) : (
          <div className="space-y-3" style={{ textAlign: 'center' }}>
            <p style={{ ...H, fontSize: 26 }}>{score} / {order.length}</p>
            <p style={{ fontSize: 14, color: '#6b6b64', margin: 0 }}>the same geometry, arrived at by very different means — proven math, cooling rock, quantum bonding, active construction. worth noticing which ones surprised you.</p>
            <div className="flex justify-center gap-2">
              <button style={ghostBtn} onClick={restart}>play again →</button>
              <button style={ghostBtn} onClick={share}>{copied ? 'copied ✓' : 'copy result'}</button>
            </div>
          </div>
        )}
      </section>

      <section className="space-y-2" style={{ fontSize: 13.5, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// sources</p>
        <p style={{ margin: 0 }}>Hales, "The Honeycomb Conjecture" (1999) · on the round-to-hexagon debate: Pirk et al., "Honeybee combs: construction through a liquid equilibrium process?" (2004) and Karihaloo, Zhang &amp; Wang, "How the circular cells transform into rounded hexagons," J. R. Soc. Interface (2013) for the wax-flow view, vs. "The hexagonal shape of honeycomb cells depends on the construction behavior of bees," Scientific Reports (2016) for the active-construction view · standard columnar-jointing geology (Giant's Causeway) · nautilus growth-ratio measurements (Smithsonian specimens; see also "MythBusters: The Golden Ratio Around Us," HKUST) · Shechtman et al., quasicrystal discovery, Physical Review Letters (1984); 2011 Nobel Prize in Chemistry · manganese oxide dendrites as pseudofossils (standard mineralogy) · Libbrecht, "The Formation of Snow Crystals," American Scientist (2007), building on Nakaya (1930s) · Murray, "The Physiological Principle of Minimum Work," PNAS (1926).</p>
      </section>
    </div>
  )
}
