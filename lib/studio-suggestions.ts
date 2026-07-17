/**
 * Rule-based suggestion engine for Studio 2.0
 * Generates refinement suggestions based on spectral analysis without external API
 */

export interface SuggestionSet {
  reasoning: string
  suggestions: string[]
}

export function generateSuggestions(
  ask: string,
  coherence: number,
  spectralGap: number,
  frequency: number
): SuggestionSet {
  const suggestions: string[] = []
  let reasoning = ''

  // Analyze patterns and generate targeted suggestions
  if (coherence < 30) {
    reasoning = 'Your ask is fragmented. Structure it clearly: who wants what, why, and for whom?'
    suggestions.push(
      `Restructure as: "I want to [action] [object] so that [outcome]." Example: "I want to build an AI system that measures coherence so that teams can communicate more effectively."`
    )
    suggestions.push(
      `Start with clear subject: "I want to..." or "We need to..." or "I'm trying to understand..."`
    )
    suggestions.push(`Remove filler words and unrelated ideas. Focus on one core ask.`)
  } else if (coherence < 50) {
    reasoning = 'Your ask has structure but lacks clarity. Add specificity and context.'
    suggestions.push(
      `Be more specific: replace vague words like "things," "stuff," "improve" with concrete terms.`
    )
    suggestions.push(
      `Add the "why": extend your ask with "so that" or "because" to clarify the purpose.`
    )
    suggestions.push(`Specify the domain or context: "for teams," "in production," "for research," etc.`)
  } else if (coherence < 70) {
    reasoning = 'Your ask is mostly clear. Polish it for maximum precision.'
    suggestions.push(`Add specific metrics or constraints: "within 2 weeks," "under $5K," "for 100 users."`)
    suggestions.push(
      `Clarify the audience or beneficiary: who benefits from this? Make it explicit.`
    )
    suggestions.push(
      `Add one more detail about the "how": method, approach, or constraint that matters.`
    )
  } else {
    reasoning = 'Your ask is very clear. Minor refinements only.'
    suggestions.push(
      `Consider adding success criteria: "I'll know this is done when..." or "Success looks like..."`
    )
    suggestions.push(`Optional: add timeline or priority: "by end of month," "as soon as possible."`)
  }

  // Add suggestions based on spectral gap
  if (spectralGap < 0.5) {
    suggestions.push(
      `Your ideas are loosely connected. Link them explicitly: use "so that," "because," "which means."`
    )
  }

  // Add suggestions based on frequency (modes)
  if (frequency < 6) {
    suggestions.push(`Break into sub-asks: if you're asking multiple things, separate them.`)
  } else if (frequency > 8.5) {
    // Might be over-detailed
    suggestions.push(`Consider simplifying: can you remove any redundant details?`)
  }

  // Generate variant phrasings
  if (coherence < 75) {
    const variants = generatePhrasings(ask)
    suggestions.push(...variants.slice(0, 2))
  }

  // Remove duplicates
  const unique = Array.from(new Set(suggestions))

  return {
    reasoning,
    suggestions: unique.slice(0, 4), // Return top 4 suggestions
  }
}

/**
 * Generate alternative phrasings of the ask
 */
function generatePhrasings(ask: string): string[] {
  const phrasings: string[] = []

  // Extract key components if possible
  const patterns = [
    {
      regex: /i want to (\w+)(?:\s+(\w+))?/i,
      template: (m: string, action: string, target: string) =>
        `My goal is to ${action} ${target}. This matters because...`,
    },
    {
      regex: /we (?:need|want) to (\w+)/i,
      template: (m: string, action: string) =>
        `We should ${action} in order to... [specify the outcome]`,
    },
    {
      regex: /help me (\w+)/i,
      template: (m: string, goal: string) =>
        `I'm trying to ${goal}. Specifically, I need...`,
    },
  ]

  for (const { regex, template } of patterns) {
    const match = ask.match(regex)
    if (match) {
      const suggestion = template(match[0], match[1], match[2] || '')
      if (suggestion && !phrasings.includes(suggestion)) {
        phrasings.push(suggestion)
      }
    }
  }

  // If no patterns matched, suggest a restructuring
  if (phrasings.length === 0) {
    phrasings.push(`Rephrase: "I want to [specific action] because [reason]." Applied to your ask: "I want to [what?] because [why?]"`)
  }

  return phrasings
}

/**
 * Score how much improvement a refinement would bring (heuristic)
 */
export function estimateCoherenceImprovement(
  originalAsk: string,
  refinedAsk: string
): number {
  const originalLength = originalAsk.split(/\s+/).length
  const refinedLength = refinedAsk.split(/\s+/).length

  // More specific words = better
  const specificWords = ['because', 'so that', 'which means', 'specifically', 'for', 'within']
  const addedSpecificity = specificWords.filter((w) => refinedAsk.includes(w)).length
  const lostSpecificity = specificWords.filter((w) => originalAsk.includes(w) && !refinedAsk.includes(w)).length

  // Removed words = potentially clearer
  const removedFluff = ['like', 'stuff', 'things', 'maybe', 'possibly', 'probably', 'kind of']
  const reducedFluff = removedFluff.filter((w) => originalAsk.includes(w) && !refinedAsk.includes(w)).length

  // Estimate improvement in coherence points (0-100)
  let improvement = 0
  improvement += addedSpecificity * 8  // +8 per added specific connector
  improvement -= lostSpecificity * 8   // -8 per removed specific connector
  improvement += reducedFluff * 5      // +5 per removed filler word
  improvement += Math.min(10, (refinedLength - originalLength) * 0.5) // Longer = more detail

  return Math.min(25, Math.max(0, improvement))
}
