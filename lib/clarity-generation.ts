/**
 * Clarity Generation
 * Uses derivative state (jerk/snap) to seed coherent, productive reframings
 */

export interface DerivativeState {
  frequency: number
  velocity: number
  acceleration: number
  jerk: number
  snap: number
}

/**
 * Interpret jerk (third derivative)
 * How smoothly is clarity converging?
 */
export function interpretJerk(jerk: number | undefined): string {
  if (jerk === undefined) return "No convergence smoothness data"
  if (jerk < -0.5) return "Sudden collapse — coherence breaking"
  if (jerk < -0.1) return "Rough patches — convergence stuttering"
  if (jerk < 0.1) return "Smooth flow — steady convergence"
  if (jerk < 0.5) return "Breakthrough emerging — clarity jolting forward"
  return "Explosive coherence — sudden clarity surge"
}

/**
 * Interpret snap (fourth derivative)
 * How stable is the convergence pattern?
 */
export function interpretSnap(snap: number | undefined): string {
  if (snap === undefined) return "No trajectory stability data"
  if (snap < -0.5) return "Stabilizing — wild swings settling"
  if (snap < -0.1) return "Dampening — volatility decreasing"
  if (snap < 0.1) return "Steady state — stable trajectory"
  if (snap < 0.5) return "Building tension — volatility increasing"
  return "Chaotic — trajectory destabilizing"
}

/**
 * Generate reframing prompt based on derivative state
 * Used to seed Claude for text generation
 */
function getGenerationPrompt(ask: string, state: DerivativeState): string {
  const derivativeCondition =
    state.velocity > 0.1 && state.acceleration > 0.05 && state.jerk > 0
      ? "rapidly converging toward clarity"
      : state.velocity > 0
        ? "clarifying but with some friction"
        : state.acceleration > 0
          ? "diverging but momentum is building to converge"
          : "diverging with no correcting momentum"

  const trajectoryCondition =
    Math.abs(state.snap) < 0.1
      ? "stable and predictable"
      : state.snap > 0
        ? "becoming increasingly volatile"
        : "becoming increasingly stable"

  return `Original ask: "${ask}"

Clarity metrics show this ask is ${derivativeCondition}.
The resolution trajectory is ${trajectoryCondition}.

Generate a reframed version of this ask that:
1. Maintains the core intent
2. Amplifies coherence (inner/outer alignment)
3. Removes ambiguity and fuzzy language
4. Is more actionable and specific
5. ${state.velocity < 0 ? "Stops the divergence by cutting to the essential question" : "Accelerates momentum toward resolution"}

Keep it concise (1-2 sentences). Do not include explanation, only the reframed ask.`
}

/**
 * Generate productive reframing from derivative state
 * Requires Claude API access
 */
export async function generateClarityReframing(
  ask: string,
  state: DerivativeState,
  apiKey?: string
): Promise<string | null> {
  if (!apiKey && typeof window === "undefined") {
    // Server-side: need API key
    return null
  }

  if (typeof window !== "undefined") {
    // Client-side: call server endpoint
    try {
      const response = await fetch("/api/reframe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ask, state }),
      })

      if (!response.ok) return null
      const data = await response.json()
      return data.reframing || null
    } catch {
      return null
    }
  }

  // Server-side with API key
  const prompt = getGenerationPrompt(ask, state)

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": apiKey || process.env.ANTHROPIC_API_KEY || "",
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: "claude-opus-4-1",
        max_tokens: 150,
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
      }),
    })

    if (!response.ok) return null

    const data = await response.json()
    const content = data.content?.[0]?.text
    return content || null
  } catch {
    return null
  }
}

/**
 * Score a reframing — how much better is it?
 */
export function scoreReframing(
  original: number,
  reframed: number,
  metric: "frequency" | "coherence" | "velocity" = "frequency"
): {
  improved: boolean
  percentChange: number
  interpretation: string
} {
  const change = reframed - original
  const percentChange = (change / Math.abs(original)) * 100

  if (metric === "frequency") {
    return {
      improved: change > 0.1,
      percentChange,
      interpretation:
        change > 0.5
          ? "Major clarity breakthrough"
          : change > 0.2
            ? "Noticeable clarification"
            : change > 0
              ? "Slight improvement"
              : "Less clear (consider original)",
    }
  }

  return {
    improved: change > 0.05,
    percentChange,
    interpretation: "Reframing changed ask trajectory",
  }
}

/**
 * Full clarity cycle: measure → detect state → reframe → measure again
 */
export interface ClarityIteration {
  iteration: number
  original: {
    text: string
    frequency: number
    jerk?: number
    snap?: number
  }
  reframed: {
    text: string
    frequency: number
  }
  improvement: {
    frequency_delta: number
    percent_change: number
  }
  recommendation: string
}

export function analyzeClarityProgression(iterations: ClarityIteration[]): {
  trend: "converging" | "diverging" | "oscillating" | "stable"
  totalImprovement: number
  breakthrough: boolean
  recommendation: string
} {
  if (iterations.length < 2) {
    return {
      trend: "stable",
      totalImprovement: 0,
      breakthrough: false,
      recommendation: "Need at least 2 iterations for analysis",
    }
  }

  const deltas = iterations.map((it) => it.improvement.frequency_delta)
  const avgDelta = deltas.reduce((a, b) => a + b, 0) / deltas.length
  const totalImprovement = deltas.reduce((a, b) => a + b, 0)

  // Detect breakthrough: sudden jerk > 0.5
  const breakthrough = iterations.some((it) => it.original.jerk && it.original.jerk > 0.5)

  // Detect trend
  let trend: "converging" | "diverging" | "oscillating" | "stable" = "stable"
  if (avgDelta > 0.1) trend = "converging"
  else if (avgDelta < -0.1) trend = "diverging"
  else if (deltas.some((d) => d > 0) && deltas.some((d) => d < 0)) trend = "oscillating"

  return {
    trend,
    totalImprovement,
    breakthrough,
    recommendation:
      trend === "converging"
        ? "Continue iterating—momentum is building"
        : trend === "diverging"
          ? "Pause and restructure—ask is getting less clear"
          : trend === "oscillating"
            ? "Clarify core before continuing—oscillating between states"
            : "Ask is stable; consider entering a mode for action",
  }
}
