const ITEMS: [string, string, string][] = [
  ["the natural bias", "/natural-bias", "skincare and hemp, from plants. reserve, no charge."],
  ["courses", "/courses", "three courses — mind as displacement, design as displacement, designing the mind (cognitive psychology). every module free to read; all three textbooks $29."],
  ["ai integration services", "/work/build", "one working ai feature, in your product. $3,500, refund if it doesn't ship."],
]

const PANEL: React.CSSProperties = { display: "block", padding: "18px 20px", borderRadius: 14, background: "rgba(255,255,255,0.38)", backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)", border: "1px solid rgba(255,255,255,0.6)", boxShadow: "0 8px 40px rgba(24,24,26,0.06)" }

export default function Shop() {
  return (
    <div className="max-w-2xl mx-auto space-y-6" style={{ color: "#3a3a36" }}>
      <p style={{ fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase", color: "#6b6b64" }}>// shop</p>
      <div className="space-y-3">
        {ITEMS.map(([name, href, line]) => (
          <a key={href} href={href} style={PANEL}>
            <span style={{ color: "#18181a", fontWeight: 500 }}>{name}</span>
            <p style={{ color: "#6b6b64", fontSize: 14, marginTop: 4 }}>{line}</p>
          </a>
        ))}
      </div>
    </div>
  )
}
