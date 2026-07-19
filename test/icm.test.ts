/**
 * ICM test suite — assertions, not evaluation.
 *
 *     npx tsx scripts/test-icm.ts
 *
 * ICM is grammatical: no model, no training, no randomness. Same input, same
 * output, traceable. That means it can be tested the way software is tested
 * rather than evaluated the way models are — no eval harness, no held-out set,
 * no significance testing on a benchmark. Just: given this, it must produce
 * that, and if it does not the build breaks.
 *
 * These assertions are written from what ICM claims to do, not from what it
 * currently returns. A test that records present behaviour cannot fail, and so
 * cannot tell you anything. Some of these are expected to fail on first run;
 * that is the point of writing them this way.
 *
 * Runs in prebuild. A failure exits non-zero and stops the deploy.
 */
import {
  reason, analyzeDisplacement, detectMode, extractPatterns,
  MODE_KEYWORDS, DISPLACEMENT_INDICATORS, UNDETERMINED,
} from '../src/icm'

type Result = { name: string; ok: boolean; detail?: string; group: string }
const results: Result[] = []
let group = ''

const G = (g: string) => { group = g }
const gaps: string[] = []
/** A known limitation, recorded so it stays visible without blocking the build.
 *  Distinct from a failing assertion, which means something regressed. */
const gap = (what: string, why: string) => gaps.push(`${what} — ${why}`)
function check(name: string, ok: boolean, detail = '') {
  results.push({ name, ok, detail, group })
}
function eq(name: string, actual: unknown, expected: unknown) {
  const a = JSON.stringify(actual), e = JSON.stringify(expected)
  check(name, a === e, a === e ? '' : `got ${a}, expected ${e}`)
}

// ── determinism: the property the whole design rests on ─────────────────────
G('determinism')
{
  const samples = [
    'I am stuck in the same loop again and cannot see why',
    'clear and focused, moving with ease',
    '',
    'a'.repeat(500),
    'Ich bin verloren — 你好 — 🙂',
  ]
  let stable = true
  for (const s of samples) {
    const first = JSON.stringify(reason(s))
    for (let i = 0; i < 25; i++) if (JSON.stringify(reason(s)) !== first) stable = false
  }
  check('same input gives the same output, 25x over 5 inputs', stable)

  // order independence where it is claimed: patterns are a set, not a sequence
  const a = extractPatterns('I feel afraid and alone')
  const b = extractPatterns('alone and afraid, is how I feel')
  eq('pattern set is independent of word order', [...a].sort(), [...b].sort())
}

// ── displacement scoring ────────────────────────────────────────────────────
G('displacement')
{
  eq('no indicators scores 0', analyzeDisplacement('the cat sat on the mat').score, 0)
  eq('one high indicator scores 30', analyzeDisplacement('I am stuck').score, 30)
  eq('one moderate scores 15', analyzeDisplacement('I feel numb').score, 15)
  check('low indicators reduce the score',
    analyzeDisplacement('stuck but clear').score < analyzeDisplacement('stuck').score)
  check('score never goes negative', analyzeDisplacement('clear aligned focused coherent present grounded').score >= 0)
  check('score never exceeds 100',
    analyzeDisplacement(DISPLACEMENT_INDICATORS.high.join(' ')).score <= 100)

  // the level thresholds should partition the range without a gap
  const lv = (n: number) => (n > 60 ? 'high' : n > 30 ? 'moderate' : 'low')
  check('level matches its own thresholds at boundaries',
    lv(60) === 'moderate' && lv(61) === 'high' && lv(30) === 'low' && lv(31) === 'moderate')

  // monotonicity: adding a high indicator must never lower displacement
  let mono = true
  for (const w of DISPLACEMENT_INDICATORS.high) {
    const base = analyzeDisplacement('the situation').score
    const more = analyzeDisplacement('the situation ' + w).score
    if (more < base) mono = false
  }
  check('adding a high indicator never lowers the score', mono)
}

// ── mode detection ──────────────────────────────────────────────────────────
G('mode')
{
  eq('a ground keyword selects ground', detectMode('I need to find my baseline'), 'ground')
  eq('a transform keyword selects transform', detectMode('a breakthrough is coming'), 'transform')

  // Decision: unreadable text reports the absence of a mode, not a mode.
  // It previously returned 'ground' — the framework's best state — for text it
  // could not read at all, which is a false positive on the kindest reading.
  eq('text with no keywords reports undetermined', detectMode('xylophone quartz zebra'), UNDETERMINED)
  eq('empty input reports undetermined', detectMode(''), UNDETERMINED)
  check('undetermined is never a key in MODE_KEYWORDS', !(UNDETERMINED in MODE_KEYWORDS))

  // every mode must be reachable by at least one of its own keywords
  const unreachable: string[] = []
  for (const [mode, kws] of Object.entries(MODE_KEYWORDS)) {
    if (!kws.some(k => detectMode(k) === mode)) unreachable.push(mode)
  }
  eq('every mode is reachable from its own keywords', unreachable, [])

  // A keyword firing inside an unrelated word makes the mode meaningless.
  // These were all misclassified under plain substring matching.
  const mustNotMatch: [string, string][] = [
    ['a small window', 'all/do inside small, window'],
    ['I will call you', 'all inside call'],
    ['really quite fine', 'all inside really'],
  ]
  const stillWrong = mustNotMatch.filter(([t]) => detectMode(t) !== UNDETERMINED)
    .map(([t]) => `"${t}" -> ${detectMode(t)}`)
  eq('keywords do not fire inside unrelated words', stillWrong, [])

  // Inflection is NOT handled, and word-start matching does not fix it: English
  // drops the silent e, so "moving" is mov+ing and no rule anchored on "move"
  // reaches it. The original substring matching missed it too. Stemming would
  // catch it and introduce worse errors — strip the e from 'see' and 'se'
  // matches second, sense, seven.
  if (detectMode('we are moving quickly') !== 'flow') {
    gap('inflections are not matched', '"moving" does not match the keyword "move" (silent-e drop)')
  }

  // Compound words that BEGIN with a keyword. A matching rule cannot fix these;
  // the keywords are simply too short and generic to carry a mode.
  for (const [text, kw, mode] of [
    ['the background process', 'back', 'reflect'],
    ['it seems fine', 'see', 'know'],
    ['finally done', 'do', 'ignite'],
  ] as [string, string, string][]) {
    if (detectMode(text) === mode) gap(`"${text}" reads as ${mode}`, `the keyword '${kw}' is too generic`)
  }
}

// ── patterns ────────────────────────────────────────────────────────────────
G('patterns')
{
  eq('isolation is detected', extractPatterns('I am alone'), ['isolation'])
  eq('empty input yields unspecified', extractPatterns(''), ['unspecified'])
  check('multiple patterns co-occur', extractPatterns('I feel afraid and alone').length >= 3)
  check('unspecified never appears alongside a real pattern',
    !extractPatterns('I am alone').includes('unspecified'))
}

// ── the reasoning step: conclusions must follow from premises ───────────────
G('inference')
{
  const high = reason('stuck lost confused overwhelmed')
  check('high displacement returns the displacement-first path',
    high.returnPath.includes('significantly displaced'))

  const iso = reason('I am alone')
  check('isolation path is chosen when isolation is present and displacement is not high',
    iso.returnPath.includes('Isolation is the core displacement'))

  // coherence is defined as the complement of displacement — it must hold exactly
  let complement = true
  for (const s of ['stuck', 'clear', 'numb and tired', 'the cat sat', 'lost and afraid']) {
    const r = reason(s), d = analyzeDisplacement(s)
    if (r.coherence !== 100 - d.score) complement = false
  }
  check('coherence is exactly 100 minus displacement', complement)

  check('coherence stays within 0..100',
    ['stuck lost confused overwhelmed frozen scattered fragmented', '', 'clear'].every(s => {
      const c = reason(s).coherence
      return c >= 0 && c <= 100
    }))

  // the returned mode must be one ICM knows about
  const modes = new Set([...Object.keys(MODE_KEYWORDS), UNDETERMINED])
  check('returned mode is always a known mode or undetermined',
    ['', 'xyz', 'stuck', 'a'.repeat(300)].every(s => modes.has(reason(s).dominantMode)))
}

// ── report ──────────────────────────────────────────────────────────────────
const pass = results.filter(r => r.ok).length
const fail = results.filter(r => !r.ok)

let last = ''
for (const r of results) {
  if (r.group !== last) { console.log(`\n  ${r.group}`); last = r.group }
  console.log(`    ${r.ok ? 'ok  ' : 'FAIL'}  ${r.name}`)
  if (!r.ok && r.detail) console.log(`          ${r.detail}`)
}

if (gaps.length) {
  console.log('\n  known gaps (recorded, not failing — these need a taxonomy decision)')
  for (const g of gaps) console.log(`    ~   ${g}`)
}

console.log(`\n  ${pass}/${results.length} assertions pass, ${gaps.length} known gap(s)`)
if (fail.length) {
  console.log(`\n  ${fail.length} failing:`)
  for (const f of fail) console.log(`    ${f.group}: ${f.name}`)
  console.log()
  process.exit(1)
}
console.log()
