'use client'
import { useState } from 'react'

// live — one door to the stream across five platforms. Twitch and Kick embed a
// live/offline player in-page (Twitch is the default window — the FIFA stream);
// Rumble, X, and Instagram have no live embed, so they're watch-buttons out.

const HANDLES = {
  twitch: 'degibug',      // twitch.tv/<this>
  kick: 'degibug',        // kick.com/<this>  · embeds at player.kick.com/<this>
  youtube: 'degibug',     // youtube.com/@<this>
  youtubeChannelId: 'UCRaXAR4VLFp_Eikxg_N5Wuw', // the UC… id the live-embed needs
  rumble: 'degibug',      // rumble.com/user/<this>
  x: 'diego10',           // x.com/<this>
  instagram: 'diego10dt', // instagram.com/<this>
}

type Win = 'twitch' | 'kick' | 'youtube'

const LABEL: React.CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b64', margin: 0 }
const H: React.CSSProperties = { fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: '#18181a' }
const MONO = 'var(--font-mono), monospace'
const RULE = <div aria-hidden style={{ height: 3, borderRadius: 3, background: 'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)' }} />

const PLATFORMS: { key: string; name: string; dot: string; href: string; embeds?: boolean }[] = [
  { key: 'twitch',    name: 'Twitch',    dot: '#9146ff', href: `https://twitch.tv/${HANDLES.twitch}`, embeds: true },
  { key: 'kick',      name: 'Kick',      dot: '#53fc18', href: `https://kick.com/${HANDLES.kick}`, embeds: true },
  { key: 'youtube',   name: 'YouTube',   dot: '#e0322c', href: `https://youtube.com/@${HANDLES.youtube}/live`, embeds: true },
  { key: 'rumble',    name: 'Rumble',    dot: '#85c742', href: `https://rumble.com/user/${HANDLES.rumble}` },
  { key: 'x',         name: 'X',         dot: '#18181a', href: `https://x.com/${HANDLES.x}` },
  { key: 'instagram', name: 'Instagram', dot: '#e1306c', href: `https://instagram.com/${HANDLES.instagram}` },
]

export default function Live() {
  const [win, setWin] = useState<Win>('twitch')

  const src =
    win === 'twitch' ? `https://player.twitch.tv/?channel=${HANDLES.twitch}&parent=phronesis.world&parent=www.phronesis.world&muted=true`
    : win === 'youtube' ? `https://www.youtube.com/embed/live_stream?channel=${HANDLES.youtubeChannelId}`
    : `https://player.kick.com/${HANDLES.kick}`

  const tab: (active: boolean) => React.CSSProperties = (active) => ({
    padding: '5px 13px', borderRadius: 999, border: '1px solid rgba(24,24,26,0.14)',
    background: active ? '#18181a' : 'rgba(255,255,255,0.6)', color: active ? '#fcfcfa' : '#18181a',
    fontFamily: MONO, fontSize: 12.5, cursor: 'pointer',
  })

  return (
    <div className="max-w-2xl mx-auto space-y-6" style={{ color: '#3a3a36' }}>
      <header className="space-y-2">
        <p style={LABEL}>// live</p>
        <h1 style={{ ...H, fontSize: 38, lineHeight: 1.05 }}>live</h1>
        <p style={{ fontSize: 16, lineHeight: 1.55, color: '#52524c' }}>every platform the stream runs on, on one page — FIFA and whatever else is running. The window plays Twitch, Kick, or YouTube; the buttons go to each platform, live or not.</p>
        {RULE}
      </header>

      <div className="flex items-center gap-2">
        <span style={{ ...LABEL, fontSize: 10 }}>window</span>
        <button style={tab(win === 'twitch')} onClick={() => setWin('twitch')}>Twitch</button>
        <button style={tab(win === 'kick')} onClick={() => setWin('kick')}>Kick</button>
        <button style={tab(win === 'youtube')} onClick={() => setWin('youtube')}>YouTube</button>
      </div>

      <div style={{ position: 'relative', width: '100%', aspectRatio: '16 / 9', borderRadius: 14, overflow: 'hidden', border: '1px solid rgba(24,24,26,0.12)', background: '#0d0d10' }}>
        <iframe
          key={win}
          src={src}
          title={`${win} live player`}
          allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
          allowFullScreen
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {PLATFORMS.map(p => (
          <a key={p.key} href={p.href} target="_blank" rel="noopener noreferrer"
            style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '12px 15px', borderRadius: 12, background: 'rgba(255,255,255,0.42)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.6)', color: '#18181a', textDecoration: 'none' }}>
            <span aria-hidden style={{ width: 9, height: 9, borderRadius: '50%', background: p.dot, flexShrink: 0, boxShadow: `0 0 6px ${p.dot}66` }} />
            <span style={{ fontWeight: 500 }}>{p.name}</span>
            <span style={{ marginLeft: 'auto', fontFamily: MONO, fontSize: 12, color: '#6b6b64' }}>{p.embeds ? 'plays here →' : 'watch →'}</span>
          </a>
        ))}
      </div>

      <p style={{ fontSize: 12.5, color: '#6b6b64', lineHeight: 1.6, margin: 0 }}>
        Twitch, Kick, and YouTube play right in the window. Rumble, X, and Instagram open in their own apps — none of them offers a live embed. The stream runs wherever you point your encoder.
      </p>
    </div>
  )
}
