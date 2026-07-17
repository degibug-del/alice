/**
 * Research Data Collection
 * Track: ask clarity → mode entered → resolution time & outcome
 * Validate: Does higher clarity correlate with faster resolution?
 */

export interface ResearchRecord {
  id: string
  timestamp: number
  ask: string
  spectralFrequency: number
  spectralGap: number
  spectralConfidence: number
  innerSineFrequency?: number
  outerSineFrequency?: number
  frequencyVelocity?: number // first derivative: ∂f/∂t
  frequencyAcceleration?: number // second derivative: ∂²f/∂t²
  frequencyJerk?: number // third derivative: ∂³f/∂t³
  frequencySnap?: number // fourth derivative: ∂⁴f/∂t⁴
  suggestedMode: string
  enteredMode: string
  reframedAsk?: string // generated coherent reframing
  resolutionTime?: number // seconds
  resolved: boolean
  resolutionQuality?: 1 | 2 | 3 | 4 | 5 // 1=unresolved, 5=crystalline
  notes?: string
}

/**
 * Compute frequency velocity from history
 */
function getFrequencyVelocity(askHash: string): number | undefined {
  if (typeof window === 'undefined') return undefined

  const records: ResearchRecord[] = JSON.parse(localStorage.getItem('alice_research') || '[]')
  const askRecords = records.filter(r => r.ask === askHash)

  if (askRecords.length < 2) return undefined

  const latest = askRecords[askRecords.length - 1]
  const prev = askRecords[askRecords.length - 2]

  const timeDiff = (latest.timestamp - prev.timestamp) / 1000 // seconds
  if (timeDiff === 0) return undefined

  return (latest.spectralFrequency - prev.spectralFrequency) / timeDiff
}

/**
 * Compute frequency acceleration from history
 */
function getFrequencyAcceleration(askHash: string): number | undefined {
  if (typeof window === 'undefined') return undefined

  const records: ResearchRecord[] = JSON.parse(localStorage.getItem('alice_research') || '[]')
  const askRecords = records.filter(r => r.ask === askHash)

  if (askRecords.length < 3) return undefined

  const v1 = getFrequencyVelocity(askHash)
  const latestRecords = askRecords.slice(-3)
  const prev2 = latestRecords[0]
  const prev1 = latestRecords[1]

  const timeDiff = (prev1.timestamp - prev2.timestamp) / 1000 // seconds
  if (timeDiff === 0 || v1 === undefined) return undefined

  const v0 = (prev1.spectralFrequency - prev2.spectralFrequency) / timeDiff

  const timeDiff2 = (latestRecords[2].timestamp - prev1.timestamp) / 1000
  if (timeDiff2 === 0) return undefined

  return (v1 - v0) / timeDiff2
}

/**
 * Store research record (localStorage for MVP, would be backend in production)
 */
export async function recordResearch(record: Omit<ResearchRecord, 'id' | 'timestamp'>) {
  if (typeof window === 'undefined') return

  // Compute derivatives
  const askHash = record.ask
  const frequencyVelocity = getFrequencyVelocity(askHash)
  const frequencyAcceleration = getFrequencyAcceleration(askHash)

  const data: ResearchRecord = {
    ...record,
    id: crypto.randomUUID(),
    timestamp: Date.now(),
    frequencyVelocity,
    frequencyAcceleration,
  }

  // Store in localStorage
  const existing = JSON.parse(localStorage.getItem('alice_research') || '[]')
  localStorage.setItem('alice_research', JSON.stringify([...existing, data]))

  return data
}

/**
 * Get research analytics
 */
export function getResearchAnalytics() {
  if (typeof window === 'undefined') return null

  const records: ResearchRecord[] = JSON.parse(localStorage.getItem('alice_research') || '[]')

  if (records.length === 0) return null

  // Group by frequency band
  const bands = {
    confused: records.filter(r => r.spectralFrequency < 6),
    uncertain: records.filter(r => r.spectralFrequency >= 6 && r.spectralFrequency < 7),
    clear: records.filter(r => r.spectralFrequency >= 7 && r.spectralFrequency < 8),
    veryC: records.filter(r => r.spectralFrequency >= 8),
  }

  const analyze = (group: ResearchRecord[]) => {
    if (group.length === 0) return null
    const resolved = group.filter(r => r.resolved).length
    const avgTime = group
      .filter(r => r.resolutionTime)
      .reduce((sum, r) => sum + (r.resolutionTime || 0), 0) / (group.filter(r => r.resolutionTime).length || 1)
    const avgQuality = group
      .filter(r => r.resolutionQuality)
      .reduce((sum, r) => sum + (r.resolutionQuality || 0), 0) / (group.filter(r => r.resolutionQuality).length || 1)

    return {
      count: group.length,
      resolutionRate: (resolved / group.length) * 100,
      avgResolutionTime: avgTime,
      avgResolutionQuality: avgQuality,
    }
  }

  return {
    totalRecords: records.length,
    confused: analyze(bands.confused),
    uncertain: analyze(bands.uncertain),
    clear: analyze(bands.clear),
    veryClear: analyze(bands.veryC),
    allRecords: records,
  }
}

/**
 * Mode effectiveness: which modes resolve fastest?
 */
export function getModeEffectiveness() {
  if (typeof window === 'undefined') return null

  const records: ResearchRecord[] = JSON.parse(localStorage.getItem('alice_research') || '[]')
  const byMode: Record<string, ResearchRecord[]> = {}

  records.forEach(r => {
    if (!byMode[r.enteredMode]) byMode[r.enteredMode] = []
    byMode[r.enteredMode].push(r)
  })

  const analysis: Record<string, any> = {}
  Object.entries(byMode).forEach(([mode, group]) => {
    const resolved = group.filter(r => r.resolved).length
    const avgTime = group
      .filter(r => r.resolutionTime)
      .reduce((sum, r) => sum + (r.resolutionTime || 0), 0) / (group.filter(r => r.resolutionTime).length || 1)

    analysis[mode] = {
      count: group.length,
      resolutionRate: (resolved / group.length) * 100,
      avgResolutionTime: avgTime,
    }
  })

  return analysis
}

/**
 * Export data for analysis
 */
export function exportResearchData() {
  if (typeof window === 'undefined') return null

  const records: ResearchRecord[] = JSON.parse(localStorage.getItem('alice_research') || '[]')
  const csv = [
    ['Timestamp', 'Ask', 'Frequency (Hz)', 'Gap', 'Suggested Mode', 'Entered Mode', 'Resolved', 'Resolution Time (s)', 'Quality (1-5)'].join(','),
    ...records.map(r =>
      [
        new Date(r.timestamp).toISOString(),
        `"${r.ask.replace(/"/g, '""')}"`,
        r.spectralFrequency.toFixed(2),
        r.spectralGap.toFixed(2),
        r.suggestedMode,
        r.enteredMode,
        r.resolved ? 'Yes' : 'No',
        r.resolutionTime || '',
        r.resolutionQuality || '',
      ].join(',')
    ),
  ].join('\n')

  return csv
}
