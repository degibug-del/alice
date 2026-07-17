'use client'
import { useEffect, useRef, useState } from 'react'

// the flowchart — build it with your own hands, then watch it run. add process and
// decision boxes, wire the branches (yes/no), hit run and a token walks the path you
// built, choosing at every fork. sequence + selection + iteration — proven sufficient
// for any computable process (Böhm–Jacopini, 1966). a small toy, not a turing machine:
// no unbounded memory, so it's a finite-state walk, honestly labeled as such.
// browser-only, keeps nothing.

type NType = 'process' | 'decision' | 'end'
type Node = { id: string; type: NType; label: string; x: number; y: number }
type Edge = { from: string; to: string; kind: 'seq' | 'yes' | 'no' }

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const PANEL: React.CSSProperties = { background: 'rgba(255,255,255,0.38)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 16, boxShadow: '0 8px 40px rgba(24,24,26,0.06)', padding: '18px 20px' }
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />
const MONO = 'var(--font-mono), monospace'

const YES = '#5fbd48', NO = '#db3a2a', SEQ = '#3a6fbe', INK = '#18181a'

const INIT_NODES: Node[] = [
  { id: 'start', type: 'process', label: 'start', x: 130, y: 36 },
  { id: 'd1', type: 'decision', label: 'did today go as planned?', x: 140, y: 150 },
  { id: 'e1', type: 'end', label: 'ground', x: 60, y: 292 },
  { id: 'p1', type: 'process', label: 'name what moved', x: 300, y: 292 },
  { id: 'e2', type: 'end', label: 'noted', x: 300, y: 404 },
]
const INIT_EDGES: Edge[] = [
  { from: 'start', to: 'd1', kind: 'seq' },
  { from: 'd1', to: 'e1', kind: 'yes' },
  { from: 'd1', to: 'p1', kind: 'no' },
  { from: 'p1', to: 'e2', kind: 'seq' },
]

const cap = (t: NType) => (t === 'decision' ? 2 : 1)
const defLabel = (t: NType) => (t === 'process' ? 'step' : t === 'decision' ? 'well?' : 'end')

// the shewhart / plan-do-study-act cycle — a real circular process, wired to loop
// back to its own start rather than terminate. loaded pre-arranged in a ring.
const ringPos = (i: number, n: number, cx: number, cy: number, r: number) => {
  const a = (i / n) * Math.PI * 2 - Math.PI / 2
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) }
}
const buildPDSA = (): { nodes: Node[]; edges: Edge[] } => {
  const labels = ['plan', 'do', 'study', 'act']
  const ids = ['start', 'n_do', 'n_study', 'n_act']
  const nodes = labels.map((label, i) => ({ id: ids[i], type: 'process' as NType, label, ...ringPos(i, 4, 300, 230, 150) }))
  const edges: Edge[] = [
    { from: 'start', to: 'n_do', kind: 'seq' },
    { from: 'n_do', to: 'n_study', kind: 'seq' },
    { from: 'n_study', to: 'n_act', kind: 'seq' },
    { from: 'n_act', to: 'start', kind: 'seq' },
  ]
  return { nodes, edges }
}

export default function Flowchart() {
  const [nodes, setNodes] = useState<Node[]>(INIT_NODES)
  const [edges, setEdges] = useState<Edge[]>(INIT_EDGES)
  const [mode, setMode] = useState<'edit' | 'connect'>('edit')
  const [connectFrom, setConnectFrom] = useState<string | null>(null)
  const [renaming, setRenaming] = useState<string | null>(null)
  const [renameVal, setRenameVal] = useState('')
  const [run, setRun] = useState<{ current: string; log: string[]; halted: boolean; awaiting: boolean; steps: number } | null>(null)
  const idc = useRef(2)
  const drag = useRef<{ id: string; startX: number; startY: number; ox: number; oy: number; moved: boolean } | null>(null)
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const maxY = Math.max(460, ...nodes.map(n => n.y + 90))

  const addNode = (t: NType) => {
    const last = nodes[nodes.length - 1]
    const y = last.y + 96, x = 120 + (nodes.length % 2) * 190
    const id = 'n' + idc.current++
    setNodes(p => [...p, { id, type: t, label: defLabel(t), x, y }])
  }

  const deleteNode = (id: string) => {
    if (id === 'start') return
    setNodes(p => p.filter(n => n.id !== id))
    setEdges(p => p.filter(e => e.from !== id && e.to !== id))
    setRenaming(null)
  }

  const toggleEdge = (from: string, to: string) => {
    if (from === to) return
    const src = nodes.find(n => n.id === from)
    if (!src || src.type === 'end') return
    const exists = edges.find(e => e.from === from && e.to === to)
    if (exists) { setEdges(p => p.filter(e => e !== exists)); return }
    const outCount = edges.filter(e => e.from === from).length
    if (outCount >= cap(src.type)) return
    const kind: Edge['kind'] = src.type === 'decision' ? (outCount === 0 ? 'yes' : 'no') : 'seq'
    setEdges(p => [...p, { from, to, kind }])
  }

  const onNodePointerDown = (e: React.PointerEvent, id: string) => {
    if (mode === 'connect') return
    const n = nodes.find(x => x.id === id)!
    drag.current = { id, startX: e.clientX, startY: e.clientY, ox: n.x, oy: n.y, moved: false }
  }
  const onWrapPointerMove = (e: React.PointerEvent) => {
    const d = drag.current; if (!d) return
    const dx = e.clientX - d.startX, dy = e.clientY - d.startY
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) d.moved = true
    if (d.moved) setNodes(p => p.map(n => n.id === d.id ? { ...n, x: Math.max(60, d.ox + dx), y: Math.max(30, d.oy + dy) } : n))
  }
  const onNodeClick = (id: string) => {
    const d = drag.current; drag.current = null
    if (mode === 'connect') {
      if (!connectFrom) { setConnectFrom(id); return }
      if (connectFrom === id) { setConnectFrom(null); return }
      toggleEdge(connectFrom, id)
      return
    }
    if (d && d.moved) return // was a drag, not a click
    const n = nodes.find(x => x.id === id)!
    setRenaming(id); setRenameVal(n.label)
  }
  const commitRename = () => {
    if (!renaming) return
    setNodes(p => p.map(n => n.id === renaming ? { ...n, label: renameVal.trim() || n.label } : n))
    setRenaming(null)
  }

  const center = (id: string) => { const n = nodes.find(x => x.id === id)!; return { x: n.x, y: n.y } }

  // --- run the chart ---
  const stepFrom = (id: string, log: string[], steps: number) => {
    if (steps > 40) { setRun({ current: id, log: [...log, '— stopped after 40 steps (looping).'], halted: true, awaiting: false, steps }); return }
    const n = nodes.find(x => x.id === id)!
    if (n.type === 'end') { setRun({ current: id, log: [...log, '■ halted.'], halted: true, awaiting: false, steps }); return }
    const outs = edges.filter(e => e.from === id)
    if (n.type === 'process') {
      if (!outs.length) { setRun({ current: id, log: [...log, '— dead end. nowhere wired.'], halted: true, awaiting: false, steps }); return }
      setRun({ current: id, log, halted: false, awaiting: false, steps })
      timer.current = setTimeout(() => {
        const to = outs[0].to, tn = nodes.find(x => x.id === to)!
        stepFrom(to, [...log, `→ ${tn.label}`], steps + 1)
      }, 550)
      return
    }
    // decision
    const yes = outs.find(e => e.kind === 'yes'), no = outs.find(e => e.kind === 'no')
    if (!yes && !no) { setRun({ current: id, log: [...log, '— nowhere to go from here.'], halted: true, awaiting: false, steps }); return }
    if (yes && no) { setRun({ current: id, log, halted: false, awaiting: true, steps }); return }
    const only = (yes || no)!
    setRun({ current: id, log, halted: false, awaiting: false, steps })
    timer.current = setTimeout(() => {
      const tn = nodes.find(x => x.id === only.to)!
      stepFrom(only.to, [...log, `→ ${tn.label} (only one path wired)`], steps + 1)
    }, 550)
  }
  const startRun = () => { setMode('edit'); setConnectFrom(null); setRenaming(null); stepFrom('start', ['▶ start'], 0) }
  const choose = (which: 'yes' | 'no') => {
    if (!run) return
    const outs = edges.filter(e => e.from === run.current)
    const edge = outs.find(e => e.kind === which); if (!edge) return
    const tn = nodes.find(x => x.id === edge.to)!
    stepFrom(edge.to, [...run.log, `→ ${tn.label} (${which})`], run.steps + 1)
  }
  const stopRun = () => { clearTimeout(timer.current); setRun(null) }
  const clearAll = () => { stopRun(); setNodes([{ id: 'start', type: 'process', label: 'start', x: 130, y: 36 }]); setEdges([]) }

  const arrangeRing = () => {
    const n = nodes.length
    setNodes(prev => prev.map((node, i) => ({ ...node, ...ringPos(i, n, 300, 230, Math.min(190, 90 + n * 14)) })))
  }
  const loadPDSA = () => {
    stopRun(); setMode('edit'); setConnectFrom(null); setRenaming(null)
    const built = buildPDSA(); setNodes(built.nodes); setEdges(built.edges)
  }

  useEffect(() => () => clearTimeout(timer.current), [])

  const btn: React.CSSProperties = { padding: '7px 12px', borderRadius: 10, border: '1px solid rgba(24,24,26,0.14)', background: 'rgba(255,255,255,0.6)', fontSize: 12.5, color: '#18181a', cursor: 'pointer', fontFamily: MONO }

  const NodeShape = ({ n }: { n: Node }) => {
    const isRunning = run?.current === n.id
    const isSel = renaming === n.id || connectFrom === n.id
    const base: React.CSSProperties = {
      position: 'absolute', left: n.x, top: n.y, transform: 'translate(-50%,-50%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center',
      padding: '6px 12px', fontSize: 12.5, color: '#18181a', cursor: mode === 'connect' ? 'crosshair' : 'grab',
      userSelect: 'none', touchAction: 'none', fontFamily: 'var(--font-mono), monospace', lineHeight: 1.25,
      boxShadow: isRunning ? '0 0 0 3px rgba(58,111,190,0.35)' : isSel ? '0 0 0 2px rgba(24,24,26,0.4)' : '0 2px 8px rgba(24,24,26,0.08)',
      background: n.type === 'end' ? 'rgba(24,24,26,0.92)' : '#fff',
    }
    if (n.type === 'process') Object.assign(base, { width: 132, minHeight: 40, borderRadius: 10, border: '1px solid rgba(24,24,26,0.18)' })
    if (n.type === 'end') Object.assign(base, { width: 100, minHeight: 40, borderRadius: 999, border: '1px solid rgba(24,24,26,0.3)', color: '#fff' })
    if (n.type === 'decision') Object.assign(base, { width: 148, height: 82, clipPath: 'polygon(50% 4%, 96% 50%, 50% 96%, 4% 50%)', border: '1px solid rgba(24,24,26,0.18)', background: '#fff8ec' })
    return (
      <div
        style={base}
        onPointerDown={(e) => onNodePointerDown(e, n.id)}
        onPointerUp={() => onNodeClick(n.id)}
      >
        {renaming === n.id ? (
          <input
            autoFocus value={renameVal} onChange={e => setRenameVal(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') commitRename(); if (e.key === 'Escape') setRenaming(null) }}
            onBlur={commitRename} onPointerDown={e => e.stopPropagation()}
            style={{ width: '90%', border: 'none', outline: 'none', background: 'transparent', textAlign: 'center', fontFamily: 'inherit', fontSize: 'inherit', color: 'inherit' }}
          />
        ) : n.label}
        {renaming === n.id && n.id !== 'start' && (
          <button onPointerDown={e => e.stopPropagation()} onClick={() => deleteNode(n.id)} style={{ position: 'absolute', top: -9, right: -9, width: 18, height: 18, borderRadius: '50%', border: '1px solid rgba(24,24,26,0.3)', background: '#fff', fontSize: 10, lineHeight: 1, cursor: 'pointer' }}>×</button>
        )}
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-7" style={{ color: '#3a3a36' }}>
      <header className="space-y-3">
        <p style={LABEL}>// the workshop · the flowchart</p>
        <h1 style={{ ...H, fontSize: 36, lineHeight: 1.05 }}>the flowchart</h1>
        <p style={{ color: '#52524c', fontSize: 16, lineHeight: 1.55 }}>Build it with your own hands, then watch it run. Add a step or a decision, wire where each one leads — yes and no both — then hit run: a token walks the exact path you built, choosing at every fork you left open. Arrange it in a ring, or wire the last step back to the first — a real circular process doesn't halt. It just keeps going, which is the whole point.</p>
        {RULE}
      </header>

      <section style={PANEL} className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <button style={btn} onClick={() => addNode('process')} disabled={mode === 'connect'}>+ step</button>
          <button style={btn} onClick={() => addNode('decision')} disabled={mode === 'connect'}>+ decision</button>
          <button style={btn} onClick={() => addNode('end')} disabled={mode === 'connect'}>+ end</button>
          <button style={{ ...btn, background: mode === 'connect' ? '#18181a' : 'rgba(255,255,255,0.6)', color: mode === 'connect' ? '#fcfcfa' : '#18181a' }} onClick={() => { setMode(m => m === 'connect' ? 'edit' : 'connect'); setConnectFrom(null); setRenaming(null) }}>{mode === 'connect' ? 'connecting…' : 'connect'}</button>
          <button style={btn} onClick={arrangeRing} disabled={mode === 'connect'}>◯ ring</button>
          <button style={btn} onClick={loadPDSA}>load: the pdsa cycle</button>
          <button style={btn} onClick={clearAll}>clear</button>
        </div>
        <p style={{ fontSize: 12, color: '#6b6b64', margin: 0 }}>edit mode: drag a box to move it, click to rename (× deletes). connect mode: click a source, then each target — decisions get yes (green) then no (red), a second click on the same target un-wires it. "ring" arranges whatever's on the canvas into a circle.</p>

        <div ref={wrapRef} onPointerMove={onWrapPointerMove} onPointerUp={() => { drag.current = null }} onPointerLeave={() => { drag.current = null }}
          style={{ position: 'relative', height: maxY + 40, background: 'rgba(252,252,250,0.6)', borderRadius: 12, border: '1px solid rgba(24,24,26,0.06)', overflowX: 'auto' }}>
          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            {edges.map((e, i) => {
              const a = center(e.from), b = center(e.to)
              const col = e.kind === 'yes' ? YES : e.kind === 'no' ? NO : SEQ
              const dx = b.x - a.x, dy = b.y - a.y, dist = Math.max(1, Math.hypot(dx, dy))
              const px = -dy / dist, py = dx / dist, bow = dist * 0.16
              const cx = (a.x + b.x) / 2 + px * bow, cy = (a.y + b.y) / 2 + py * bow
              return (
                <g key={i}>
                  <path d={`M ${a.x},${a.y} Q ${cx},${cy} ${b.x},${b.y}`} stroke={col} strokeWidth="2" fill="none" opacity="0.75" />
                  {e.kind !== 'seq' && <text x={cx} y={cy - 5} fontSize="10" fill={col} textAnchor="middle" fontFamily="ui-monospace, monospace">{e.kind}</text>}
                </g>
              )
            })}
            {connectFrom && <circle cx={center(connectFrom).x} cy={center(connectFrom).y} r={44} fill="none" stroke={INK} strokeWidth="1" strokeDasharray="3 4" opacity="0.4" />}
          </svg>
          {nodes.map(n => <NodeShape key={n.id} n={n} />)}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!run && <button style={{ ...btn, background: '#18181a', color: '#fcfcfa', border: 'none', padding: '9px 20px', fontSize: 14 }} onClick={startRun}>▶ run</button>}
          {run && !run.halted && <button style={btn} onClick={stopRun}>■ stop</button>}
          {run && run.halted && <button style={btn} onClick={stopRun}>reset</button>}
          {run?.awaiting && (
            <>
              <button style={{ ...btn, background: YES, color: '#fff', border: 'none' }} onClick={() => choose('yes')}>yes</button>
              <button style={{ ...btn, background: NO, color: '#fff', border: 'none' }} onClick={() => choose('no')}>no</button>
            </>
          )}
        </div>
        {run && (
          <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontFamily: MONO, fontSize: 12.5, color: '#3a3a36', background: 'rgba(24,24,26,0.04)', borderRadius: 10, padding: '10px 12px', maxHeight: 160, overflowY: 'auto' }}>{run.log.join('\n')}</pre>
        )}
      </section>

      <section className="space-y-3">
        <p style={LABEL}>// the science under it</p>
        <div style={PANEL}>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 15, color: '#3a3a36', lineHeight: 1.6 }}>
            <li><b>flowcharts began as process charts.</b> Frank Gilbreth presented them to ASME in 1921 as "the one best way" to see a procedure. <span style={{ color: '#6b6b64' }}>(Gilbreth 1921)</span></li>
            <li><b>then they became how programs were planned.</b> Goldstine and von Neumann adapted the flowchart to coding electronic computers in 1947 — before code, a chart. <span style={{ color: '#6b6b64' }}>(Goldstine &amp; von Neumann 1947)</span></li>
            <li><b>the symbols were standardized</b> — the rectangle, the diamond, the terminal oval — first by ANSI (1970), then internationally as ISO 5807 (1985). The same shapes you just built with.</li>
            <li><b>the deep result: three shapes are enough.</b> Böhm and Jacopini proved in 1966 that any computable process — however tangled with jumps — can be rebuilt from just three control structures: sequence, selection, and iteration. Nothing else is required, ever. <span style={{ color: '#6b6b64' }}>(Böhm &amp; Jacopini 1966, CACM)</span></li>
          </ul>
        </div>
      </section>

      <section className="space-y-3">
        <p style={LABEL}>// the loop is its own kind</p>
        <div style={PANEL}>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 15, color: '#3a3a36', lineHeight: 1.6 }}>
            <li><b>the pdsa cycle really does loop.</b> Walter Shewhart framed quality control as a circle in 1939 — plan, do, study, act, then back to plan. Deming took it to Japan and insisted on that name; when Japanese engineers relabeled his wheel "plan-do-check-act," he called PDCA "the corruption" and said "how it ever came into existence I know not." <b>Check</b> just means inspect; <b>study</b> means actually learn. <span style={{ color: '#6b6b64' }}>(Shewhart 1939; Deming, letter to Moen 1990)</span></li>
            <li><b>closed loops stabilize machines and bodies alike.</b> James Watt's 1788 governor swung weighted balls outward as an engine sped up, throttling the steam back down — a physical feedback loop, a century and a half before Norbert Wiener named the whole science of it "cybernetics" in 1948. <span style={{ color: '#6b6b64' }}>(Watt 1788; Wiener 1948)</span></li>
            <li><b>circular diagrams are an old habit, not a novelty.</b> François Quesnay drew wealth circulating between landowners, farmers, and merchants back to its source in 1758 — the ancestor of the "circular flow of income" still taught today, a loop that runs as long as nothing leaks out. <span style={{ color: '#6b6b64' }}>(Quesnay 1758)</span></li>
            <li>the rule of thumb underneath all three: <b>a chart that ends is a line; a chart that doesn't is a circle.</b> Build one of each and the difference is exactly this — where the last step points.</li>
          </ul>
        </div>
      </section>

      <section className="space-y-3">
        <p style={LABEL}>// what this is not</p>
        <div style={{ ...PANEL, borderColor: 'rgba(219,58,42,0.25)' }}>
          <p style={{ margin: 0, fontSize: 14.5, color: '#52524c', lineHeight: 1.6 }}>This toy has no memory beyond where the token sits — it's a small <b>finite-state walk</b>, not a Turing machine. A Turing machine needs unbounded memory (a tape) alongside sequence, selection, and iteration; add that, and the same three shapes become universal — able to compute anything computable. <span style={{ color: '#6b6b64' }}>(Turing 1936)</span> This chart just walks the path you gave it.</p>
        </div>
      </section>

      <section className="space-y-2" style={{ fontSize: 12, color: '#6b6b64', lineHeight: 1.6 }}>
        <p style={LABEL}>// sources</p>
        <p style={{ margin: 0 }}>Gilbreth 1921 · Goldstine &amp; von Neumann 1947 · ANSI X3.5 (1970) · ISO 5807 (1985) · Böhm &amp; Jacopini 1966, <i>CACM</i> · Turing 1936 · Shewhart 1939 · Deming, <i>The New Economics</i> 1993 · Watt 1788 · Wiener, <i>Cybernetics</i> 1948 · Quesnay, <i>Tableau économique</i> 1758.</p>
      </section>
    </div>
  )
}
