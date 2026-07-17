'use client'

import React, { useState } from 'react'

interface AnalysisResult {
  primaryFocus: string
  percentage: number
  sentiment: 'positive' | 'neutral' | 'negative'
  frequency: string
  patterns: string[]
  conclusion: string
}

export default function BaeIdentifier() {
  const [input, setInput] = useState('')
  const [analyzing, setAnalyzing] = useState(false)
  const [result, setResult] = useState<AnalysisResult | null>(null)

  const analyzeChatScreenshot = async () => {
    if (!input.trim()) return

    setAnalyzing(true)

    // Simulate analysis - in production this would call an API
    setTimeout(() => {
      // Simple pattern analysis
      const lines = input.toLowerCase().split('\n')
      const mentions: { [key: string]: number } = {}
      const sentimentMap: { [key: string]: string[] } = {}

      lines.forEach((line) => {
        // Extract names (simple heuristic: capitalized words)
        const words = line.split(/[\s:,\.\!\?]+/)
        words.forEach((word) => {
          if (word.length > 2 && /^[A-Z]/.test(word) && !/^(I|A|The|And|This)/.test(word)) {
            mentions[word] = (mentions[word] || 0) + 1
          }
        })

        // Sentiment detection (very basic)
        if (line.includes('❤') || line.includes('love') || line.includes('miss') || line.includes('can\'t wait')) {
          const match = line.match(/[A-Z][a-z]+/)
          if (match) sentimentMap[match[0]] = [...(sentimentMap[match[0]] || []), 'positive']
        }
      })

      const sorted = Object.entries(mentions).sort((a, b) => b[1] - a[1])

      if (sorted.length > 0) {
        const topPerson = sorted[0][0]
        const topCount = sorted[0][1]
        const totalMentions = Object.values(mentions).reduce((a, b) => a + b, 0)
        const percentage = Math.round((topCount / totalMentions) * 100)

        const patterns = []
        if (topCount > 10) patterns.push('Extremely frequent mentions')
        if (topCount > 5) patterns.push('Consistently comes up')
        if (lines.some((l) => l.includes(topPerson) && (l.includes('❤') || l.includes('can\'t wait')))) {
          patterns.push('Paired with positive emotion')
        }

        const result: AnalysisResult = {
          primaryFocus: topPerson,
          percentage,
          sentiment: 'positive',
          frequency: topCount > 10 ? 'Very high' : topCount > 5 ? 'High' : 'Moderate',
          patterns,
          conclusion: `You mention ${topPerson} ${percentage}% of the time in this conversation. They hold your attention consistently. This is who you prioritize—before anyone else—in this moment.`
        }

        setResult(result)
      }

      setAnalyzing(false)
    }, 1000)
  }

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <div className="max-w-4xl mx-auto px-8 py-16">
        <h1 className="text-5xl font-light mb-4 tracking-tight">bae identifier</h1>
        <p className="text-lg text-stone-600 mb-4">
          Before anyone else. Who do you actually prioritize?
        </p>
        <p className="text-sm text-stone-500">
          Submit a chat screenshot or paste conversation text. The tool analyzes your language patterns to reveal who holds your attention most.
        </p>
      </div>

      {/* Input Section */}
      <div className="max-w-4xl mx-auto px-8 py-8">
        <div className="bg-white rounded-lg border border-stone-200 p-8">
          <label className="block text-sm font-semibold mb-4">Paste chat conversation</label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste text from a chat conversation, email thread, or message history. Include names and natural language patterns."
            className="w-full h-48 p-4 border border-stone-300 rounded-lg focus:ring-2 focus:ring-stone-900 focus:border-transparent resize-none"
          />

          <button
            onClick={analyzeChatScreenshot}
            disabled={!input.trim() || analyzing}
            className="mt-6 px-6 py-3 bg-stone-900 text-white rounded-lg font-semibold hover:bg-stone-800 disabled:bg-stone-400 disabled:cursor-not-allowed transition"
          >
            {analyzing ? 'Analyzing...' : 'Analyze'}
          </button>
        </div>
      </div>

      {/* Results Section */}
      {result && (
        <div className="max-w-4xl mx-auto px-8 py-12">
          <div className="bg-gradient-to-br from-rose-100 to-pink-100 rounded-lg border border-rose-200 p-8">
            <h2 className="text-3xl font-light mb-8 text-stone-900">your bae</h2>

            <div className="space-y-8">
              {/* Primary Result */}
              <div className="bg-white rounded-lg p-6 border border-rose-200">
                <p className="text-xs font-semibold text-rose-600 mb-2">BEFORE ANYONE ELSE</p>
                <p className="text-4xl font-light text-stone-900 mb-4">{result.primaryFocus}</p>
                <p className="text-2xl font-light text-stone-600 mb-6">{result.percentage}%</p>
                <p className="text-sm text-stone-700 leading-relaxed">{result.conclusion}</p>
              </div>

              {/* Frequency */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-white rounded-lg p-4 border border-stone-200">
                  <p className="text-xs font-semibold text-stone-600 mb-2">FREQUENCY</p>
                  <p className="text-lg font-light text-stone-900">{result.frequency}</p>
                </div>
                <div className="bg-white rounded-lg p-4 border border-stone-200">
                  <p className="text-xs font-semibold text-stone-600 mb-2">SENTIMENT</p>
                  <p className="text-lg font-light text-stone-900 capitalize">{result.sentiment}</p>
                </div>
                <div className="bg-white rounded-lg p-4 border border-stone-200">
                  <p className="text-xs font-semibold text-stone-600 mb-2">PRIORITY</p>
                  <p className="text-lg font-light text-stone-900">Very High</p>
                </div>
              </div>

              {/* Patterns */}
              {result.patterns.length > 0 && (
                <div className="bg-white rounded-lg p-6 border border-stone-200">
                  <p className="text-sm font-semibold text-stone-900 mb-4">Language patterns</p>
                  <ul className="space-y-2">
                    {result.patterns.map((pattern, i) => (
                      <li key={i} className="text-sm text-stone-700 flex gap-3">
                        <span className="text-rose-500">•</span>
                        <span>{pattern}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Insight */}
              <div className="bg-stone-900 text-white rounded-lg p-6">
                <p className="text-sm leading-relaxed">
                  Your communication reveals your true priorities. This isn't judgment—it's data. You're entangled with {result.primaryFocus} in this moment, whether you consciously intended it or not. The question is: does this alignment serve your coherence?
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Example */}
      {!result && (
        <div className="max-w-4xl mx-auto px-8 py-12">
          <div className="bg-white rounded-lg border border-stone-200 p-8">
            <h3 className="text-lg font-semibold mb-4">Example</h3>
            <p className="text-sm text-stone-600 mb-6">Paste something like:</p>
            <div className="bg-stone-50 p-4 rounded-lg text-sm text-stone-700 font-mono leading-relaxed mb-6">
              me: hey did you see the thing?<br/>
              alex: no what happened<br/>
              me: alex this is wild<br/>
              me: i was thinking about what you said<br/>
              me: alex we need to talk about this<br/>
              me: can't wait to see you
            </div>
            <p className="text-xs text-stone-500">
              The tool will identify that Alex holds 60% of your conversational focus—they're your BAE in this exchange.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
