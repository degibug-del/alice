'use client'

import React, { useState } from 'react'

export default function DoOrLove() {
  const [selected, setSelected] = useState<'do' | 'love' | null>(null)

  const doFrame = {
    title: 'Do',
    subtitle: 'Action. Execution. Movement.',
    description: 'The move. The smallest change that restores coherence. You identify displacement and you act to re-couple. You do the thing.',
    examples: [
      'Call the person you\'ve been avoiding',
      'Change your environment (move, rearrange, leave)',
      'Start the project that\'s been stuck',
      'Make the decision that\'s been pending',
      'Take the leap'
    ],
    cost: 'Courage. Discomfort. Breaking inertia.',
    when: 'When the system is displaced and requires re-coupling. When waiting costs more than doing.',
    color: 'from-amber-100 to-orange-100'
  }

  const loveFrame = {
    title: 'Love',
    subtitle: 'Presence. Connection. Witness.',
    description: 'Being entangled with another nervous system. Holding space. Not fixing, not changing—just being truly present. Your coherence emerges from their presence, theirs from yours.',
    examples: [
      'Listen without fixing',
      'Be in the same room without agenda',
      'Hold someone\'s attention fully',
      'Witness their fear without trying to remove it',
      'Show up, every time'
    ],
    cost: 'Vulnerability. Availability. Your own coherence on the line.',
    when: 'When displacement is relational. When the person needs to be known, not to be changed. When presence IS the re-coupling.',
    color: 'from-rose-100 to-pink-100'
  }

  const eitherOr = [
    {
      situation: 'Someone is stuck in a pattern',
      do: 'Give them a framework, a tool, a path forward',
      love: 'Just listen. Be present. Let them feel truly known.',
      tension: 'They might need both. Action without presence feels cold. Presence without movement can enable stagnation.'
    },
    {
      situation: 'You are displaced (off coherence)',
      do: 'Identify the move. Take it. Re-couple.',
      love: 'Ask for help. Let someone else\'s presence help you re-couple.',
      tension: 'Doing alone can bypass the relational layer. Waiting for love can keep you stuck.'
    },
    {
      situation: 'A team/group is incoherent',
      do: 'Restructure. Change roles. Make decisions.',
      love: 'Build trust. Create safety. Let coherence emerge from connection.',
      tension: 'Structural changes without relational foundation fail. Relational work without structural clarity is ineffective.'
    },
    {
      situation: 'You need to move on (end a relationship, leave a situation)',
      do: 'Make the hard move. Leave. Close the door.',
      love: 'Do it with presence. Witness what you\'re leaving. Honor the entanglement that was there.',
      tension: 'Clean breaks without love create wounds. Staying indefinitely out of love prevents both people\'s coherence.'
    }
  ]

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <div className="max-w-4xl mx-auto px-8 py-20">
        <h1 className="text-5xl font-light mb-4 tracking-tight">do or love</h1>
        <p className="text-lg text-stone-600 mb-8">
          The only two moves. Every choice reduces to one.
        </p>
        <p className="text-sm text-stone-500">
          Perfection is temporal placement. Sometimes the right move is to act. Sometimes it's to witness. The intelligence is knowing which.
        </p>
      </div>

      {/* Two Frames */}
      <div className="max-w-4xl mx-auto px-8 py-12">
        <div className="grid grid-cols-2 gap-8 mb-16">
          {/* Do Frame */}
          <button
            onClick={() => setSelected('do')}
            className={`p-8 rounded-lg border-2 transition cursor-pointer ${
              selected === 'do'
                ? 'border-amber-400 bg-amber-50'
                : 'border-stone-200 bg-white hover:border-amber-300'
            }`}
          >
            <h2 className="text-3xl font-light mb-2">{doFrame.title}</h2>
            <p className="text-sm text-stone-500 mb-4">{doFrame.subtitle}</p>
            <p className="text-sm text-stone-700 leading-relaxed">{doFrame.description}</p>
          </button>

          {/* Love Frame */}
          <button
            onClick={() => setSelected('love')}
            className={`p-8 rounded-lg border-2 transition cursor-pointer ${
              selected === 'love'
                ? 'border-rose-400 bg-rose-50'
                : 'border-stone-200 bg-white hover:border-rose-300'
            }`}
          >
            <h2 className="text-3xl font-light mb-2">{loveFrame.title}</h2>
            <p className="text-sm text-stone-500 mb-4">{loveFrame.subtitle}</p>
            <p className="text-sm text-stone-700 leading-relaxed">{loveFrame.description}</p>
          </button>
        </div>

        {/* Detailed View */}
        {selected && (
          <div className={`p-8 rounded-lg bg-gradient-to-br ${selected === 'do' ? doFrame.color : loveFrame.color} mb-16 border border-stone-200`}>
            <div className="max-w-2xl">
              <h3 className="text-2xl font-light mb-6">{selected === 'do' ? doFrame.title : loveFrame.title} in detail</h3>

              <div className="mb-8">
                <h4 className="font-semibold text-sm mb-3">What this looks like:</h4>
                <ul className="space-y-2">
                  {(selected === 'do' ? doFrame.examples : loveFrame.examples).map((ex, i) => (
                    <li key={i} className="text-sm text-stone-700 flex gap-3">
                      <span className="text-stone-400">•</span>
                      <span>{ex}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mb-8">
                <h4 className="font-semibold text-sm mb-2">The cost:</h4>
                <p className="text-sm text-stone-700">{selected === 'do' ? doFrame.cost : loveFrame.cost}</p>
              </div>

              <div>
                <h4 className="font-semibold text-sm mb-2">When to choose this:</h4>
                <p className="text-sm text-stone-700">{selected === 'do' ? doFrame.when : loveFrame.when}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* The Tension */}
      <div className="bg-white border-t border-stone-200 py-16">
        <div className="max-w-4xl mx-auto px-8">
          <h2 className="text-3xl font-light mb-12">the real situations</h2>

          <div className="space-y-12">
            {eitherOr.map((situation, i) => (
              <div key={i} className="border-l-4 border-stone-300 pl-8">
                <h3 className="text-lg font-semibold mb-4 text-stone-900">{situation.situation}</h3>

                <div className="grid grid-cols-2 gap-8 mb-6">
                  <div>
                    <p className="text-xs font-semibold text-amber-600 mb-2">DO</p>
                    <p className="text-sm text-stone-700">{situation.do}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-rose-600 mb-2">LOVE</p>
                    <p className="text-sm text-stone-700">{situation.love}</p>
                  </div>
                </div>

                <div className="bg-stone-50 p-4 rounded border border-stone-200">
                  <p className="text-xs font-semibold text-stone-600 mb-2">THE TENSION</p>
                  <p className="text-sm text-stone-700">{situation.tension}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Closing */}
      <div className="max-w-4xl mx-auto px-8 py-16 text-center">
        <h2 className="text-3xl font-light mb-8">the determiner</h2>
        <p className="text-lg text-stone-600 mb-8 max-w-2xl mx-auto leading-relaxed">
          Phronesis is the intelligence to know which move is coherence in this moment. Not Do, not Love—but the wisdom to know when presence IS the action, and when action IS the presence.
        </p>
        <p className="text-sm text-stone-500">
          Every situation asks: what does this nervous system need from me right now? The answer is always either Do or Love. Sometimes both. The skill is discernment.
        </p>
      </div>
    </div>
  )
}
