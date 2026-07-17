export const metadata = {
  title: "the compost room · phronesis",
  description: "A record of everything phronesis tried and then cut. Nothing is deleted — the source is kept, each entry says what it was and why it was cut, and anything may be reinstated.",
  openGraph: {
    images: ['/og-home.png'],
    title: "the compost room · phronesis",
    description: "Everything phronesis tried and then cut. Nothing is deleted.",
  },
}

const ITEMS: [string, string][] = [
  ["pack", "A circle-packing game — click to fill a square with circles, no overlaps, scored against the mathematically proven hexagonal packing limit. Built to be a new geometry game. Cut immediately: the page led with citations and scoring rules before any play, and read as a lesson rather than a game."],
  ["orbit", "A second map drawing every page as a point of light on a dark screen, nearly identical to showcase — same pages, same idea, a different layout algorithm. Cut as the redundant twin before showcase itself was later cut too."],
  ["cross", "A card-computer field toy — type a word, watch a small field heat up, get a line of reflective text back. Was the first, flagship card on an earlier homepage. Superseded by alice's more developed version of the same idea, not weak on its own."],
  ["weave", "An animated glass-weave pattern plus three lines about weaving being the pinnacle of technology. No mechanic, no argument — just mood. The thinnest page the site ever had."],
  ["artwall", "A shared canvas anyone could paint on together. Its page had already quietly disappeared; the backend kept running for nobody. Found in an audit, retired properly."],
  ["artlist", "\"Sign up 4 our artlist!\" — an email list on the home page. Removed on request, backend and all."],
  ["the tutoring offer", "A $100/hr live tutoring link on the laserbrain guide page. Cut alongside the artlist."],
  ["mastery-capstone", "A capstone course meant to be \"taught by alice\" — she'd read where you were and mirror it back. Retired for a plainer reason: the courses read better as just reading. No AI-guide layer needed on top of them."],
  ["get-displacement", "\"Your copy\" — the whole course and the displacement sheet, combined onto one page. Folded back into the separate pages it drew from."],
  ["today", "A page for the theme of the day. Meant to fold into /survey eventually — but survey became a different, real thing (the feedback form) before that happened. This idea is still just sitting here, unclaimed."],
  ["orb", "The first object on this site rendered in its translucent glass style — a sphere with a specular highlight that followed the cursor. A small proof that the glass look could hold a real 3D-feeling object, not just flat panels."],
  ["\"the deck\"", "An early version of the whole site rendered as a deck of cards, one per page. Traded for the plainer four-door home page you land on now."],
  ["the wire", "A small model of Hebbian wiring — a network that strengthens the links it uses and prunes the rest. Folded into brain magnets, the site's other memory model, on request. /field/wire now redirects there."],
  ["phronesis ask", "Say the slogan aloud; alice read your prosody and answered. Cut on request."],
  ["the mirror", "Reflected the grammar of how you described a bond — reciprocal or one-sided. Cut on request."],
  ["showcase", "Every page of the site drawn as a point of light on one dark screen; hovering a point showed its name and line. Cut on request; the map (the site as a tree) is the one \"see everything\" page that's left."],
  ["Darwin's Memecoins, The Smart Loom, The Honest Free Energy, X, as an Art Showcase", "Four essays, cut on request."],
  ["alice, and alice, anywhere", "Alice used to be three pages — a poetic present-only framing, a portable-spec explainer, and the real chat. On request, alice is now one thing: the real chat page absorbed what mattered from the other two (she's a persona, not a model; the same spec runs on any language model; the raw spec is public) and is the only alice page left."],
  ["yer fronesis", "A six-question taste survey that re-sorted the site into a personal viewscreen — yer rooms, yer shelf, yer sound, a daily pick — with the profile kept as a code in yer browser, no account anywhere. Shipped and cut the same day, on request. The map went back to being the front door for new arrivals."],
]

export default function Compost() {
  return (
    <div className="max-w-2xl mx-auto py-8 space-y-10">

      <div
        aria-hidden="true"
        style={{
          height: "3px",
          borderRadius: "3px",
          background:
            "linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)",
        }}
      />

      <header className="space-y-3">
        <p className="label">// the compost room</p>
        <h1
          className="text-4xl sm:text-5xl leading-[1.05]"
          style={{ fontFamily: "var(--font-serif)", fontWeight: 400 }}
        >
          the compost room
        </h1>
        <p className="text-lg text-[#52524c] leading-relaxed">
          Everything phronesis tried, then cut. Nothing here was deleted — the source is kept, and the live site
          can still reuse any of it. A page earns its place or it comes here instead. And the
          cut is reversible: anything below may be reinstated, and several have been. When a thing returns
          to the living site, it leaves this page.
        </p>
      </header>

      <section className="space-y-5">
        {ITEMS.map(([name, desc]) => (
          <div key={name} className="space-y-1">
            <p style={{ color: "#18181a", fontWeight: 500 }}>{name}</p>
            <p className="text-[#6b6b64] text-[14.5px] leading-relaxed">{desc}</p>
          </div>
        ))}
      </section>

      <section className="border-t border-[#e3e3dd] pt-6 space-y-1.5">
        <p className="label">// why keep this room at all</p>
        <p className="text-[#3a3a36] leading-relaxed">
          Because cutting things is normal, not a failure to hide. A site that only shows what survived reads as
          if nothing was ever tried and rejected — which is dishonest, and less interesting. This is the other half
          of the record.
        </p>
      </section>

    </div>
  )
}
