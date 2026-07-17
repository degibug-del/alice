// similar-terms clusters — query expansion for /search.
// searching one word also (softly) matches the rest of its cluster, so results
// come back by meaning, not just the exact keyword typed. a term may sit in
// several clusters; it then expands to the union of them. edit freely — add a
// row, drop a word; the search picks it up on the next build.

const CLUSTERS: string[][] = [
  ['cut', 'remove', 'delete', 'prune', 'trim', 'edit', 'curate', 'curation', 'omit', 'excise', 'compost'],
  ['meaning', 'sense', 'semantics', 'understand', 'understanding', 'significance', 'intent'],
  ['search', 'find', 'query', 'retrieval', 'lookup', 'seek', 'discover'],
  ['ai', 'artificial', 'synthetic', 'llm', 'claude', 'agent', 'model', 'machine', 'intelligence', 'automation'],
  ['displacement', 'ground', 'baseline', 'return', 'drift', 'cost', 'home', 'equilibrium'],
  ['anxiety', 'stress', 'trauma', 'tension', 'load', 'overload', 'worry', 'strain'],
  ['attention', 'focus', 'notice', 'salience', 'awareness'],
  ['entropy', 'order', 'disorder', 'coherence', 'chaos', 'structure'],
  ['temperature', 'heat', 'thermal', 'jitter', 'noise', 'warmth', 'cold'],
  ['design', 'ui', 'interface', 'aesthetic', 'layout', 'visual', 'typography', 'craft'],
  ['build', 'make', 'ship', 'deploy', 'code', 'software', 'app', 'product', 'engineer'],
  ['recursion', 'recursive', 'loop', 'fold', 'feedback', 'iterate', 'self-reference'],
  ['perception', 'vision', 'sight', 'see', 'proprioception', 'sensing'],
  ['tacit', 'skill', 'intuition', 'expertise', 'craft', 'gut', 'implicit'],
  ['hierarchy', 'deference', 'authority', 'rank', 'layered'],
  ['love', 'coupling', 'attachment', 'bond', 'care', 'volition'],
  ['money', 'economics', 'price', 'market', 'value', 'finance', 'cost', 'wealth'],
  ['sport', 'game', 'play', 'competition', 'match'],
  ['health', 'medicine', 'disease', 'therapy', 'healing', 'recovery', 'clinical', 'wellbeing'],
  ['language', 'grammar', 'syntax', 'words', 'linguistic', 'tokens'],
  ['circle', 'geometry', 'turn', 'rotation', 'wheel', 'shape', 'curve'],
  ['peace', 'conflict', 'war', 'fight', 'violence', 'harmony'],
  ['brain', 'mind', 'cognition', 'mental', 'thought', 'consciousness', 'psyche'],
  ['culture', 'society', 'social', 'collective', 'evolution'],
  ['knowledge', 'learning', 'know', 'information', 'epistemics'],
  ['time', 'duration', 'temporal', 'slow', 'delay', 'recovery'],
  ['parallax', 'perspective', 'vantage', 'viewpoint', 'angle', 'depth'],
  ['practice', 'habit', 'ritual', 'routine', 'discipline'],
  ['field', 'weather', 'signal', 'state', 'live', 'present'],
  ['crypto', 'cryptocurrency', 'bitcoin', 'blockchain', 'currency'],
]

// term -> its similar terms (union across every cluster it appears in)
export const SIM: Map<string, string[]> = (() => {
  const m = new Map<string, Set<string>>()
  for (const cl of CLUSTERS) {
    for (const t of cl) {
      const set = m.get(t) ?? new Set<string>()
      for (const o of cl) if (o !== t) set.add(o)
      m.set(t, set)
    }
  }
  const out = new Map<string, string[]>()
  for (const [k, v] of m) out.set(k, [...v])
  return out
})()
