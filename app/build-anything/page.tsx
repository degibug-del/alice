export default function BuildAnything() {
  return (
    <div className="max-w-2xl mx-auto py-8 space-y-12">

      {/* rainbow rule — the only ornament */}
      <div
        aria-hidden="true"
        style={{
          height: '3px',
          borderRadius: '3px',
          background:
            'linear-gradient(90deg,#db3a2a,#e87f36,#f3c03e,#a4d656,#5fbd48,#44b08a,#3a93c9,#3a6fbe,#2f4f8e,#d98cb3,#e84d9c)',
        }}
      />

      <header className="space-y-4">
        <p className="label">// build anything</p>
        <h1 className="text-5xl leading-[1.05]" style={{ fontFamily: 'var(--font-serif)', fontWeight: 400 }}>
          if you can describe it, i can build it.
        </h1>
        <p className="text-lg text-[#52524c] leading-relaxed max-w-xl">
          custom software of any shape — a tool, a site, an automation, an agent, an instrument,
          a game. whatever runs in a browser or on a server. you describe it in plain words; i
          build it and ship it live.
        </p>
      </header>

      <section className="space-y-5">
        <p className="label border-b border-[#e3e3dd] pb-2">// what this is</p>
        <p className="text-[#3a3a36] leading-relaxed">
          the read is for a question. the build is for one ai feature dropped into an app you
          already have. this is the widest offer — a complete piece of software, built from scratch, to your
          description.
        </p>
        <ul className="space-y-4 text-[#3a3a36] leading-relaxed">
          <li>an internal tool that does the tedious thing your team does by hand.</li>
          <li>a site that behaves exactly the way you picture it, not a template.</li>
          <li>an automation that watches, decides, and acts while you sleep.</li>
          <li>an instrument — something that takes input and shows you a thing you couldn’t see.</li>
          <li>a small game, a calculator, a viewer, a one-off you’ve wanted to exist.</li>
        </ul>
      </section>

      <section className="space-y-5">
        <p className="label border-b border-[#e3e3dd] pb-2">// the proof is running</p>
        <p className="text-[#3a3a36] leading-relaxed">
          no clients to name yet, no testimonials. the work stands in for them. everything below
          is live and you can look at it.
        </p>
        <ul className="space-y-4 text-[#3a3a36] leading-relaxed">
          <li>
            <b className="font-medium">this site.</b> every page, instrument, and offer here —
            designed and shipped, running on workers.
          </li>
          <li>
            <b className="font-medium">
              <a
                href="https://github.com/degibug-del/laserbrain"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a]"
              >
                laserbrain
              </a>.
            </b>{' '}
            a system of daemons that runs continuously, computing its live state — the field — from present input alone; source open.
          </li>
          <li>
            <b className="font-medium">
              <a
                href="https://zenodo.org/records/20675507"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a]"
              >
                the displacement framework
              </a>.
            </b>{' '}
            a full formal spec, published, with the instruments to compute it wired into this site.
          </li>
          <li>
            <b className="font-medium">moneysport.</b> a play-money prediction game, live on this site. i point at what i
            make, not at praise.
          </li>
        </ul>
      </section>

      <section className="space-y-5">
        <p className="label border-b border-[#e3e3dd] pb-2">// how it works</p>
        <ul className="space-y-4 text-[#3a3a36] leading-relaxed">
          <li><b className="font-medium">you describe it.</b> a paragraph is enough to start. i tell you plainly if it’s buildable and what it’d take.</li>
          <li><b className="font-medium">i quote it.</b> by the engagement, scoped to what you actually want. builds start at $7,500.</li>
          <li><b className="font-medium">it ships live.</b> deployed and working where you can use it — not a demo on my machine.</li>
        </ul>
        <p className="text-[#6b6b64] leading-relaxed">
          if a fixed ai feature in an app you already have is the shape,{' '}
          <a
            href="/work/build"
            className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a]"
          >
            the build
          </a>{' '}
          is the fixed-scope offer — one feature, 7 days, $3,500 flat. this page is for
          everything that doesn’t fit that box.
        </p>
      </section>

      <section className="space-y-4">
        <div className="flex gap-3 items-center flex-wrap">
          <a
            href="/work/connect?build=1"
            className="px-5 py-2 bg-[#18181a] text-[#f7f7f4] rounded hover:opacity-90 transition"
          >
            describe what you want →
          </a>
          <a
            href="/work/connect"
            className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a] text-[#52524c]"
          >
            not sure yet? just ask →
          </a>
        </div>
      </section>

      <section className="border-t border-[#e3e3dd] pt-6">
        <p className="text-[15px] text-[#6b6b64] leading-relaxed">
          built with AI, workers, next. quotes by the engagement; builds start at $7,500.
        </p>
      </section>
    </div>
  )
}
