'use client'

import { useState, useRef, useEffect } from 'react'

interface Message {
  role: 'user' | 'assistant'
  content: string
  coherence?: number
}

type Context = 'general' | 'coherence' | 'fear' | 'formation' | 'decide' | 'watch'

const contexts: Record<Context, string> = {
  general: 'General guidance',
  coherence: 'Coherence & entanglement',
  fear: 'Fear appreciation',
  formation: 'Formation & gratitude',
  decide: 'Y→X decisions',
  watch: 'Learning & research',
}

export default function AiChat() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [context, setContext] = useState<Context>('general')
  const [model, setModel] = useState('qwen')
  const [error, setError] = useState('')
  const [aiCoherence, setAiCoherence] = useState(0)
  const [messageCount, setMessageCount] = useState(0)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || loading) return

    const userMessage = { role: 'user' as const, content: input }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/ollama', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: messages.map(m => ({ role: m.role, content: m.content })),
          model,
          context,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        setError(data.error || 'Failed to get response')
        setMessages(prev => prev.slice(0, -1))
        return
      }

      const data = await response.json()
      const newMessage: Message = { role: 'assistant', content: data.message, coherence: data.coherence }
      setMessages(prev => [...prev, newMessage])

      // Track AI coherence over time
      setMessageCount(prev => prev + 1)
      if (data.coherence) {
        setAiCoherence(prev => (prev * (messageCount) + data.coherence) / (messageCount + 1))
      }
    } catch (err) {
      setError('Connection error. Make sure Ollama is running: ollama serve')
      setMessages(prev => prev.slice(0, -1))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', fontFamily: 'var(--font-mono), monospace', color: '#18181a', background: '#f4f4f1' }}>
      {/* Header */}
      <header style={{ padding: '20px 40px', borderBottom: '1px solid #d8d6cd', background: '#fff' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <a href="/" style={{ textDecoration: 'none', color: '#18181a', fontWeight: 600 }}>← back</a>
          {messageCount > 0 && (
            <div style={{ fontSize: 12, color: aiCoherence > 0.7 ? '#44b08a' : aiCoherence > 0.5 ? '#f3c03e' : '#db3a2a' }}>
              AI coherence: {(aiCoherence * 100).toFixed(0)}% ({messageCount} msg{messageCount !== 1 ? 's' : ''})
            </div>
          )}
        </div>
        <h1 style={{ fontSize: '1.8em', fontWeight: 400, margin: '0 0 0 0', letterSpacing: '-.02em' }}>ai tailoring studio</h1>
        <p style={{ fontSize: 12, color: '#9a988f', margin: '8px 0 0 0' }}>learn to use ai for phronesis</p>
      </header>

      {/* Controls */}
      <div style={{ padding: '20px 40px', background: '#fff', borderBottom: '1px solid #d8d6cd', display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
        <div>
          <label style={{ fontSize: 11, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>Context</label>
          <select value={context} onChange={e => setContext(e.target.value as Context)} style={{ padding: '8px 12px', border: '1px solid #d8d6cd', borderRadius: 4, fontSize: 13, fontFamily: 'inherit' }}>
            {Object.entries(contexts).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>
        <div>
          <label style={{ fontSize: 11, color: '#9a988f', letterSpacing: '.08em', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>Model</label>
          <select value={model} onChange={e => setModel(e.target.value)} style={{ padding: '8px 12px', border: '1px solid #d8d6cd', borderRadius: 4, fontSize: 13, fontFamily: 'inherit' }}>
            <option value="qwen">Qwen</option>
            <option value="llama2">Llama 2</option>
            <option value="mistral">Mistral</option>
          </select>
        </div>
      </div>

      {/* Chat */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '40px', maxWidth: '800px', margin: '0 auto', width: '100%' }}>
        {messages.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#9a988f', paddingTop: '60px' }}>
            <p style={{ fontSize: 14, marginBottom: 16 }}>Welcome to the AI tailoring studio</p>
            <p style={{ fontSize: 12, lineHeight: 1.6 }}>Use AI to deepen your practice.
              <br />Ask about coherence, fear, formation, decisions.
              <br />The AI will answer from phronesis perspective.</p>
          </div>
        ) : (
          messages.map((msg, i) => (
            <div key={i} style={{ marginBottom: '24px' }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: msg.role === 'user' ? '#18181a' : '#db3a2a', letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>{msg.role === 'user' ? 'You' : 'AI'}</span>
                {msg.role === 'assistant' && msg.coherence !== undefined && (
                  <span style={{ fontSize: 10, color: msg.coherence > 0.7 ? '#44b08a' : msg.coherence > 0.5 ? '#f3c03e' : '#db3a2a', fontWeight: 400 }}>
                    coherence: {(msg.coherence * 100).toFixed(0)}%
                  </span>
                )}
              </div>
              <p style={{ fontSize: 13, color: '#18181a', lineHeight: 1.6, margin: 0, whiteSpace: 'pre-wrap' }}>{msg.content}</p>
            </div>
          ))
        )}
        {loading && (
          <div style={{ fontSize: 12, color: '#9a988f', fontStyle: 'italic' }}>thinking...</div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Error */}
      {error && (
        <div style={{ padding: '16px 40px', background: 'rgba(219, 58, 42, 0.1)', border: '1px solid #db3a2a', color: '#db3a2a', fontSize: 12 }}>
          {error}
        </div>
      )}

      {/* Input */}
      <div style={{ padding: '20px 40px', background: '#fff', borderTop: '1px solid #d8d6cd' }}>
        <div style={{ display: 'flex', gap: '12px', maxWidth: '800px', margin: '0 auto' }}>
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            placeholder="Ask about your practice..."
            style={{ flex: 1, padding: '12px', border: '1px solid #d8d6cd', borderRadius: 6, fontSize: 13, fontFamily: 'inherit' }}
            disabled={loading}
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            style={{ padding: '12px 24px', background: '#18181a', color: '#fff', border: 'none', borderRadius: 6, fontSize: 13, fontWeight: 600, cursor: loading ? 'default' : 'pointer', opacity: loading || !input.trim() ? 0.5 : 1 }}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  )
}
