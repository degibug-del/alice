export default function Hire() {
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
        <p className="label">// hire</p>
        <h1 className="text-5xl leading-[1.05]" style={{ fontFamily: 'var(--font-serif)', fontWeight: 400 }}>
          hire diego.
        </h1>
        <p className="text-lg text-[#52524c] leading-relaxed max-w-xl">
          i design and ship real things, solo — with AI doing real work in the build. one mind
          reads the problem; AI handles real execution. no team to brief, no handoff, no relay losing
          detail between the person who understood it and the person who wrote it.
        </p>
      </header>

      <section className="space-y-5">
        <p className="label border-b border-[#e3e3dd] pb-2">// what i’m good at</p>
        <p className="text-[#3a3a36] leading-relaxed">
          seeing the structure under a problem. most work is tangled because nobody found the one
          element everything else depends on. i find it, name it plainly, and cut everything that isn’t it. then i build.
        </p>
        <ul className="space-y-4 text-[#3a3a36] leading-relaxed">
          <li>ai wired into a product so it actually works — tools, guardrails, cost, deploy.</li>
          <li>a whole small thing, end to end — design, code, hosting, live url.</li>
          <li>the hard sentence — the definition or model that makes the mess legible.</li>
        </ul>
      </section>

      <section className="space-y-5">
        <p className="label border-b border-[#e3e3dd] pb-2">// ai does real work here</p>
        <p className="text-[#3a3a36] leading-relaxed">
          i direct the model — prompting, correcting, redesigning, not one-shotting a prompt and walking
          away. that’s the method, not a caveat. laserbrain, an open-source real-time daemon exposed
          as an mcp server, exists so agents can act on a live field directly — the same practice,
          built into something you can use.
        </p>
      </section>

      <section className="space-y-5">
        <p className="label border-b border-[#e3e3dd] pb-2">// why one mind</p>
        <p className="text-[#3a3a36] leading-relaxed">
          solo is the value, not the caveat. the person you talk to is the person who builds it, so
          nothing is lost in translation and the thing ships fast. small scope, one owner, quick loop
          — with ai doing real work inside that loop, not around it.
        </p>
        <p className="text-[#6b6b64] leading-relaxed">
          the honest limit: i take on one bounded thing at a time, not a standing team. if you need a
          department, i’m the wrong hire. if you need the one right thing built well and soon, i’m it.
        </p>
      </section>

      <section className="space-y-5">
        <p className="label border-b border-[#e3e3dd] pb-2">// proof, not testimonials</p>
        <p className="text-[#3a3a36] leading-relaxed">
          no client quotes yet — i’m early. so the work stands on its own. all of this is real, live,
          and mine to point at:
        </p>
        <ul className="space-y-4 text-[#3a3a36] leading-relaxed">
          <li>
            <b className="font-medium">this site.</b> phronesis.world — designed and built end to end,
            running on cloudflare.
          </li>
          <li>
            <b className="font-medium">laserbrain.</b> a live system, source open:{' '}
            <a
              href="https://github.com/degibug-del/laserbrain"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a]"
            >
              github.com/degibug-del/laserbrain
            </a>
            .
          </li>
          <li>
            <b className="font-medium">the displacement framework.</b> a published paper with real
            citations, on{' '}
            <a
              href="https://zenodo.org/records/20675507"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a]"
            >
              zenodo
            </a>
            .
          </li>
          <li>
            <b className="font-medium">moneysport</b> and dozens of smaller working instruments.
          </li>
        </ul>
      </section>

      <section className="space-y-5">
        <p className="label border-b border-[#e3e3dd] pb-2">// the offers</p>
        <p className="text-[#3a3a36] leading-relaxed">
          same builder, three shapes. pick the one that fits.
        </p>
        <ul className="space-y-4 text-[#3a3a36] leading-relaxed">
          <li>
            <a href="/work/build" className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a]">
              the build
            </a>{' '}
            — one ai feature into your existing product. live in 7 days, $3,500 flat, refund if it doesn't ship.
          </li>
          <li>
            <a href="/consulting" className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a]">
              consulting
            </a>{' '}
            — one problem read & diagnosis ($1,250), or retainer ($4,000/month). the framework applied to your stuck thing.
          </li>
          <li>
            <a href="/build-anything" className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a]">
              build anything
            </a>{' '}
            — a whole small thing, end to end. starts at $7,500; quoted per scope.
          </li>
        </ul>
      </section>

      <section className="space-y-4">
        <div className="flex gap-3 items-center flex-wrap">
          <a
            href="/work/connect"
            className="px-5 py-2 bg-[#18181a] text-[#f7f7f4] rounded hover:opacity-90 transition"
          >
            tell me the problem →
          </a>
          <a
            href="/work/build"
            className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a] text-[#52524c]"
          >
            or start with the ai build →
          </a>
        </div>
      </section>

      <section className="border-t border-[#e3e3dd] pt-6">
        <p className="text-[15px] text-[#6b6b64] leading-relaxed">
          built with AI, workers, next. one mind, no handoffs, receipts above.
        </p>
      </section>
    </div>
  )
}
