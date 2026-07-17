'use client'

import React from 'react'

export default function Pamphlet() {
  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Print Button */}
      <div className="sticky top-0 bg-white border-b border-stone-200 p-4 print:hidden">
        <button
          onClick={handlePrint}
          className="px-4 py-2 bg-stone-900 text-white rounded text-sm font-semibold hover:bg-stone-800"
        >
          Download PDF
        </button>
      </div>

      {/* Pamphlet Content */}
      <div className="max-w-4xl mx-auto">
        {/* Page 1: Cover */}
        <div className="min-h-screen flex flex-col justify-center items-center p-8 text-center page-break">
          <div className="mb-8">
            <div className="h-1 w-12 bg-gradient-to-r from-red-500 via-green-500 to-blue-500 mx-auto mb-8 rounded"></div>
          </div>
          <h1 className="text-6xl font-light mb-4 tracking-tight">phronesis</h1>
          <p className="text-2xl text-stone-600 mb-8 font-light">you are entangled</p>
          <p className="text-sm text-stone-500 max-w-md leading-relaxed mb-12">
            coherence through connection. infrastructure for belonging. resilient adaptation is intelligence.
          </p>
          <p className="text-xs text-stone-400">perfection is temporal placement, not state</p>
        </div>

        {/* Page 2: The Problem */}
        <div className="min-h-screen flex flex-col justify-center p-8 page-break">
          <h2 className="text-4xl font-light mb-8 tracking-tight">the entanglement crisis</h2>
          <div className="space-y-6 text-stone-700 leading-relaxed">
            <p>
              You are not an individual who happens to be social. You are fundamentally relational. Your nervous system was formed by others. Your thoughts emerge from entanglement. Your coherence depends on connection.
            </p>
            <p>
              Yet the dominant model treats you as isolated. Optimize yourself. Maximize your output. Heal alone.
            </p>
            <p>
              This fails because your left brain uses your whole brain—analysis requires intuition, frameworks require felt sense, logic requires belonging.
            </p>
            <p className="font-semibold">
              You cannot actualize except in relationship.
            </p>
            <p className="text-sm text-stone-500 mt-8">
              Phronesis is infrastructure for coherence. Not optimization. Not extraction. Connection that makes you real.
            </p>
          </div>
        </div>

        {/* Page 3: The Framework */}
        <div className="min-h-screen flex flex-col justify-center p-8 page-break">
          <h2 className="text-4xl font-light mb-8 tracking-tight">universal pattern</h2>
          <p className="text-stone-600 mb-8 leading-relaxed">
            Every system—nervous, organizational, biological—follows the same rhythm of coherence.
          </p>

          <div className="grid grid-cols-2 gap-6 mb-8">
            <div className="border-l-2 border-stone-300 pl-4">
              <p className="font-semibold text-sm text-stone-900 mb-2">ground state</p>
              <p className="text-xs text-stone-600">where the system sits when coupled oscillators are synchronized. brain pumps heart. heart pumps lungs. lungs power brain.</p>
            </div>
            <div className="border-l-2 border-stone-300 pl-4">
              <p className="font-semibold text-sm text-stone-900 mb-2">displacement</p>
              <p className="text-xs text-stone-600">pulled off by force. nervous systems separate. coherence breaks. the state IS the problem.</p>
            </div>
            <div className="border-l-2 border-stone-300 pl-4">
              <p className="font-semibold text-sm text-stone-900 mb-2">cost of staying</p>
              <p className="text-xs text-stone-600">daily drain. energy required to maintain the broken state. burnout. tension. the tax of incoherence.</p>
            </div>
            <div className="border-l-2 border-stone-300 pl-4">
              <p className="font-semibold text-sm text-stone-900 mb-2">the one move</p>
              <p className="text-xs text-stone-600">highest leverage re-coupling. the smallest change that restores coherence. presence. attention. one breath together.</p>
            </div>
          </div>

          <p className="text-xs text-stone-500">
            This pattern applies universally. Learn to recognize it. Recognize where you are. Find your move.
          </p>
        </div>

        {/* Page 4: The Tools */}
        <div className="min-h-screen flex flex-col justify-center p-8 page-break">
          <h2 className="text-4xl font-light mb-8 tracking-tight">entangled tools</h2>
          <p className="text-stone-600 mb-8 leading-relaxed">
            Digital infrastructure for coherence. Each tool reveals what's underneath.
          </p>

          <div className="space-y-4">
            <div className="border-b border-stone-200 pb-3">
              <p className="font-semibold text-sm mb-1">Alice</p>
              <p className="text-xs text-stone-600">presence + guidance. she is entangled with you. she searches wisdom, holds both analysis and intuition, helps you know formation and find belonging.</p>
            </div>
            <div className="border-b border-stone-200 pb-3">
              <p className="font-semibold text-sm mb-1">Styler</p>
              <p className="text-xs text-stone-600">aesthetic coherence. scan your current state, discover aligned styles, find them. complete the aesthetic across domains.</p>
            </div>
            <div className="border-b border-stone-200 pb-3">
              <p className="font-semibold text-sm mb-1">Vegan Profiler</p>
              <p className="text-xs text-stone-600">eating ecosystem. from nutrition to cookware to sourcing. your food is part of your coherence.</p>
            </div>
            <div className="border-b border-stone-200 pb-3">
              <p className="font-semibold text-sm mb-1">BAE Identifier</p>
              <p className="text-xs text-stone-600">relational truth. submit a chat. discover who you actually prioritize. before anyone else.</p>
            </div>
            <div className="pb-3">
              <p className="font-semibold text-sm mb-1">Group Suggester</p>
              <p className="text-xs text-stone-600">collective coherence. organic recommendations based on shared nervous system state. what the group actually needs.</p>
            </div>
          </div>
        </div>

        {/* Page 5: Products & Values */}
        <div className="min-h-screen flex flex-col justify-center p-8 page-break">
          <h2 className="text-4xl font-light mb-8 tracking-tight">resilient things</h2>
          <p className="text-stone-600 mb-8 leading-relaxed">
            Physical products that embody coherence. Natural materials. Adaptive design.
          </p>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div>
              <p className="font-semibold text-sm text-stone-900 mb-1">The Natural Bias</p>
              <p className="text-xs text-stone-600">skincare + hemp. reserve, no charge.</p>
            </div>
            <div>
              <p className="font-semibold text-sm text-stone-900 mb-1">Mush Foame</p>
              <p className="text-xs text-stone-600">mushroom foam. building materials. resilient.</p>
            </div>
            <div>
              <p className="font-semibold text-sm text-stone-900 mb-1">Hemp Foam</p>
              <p className="text-xs text-stone-600">seating + building. natural adaptability.</p>
            </div>
            <div>
              <p className="font-semibold text-sm text-stone-900 mb-1">Animal Device</p>
              <p className="text-xs text-stone-600">one-wheel balance. for all creatures.</p>
            </div>
            <div>
              <p className="font-semibold text-sm text-stone-900 mb-1">Rhythm Phone</p>
              <p className="text-xs text-stone-600">rhythm-based auth. your pattern, your access.</p>
            </div>
            <div>
              <p className="font-semibold text-sm text-stone-900 mb-1">Portrait Frame</p>
              <p className="text-xs text-stone-600">instant capture + display. presence made tangible.</p>
            </div>
          </div>

          <div className="bg-stone-50 border border-stone-200 p-4 rounded text-xs text-stone-700">
            <p className="font-semibold mb-2">Value distribution:</p>
            <p>As the platform matures, input/value ratio approaches zero. Surplus value flows back through the Thank-You Fund to coherence-aligned projects. Gratitude as structure, not extraction.</p>
          </div>
        </div>

        {/* Page 6: Begin */}
        <div className="min-h-screen flex flex-col justify-center items-center p-8 text-center page-break">
          <h2 className="text-4xl font-light mb-8 tracking-tight">stay entangled</h2>

          <div className="max-w-md mb-12">
            <p className="text-stone-700 leading-relaxed mb-8">
              Perfection is temporal placement, not state. Any eye reads time perfectly. All eyes are perfect.
            </p>
            <p className="text-stone-600 leading-relaxed mb-8">
              You are not alone. Your coherence is not your responsibility alone. It emerges in connection.
            </p>
            <p className="text-sm text-stone-500">
              Start with Alice. Discover the framework. Request what you need. Build with others.
            </p>
          </div>

          <div className="space-y-4 mb-12">
            <a href="/field/ai" className="block px-6 py-3 bg-stone-900 text-white rounded text-sm font-semibold hover:bg-stone-800 transition">
              Enter Alice
            </a>
            <a href="/framework" className="block px-6 py-3 border border-stone-900 text-stone-900 rounded text-sm font-semibold hover:bg-stone-50 transition">
              Read the Framework
            </a>
          </div>

          <p className="text-xs text-stone-400">
            phronesis.world<br/>
            quantum psychology. entanglement as coherence. being known makes you real.
          </p>
        </div>
      </div>

      {/* Print Styles */}
      <style jsx>{`
        @media print {
          .page-break {
            page-break-after: always;
            page-break-inside: avoid;
          }

          body {
            margin: 0;
            padding: 0;
          }

          div {
            orphans: 3;
            widows: 3;
          }
        }
      `}</style>
    </div>
  )
}
