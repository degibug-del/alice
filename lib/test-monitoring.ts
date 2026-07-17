/**
 * Test Monitoring: Track real asks through the system
 * Used during Phase 4 testing before public launch
 */

export interface TestRun {
  id: string
  ask: string
  clarityFrequency: number
  suggestedMode: string
  selectedMode: string
  practiceCompleted: boolean
  integrationQuality?: number
  frequencyDelta?: number
  shiftNoticed?: boolean
  completionTime?: number // seconds
  notes?: string
  timestamp: number
  status: 'started' | 'analyzed' | 'mode-selected' | 'practice-completed' | 'integrated'
}

/**
 * Save a test run
 */
export function saveTestRun(run: TestRun) {
  if (typeof window === 'undefined') return

  try {
    const runs = JSON.parse(localStorage.getItem('testRuns') || '[]')
    runs.push(run)
    localStorage.setItem('testRuns', JSON.stringify(runs))
  } catch (err) {
    console.error('Failed to save test run:', err)
  }
}

/**
 * Load all test runs
 */
export function loadTestRuns(): TestRun[] {
  if (typeof window === 'undefined') return []

  try {
    return JSON.parse(localStorage.getItem('testRuns') || '[]')
  } catch (err) {
    console.error('Failed to load test runs:', err)
    return []
  }
}

/**
 * Get test run metrics
 */
export function getTestMetrics() {
  const runs = loadTestRuns()
  if (runs.length === 0) return null

  const completed = runs.filter(r => r.status === 'integrated')
  const avgTime = completed.reduce((a, b) => a + (b.completionTime || 0), 0) / completed.length
  const avgQuality = completed.reduce((a, b) => a + (b.integrationQuality || 0), 0) / completed.length
  const shiftRate = completed.filter(r => r.shiftNoticed).length / completed.length

  return {
    totalRuns: runs.length,
    completedRuns: completed.length,
    completionRate: (completed.length / runs.length) * 100,
    averageCompletionTime: avgTime,
    averageIntegrationQuality: avgQuality,
    shiftRate: shiftRate * 100,
    modeSelectionAccuracy: {
      // % of times user selected suggested mode
      suggested: runs.filter(r => r.selectedMode === r.suggestedMode).length / runs.length,
    },
  }
}

/**
 * Get distribution by mode
 */
export function getModeDistribution() {
  const runs = loadTestRuns()
  const distribution: Record<string, { suggested: number; selected: number; completed: number }> = {}

  runs.forEach(r => {
    // Suggested mode
    if (!distribution[r.suggestedMode]) {
      distribution[r.suggestedMode] = { suggested: 0, selected: 0, completed: 0 }
    }
    distribution[r.suggestedMode].suggested++

    // Selected mode
    if (!distribution[r.selectedMode]) {
      distribution[r.selectedMode] = { suggested: 0, selected: 0, completed: 0 }
    }
    distribution[r.selectedMode].selected++

    // Completed
    if (r.status === 'integrated') {
      distribution[r.selectedMode].completed++
    }
  })

  return distribution
}

/**
 * Get clarity distribution (how unclear/clear were the asks?)
 */
export function getClarityDistribution() {
  const runs = loadTestRuns()
  const bands = {
    'Very Confused (< 5)': runs.filter(r => r.clarityFrequency < 5).length,
    'Confused (5-6)': runs.filter(r => r.clarityFrequency >= 5 && r.clarityFrequency < 6).length,
    'Uncertain (6-7)': runs.filter(r => r.clarityFrequency >= 6 && r.clarityFrequency < 7).length,
    'Clarifying (7-8)': runs.filter(r => r.clarityFrequency >= 7 && r.clarityFrequency < 8).length,
    'Clear (8-9)': runs.filter(r => r.clarityFrequency >= 8 && r.clarityFrequency < 9).length,
    'Very Clear (9+)': runs.filter(r => r.clarityFrequency >= 9).length,
  }

  return bands
}

/**
 * Export runs as CSV for analysis
 */
export function exportTestRunsCSV(): string {
  const runs = loadTestRuns()

  const headers = [
    'ID',
    'Ask',
    'Clarity Frequency',
    'Suggested Mode',
    'Selected Mode',
    'Practice Completed',
    'Integration Quality',
    'Frequency Delta',
    'Shift Noticed',
    'Completion Time (sec)',
    'Status',
    'Timestamp',
  ]

  const rows = runs.map(r => [
    r.id,
    `"${r.ask.replace(/"/g, '""')}"`, // CSV escaping
    r.clarityFrequency.toFixed(2),
    r.suggestedMode,
    r.selectedMode,
    r.practiceCompleted ? 'Yes' : 'No',
    r.integrationQuality || '',
    r.frequencyDelta?.toFixed(2) || '',
    r.shiftNoticed ? 'Yes' : r.shiftNoticed === false ? 'No' : '',
    r.completionTime || '',
    r.status,
    new Date(r.timestamp).toISOString(),
  ])

  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
  return csv
}

/**
 * Clear all test runs (for fresh testing)
 */
export function clearTestRuns() {
  if (typeof window === 'undefined') return
  localStorage.removeItem('testRuns')
}
