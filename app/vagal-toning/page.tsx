'use client'

import { useState } from 'react'

interface VagalTechnique {
  name: string
  category: string
  duration: string
  frequency: string
  difficulty: string
  vagalBenefit: string
  instructions: string[]
  benefits: string[]
  safety: string
}

const TECHNIQUES: VagalTechnique[] = [
  {
    name: 'Extended Exhale Breathing',
    category: 'Breathing',
    duration: '5-10 minutes',
    frequency: 'Daily, anytime',
    difficulty: 'Easy',
    vagalBenefit: 'Activates vagal brake (rest-digest mode)',
    instructions: [
      'Exhale twice as long as you inhale',
      'Example: Inhale 4 counts, exhale 8 counts',
      'Or inhale 5 counts, exhale 10 counts',
      'Breathe slowly and fully into belly',
      'Continue for 5-10 breaths or 5-10 minutes',
      'Notice: heart rate drops, shoulders relax, mind quiets',
    ],
    benefits: [
      'Parasympathetic activation',
      'Heart rate variability increase',
      'Immediate stress reduction',
      'Sleep preparation',
      'Anxiety regulation',
      'Linked to mandala slow breathing (6-2-6-2)',
    ],
    safety: 'Safe for all. If lightheaded, return to normal breathing. Not recommended during high-stress activity.',
  },
  {
    name: 'Cold Water Immersion',
    category: 'Temperature',
    duration: '30 seconds - 3 minutes',
    frequency: '2-3x per week',
    difficulty: 'Hard',
    vagalBenefit: 'Strengthens vagal resilience through hormesis',
    instructions: [
      'Start with cold shower or ice bath',
      'Beginners: 30 seconds cold at end of hot shower',
      'Intermediate: 1-2 minutes full cold immersion',
      'Advanced: 3+ minutes in 5-10°C water',
      'Breathe slowly through the cold (extended exhale helps)',
      'Exit when breathing becomes difficult',
      'Warm up gradually',
    ],
    benefits: [
      'Vagal tone strengthening',
      'Anti-inflammatory response',
      'Immune system activation',
      'Brown fat activation',
      'Nervous system resilience',
      'Mood improvement (dopamine release)',
    ],
    safety: 'Start slowly. Not for those with heart conditions, pregnant women, or severe anxiety. Never force breathing.',
  },
  {
    name: 'Humming & Chanting',
    category: 'Vocalization',
    duration: '5-10 minutes',
    frequency: 'Daily',
    difficulty: 'Easy',
    vagalBenefit: 'Vibration stimulates vagus at throat (pharynx)',
    instructions: [
      'Hum continuously for 5-10 seconds',
      'Then breathe in',
      'Repeat 5-10 times',
      'Or: Chant "OM" or "AUM" (3-5 seconds per breath)',
      'Feel vibration in throat and head',
      'Or: Sing sustained vowels (ahhh, ohhh, uuuu)',
      'Volume doesn\'t matter; consistency does',
    ],
    benefits: [
      'Vagus stimulation via pharyngeal branch',
      'Vocal cord activation',
      'Coherent resonance',
      'Anxiety reduction',
      'Sleep improvement',
      'Social bonding when done together',
    ],
    safety: 'Completely safe. Can be done anytime. Integrates with somatic practices and group singing.',
  },
  {
    name: 'Gargling',
    category: 'Pharyngeal',
    duration: '30 seconds per session',
    frequency: '2-3x daily',
    difficulty: 'Easy',
    vagalBenefit: 'Direct pharyngeal/laryngeal vagus stimulation',
    instructions: [
      'Fill mouth with water (room temp or warm)',
      'Tilt head back slightly',
      'Gargle vigorously for 30-60 seconds',
      'Feel the back of throat vibrating',
      'Swallow, repeat 2-3 times',
      'Can use salt water (gentle throat support)',
      'Best after meals',
    ],
    benefits: [
      'Vagus stimulation at pharynx and larynx',
      'Throat muscle strengthening',
      'Immediate vagal tone increase',
      'Simple and quick',
      'Can be done throughout day',
      'Combines with humming for dual stimulation',
    ],
    safety: 'Completely safe. Good for singers and public speakers. Throat-friendly.',
  },
  {
    name: 'Slow Neck Stretches',
    category: 'Movement',
    duration: '5 minutes',
    frequency: 'Daily',
    difficulty: 'Easy',
    vagalBenefit: 'Releases cervical tension, improves vagal flow',
    instructions: [
      'Sit comfortably, spine straight',
      'Slow head turn to right (5 seconds), hold (5 seconds), return',
      'Slow head turn to left (same)',
      'Slow head tilt to right ear toward shoulder (no forcing)',
      'Slow head tilt to left',
      'Slow gentle forward fold (chin toward chest)',
      'Hold each 10-15 seconds, repeat 3x',
      'Combine with extended exhale breathing',
    ],
    benefits: [
      'Vagus nerve space opening',
      'Cervical tension release',
      'Improved blood flow',
      'Posture correction',
      'Nervous system regulation',
      'Pairs with breath work',
    ],
    safety: 'Move slowly, never force. Stop if pain occurs. Gentle stretching only.',
  },
  {
    name: 'Valsalva Maneuver',
    category: 'Pressure',
    duration: '10-15 seconds',
    frequency: 'As needed (max 2-3x daily)',
    difficulty: 'Medium',
    vagalBenefit: 'Stimulates vagal response via pressure changes',
    instructions: [
      'Take full breath in',
      'Close mouth, pinch nose',
      'Gently push air out (creating pressure without releasing)',
      'Hold for 10-15 seconds',
      'Release: sudden pressure drop stimulates vagus',
      'Breathe normally',
      'Wait 1 minute before repeating',
      'Or: Push down hard then release (straining action)',
    ],
    benefits: [
      'Rapid vagal stimulation',
      'Heart rate regulation (can slow racing heart)',
      'Immediate calming effect',
      'Useful in moments of panic or high activation',
      'No equipment needed',
    ],
    safety: 'Use cautiously. Not for those with high blood pressure or heart conditions. Max 2-3x daily. Consult doctor if unsure.',
  },
]

export default function VagalToning() {
  const [selected, setSelected] = useState<string | null>(null)

  const guide = TECHNIQUES.find(t => t.name === selected)
  const categories = Array.from(new Set(TECHNIQUES.map(t => t.category)))

  return (
    <div style={{ minHeight: '100vh', padding: '40px', fontFamily: 'var(--font-mono), monospace', color: '#18181a', background: '#f4f4f1' }}>
      <header style={{ marginBottom: '60px' }}>
        <a href="/" style={{ textDecoration: 'none', color: '#18181a', fontWeight: 600, fontSize: 14 }}>← back</a>
        <h1 style={{ fontSize: '2.4em', fontWeight: 400, margin: '20px 0 0 0', letterSpacing: '-.02em' }}>vagal toning</h1>
        <p style={{ fontSize: 12, color: '#9a988f', margin: '8px 0 0 0' }}>activate the nerve of rest & digest</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '60px', maxWidth: '1400px' }}>
        {/* Left: Technique selector */}
        <div>
          <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 20px 0' }}>Techniques</p>

          {categories.map(category => (
            <div key={category} style={{ marginBottom: '32px' }}>
              <p style={{ fontSize: 11, fontWeight: 600, color: '#6b6b64', textTransform: 'capitalize', margin: '0 0 12px 0' }}>{category}</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                {TECHNIQUES.filter(t => t.category === category).map(technique => (
                  <button
                    key={technique.name}
                    onClick={() => setSelected(technique.name)}
                    style={{
                      padding: '12px',
                      background: selected === technique.name ? '#18181a' : '#fff',
                      color: selected === technique.name ? '#fff' : '#18181a',
                      border: `1px solid ${selected === technique.name ? '#18181a' : '#d8d6cd'}`,
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontFamily: 'inherit',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.2s',
                    }}
                    onMouseOver={(e) => {
                      if (selected !== technique.name) {
                        (e.currentTarget as HTMLElement).style.background = '#f9fafb'
                      }
                    }}
                    onMouseOut={(e) => {
                      if (selected !== technique.name) {
                        (e.currentTarget as HTMLElement).style.background = '#fff'
                      }
                    }}
                  >
                    <div style={{ fontWeight: 600, marginBottom: '4px' }}>{technique.name}</div>
                    <div style={{ fontSize: '11px', color: selected === technique.name ? 'rgba(255,255,255,0.7)' : '#9a988f' }}>
                      {technique.duration}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Right: Technique details */}
        <div>
          {guide ? (
            <>
              <div style={{ padding: '24px', background: '#fff', border: '1px solid #d8d6cd', borderRadius: '8px', marginBottom: '24px' }}>
                <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 12px 0' }}>Overview</p>
                <h2 style={{ fontSize: '22px', fontWeight: 600, color: '#18181a', margin: '0 0 16px 0' }}>{guide.name}</h2>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', fontSize: '12px', marginBottom: '16px' }}>
                  <div>
                    <p style={{ color: '#9a988f', margin: '0 0 4px 0' }}>Duration</p>
                    <p style={{ fontWeight: 600, color: '#18181a', margin: 0 }}>{guide.duration}</p>
                  </div>
                  <div>
                    <p style={{ color: '#9a988f', margin: '0 0 4px 0' }}>Frequency</p>
                    <p style={{ fontWeight: 600, color: '#18181a', margin: 0 }}>{guide.frequency}</p>
                  </div>
                  <div>
                    <p style={{ color: '#9a988f', margin: '0 0 4px 0' }}>Difficulty</p>
                    <p style={{ fontWeight: 600, color: '#18181a', margin: 0 }}>{guide.difficulty}</p>
                  </div>
                  <div>
                    <p style={{ color: '#9a988f', margin: '0 0 4px 0' }}>Vagal benefit</p>
                    <p style={{ fontWeight: 600, color: '#db3a2a', margin: 0 }}>{guide.vagalBenefit}</p>
                  </div>
                </div>
              </div>

              {/* Instructions */}
              <div style={{ marginBottom: '24px' }}>
                <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 12px 0' }}>How to do it</p>
                <ol style={{ fontSize: '12px', color: '#6b6b64', lineHeight: 1.8, margin: 0, paddingLeft: '20px' }}>
                  {guide.instructions.map((step, i) => (
                    <li key={i} style={{ marginBottom: '8px' }}>{step}</li>
                  ))}
                </ol>
              </div>

              {/* Benefits */}
              <div style={{ marginBottom: '24px' }}>
                <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 12px 0' }}>Health benefits</p>
                <ul style={{ fontSize: '12px', color: '#6b6b64', lineHeight: 1.8, margin: 0, paddingLeft: '20px' }}>
                  {guide.benefits.map((benefit, i) => (
                    <li key={i}>{benefit}</li>
                  ))}
                </ul>
              </div>

              {/* Safety */}
              <div style={{ padding: '16px', background: 'rgba(212, 58, 42, 0.05)', border: '1px solid #db3a2a', borderRadius: '6px' }}>
                <p style={{ fontSize: 11, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 8px 0' }}>Safety</p>
                <p style={{ fontSize: '12px', color: '#6b6b64', margin: 0, lineHeight: 1.6 }}>{guide.safety}</p>
              </div>
            </>
          ) : (
            <div style={{ padding: '40px', textAlign: 'center', color: '#9a988f' }}>
              <p style={{ fontSize: '13px', lineHeight: 1.6 }}>select a technique to activate your vagus nerve</p>
            </div>
          )}
        </div>
      </div>

      {/* Info section */}
      <div style={{ marginTop: '100px', maxWidth: '900px', padding: '32px', background: 'rgba(212, 58, 42, 0.05)', border: '1px solid #db3a2a', borderRadius: '8px' }}>
        <p style={{ fontSize: 12, fontWeight: 600, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 16px 0' }}>The vagus nerve</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px', fontSize: '12px', color: '#6b6b64', lineHeight: 1.6 }}>
          <div>
            <p style={{ fontWeight: 600, color: '#18181a', marginBottom: '8px' }}>What it does</p>
            <p style={{ margin: 0 }}>Longest cranial nerve. Connects brain to heart, lungs, stomach, gut. Carries 80% parasympathetic signals. "Rest and digest" mode. The highway between nervous system and entanglement.</p>
          </div>
          <div>
            <p style={{ fontWeight: 600, color: '#18181a', marginBottom: '8px' }}>Vagal tone</p>
            <p style={{ margin: 0 }}>Strength of vagal function. High tone = better emotional regulation, lower inflammation, faster heart rate recovery, better sleep, stronger immunity. Low tone = anxiety, poor digestion, inflammation.</p>
          </div>
          <div>
            <p style={{ fontWeight: 600, color: '#18181a', marginBottom: '8px' }}>Stimulation effects</p>
            <p style={{ margin: 0 }}>Heart rate slows. Blood pressure drops. Inflammation decreases. Digestion improves. Mood stabilizes. Sleep deepens. Presence increases. Entanglement with others strengthens.</p>
          </div>
          <div>
            <p style={{ fontWeight: 600, color: '#18181a', marginBottom: '8px' }}>Integration</p>
            <p style={{ margin: 0 }}>Extended exhale breathing (tied to mandala). Cold exposure activates resilience. Gargling + humming direct stimulation. All techniques compound: start with breathing, add others as capacity builds.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
