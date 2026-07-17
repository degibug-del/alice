export default function Dangers() {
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
        <p className="label">// the dangers of auto-psychoanalysis</p>
        <h1
          className="text-5xl leading-[1.05]"
          style={{ fontFamily: 'var(--font-serif)', fontWeight: 400 }}
        >
          the practice has limits.
        </h1>
        <p className="text-lg text-[#52524c] leading-relaxed max-w-xl">
          looking at yourself is real work, and it can go wrong. this is the honest companion to the
          practice — the failure modes, named plainly, so you can see them coming. reading them is part
          of doing it well.
        </p>
      </header>

      <section className="space-y-5">
        <p className="label border-b border-[#e3e3dd] pb-2">// the failure modes</p>
        <ul className="space-y-4 text-[#3a3a36] leading-relaxed">
          <li>
            <b className="font-medium">the blind spot is the point.</b> the thing you most need to see
            is the thing you&apos;re built to look away from. karen horney, who argued people can analyze
            themselves, was clear about this: resistance is hardest to see in yourself, because the part
            resisting is the same part doing the looking. some of it you will not be able to see alone.
          </li>
          <li>
            <b className="font-medium">rumination that passes for analysis.</b> going over the same
            ground again and again feels like work and isn&apos;t. real looking produces change; a loop just
            repeats. if you&apos;ve circled the same thought for the tenth time and nothing shifted,
            that&apos;s a spiral, not an insight.
          </li>
          <li>
            <b className="font-medium">rationalization is fluent.</b> the mind is very good at building a
            clean story for a displaced position — a reason to stay stuck that sounds like understanding.
            a diagnosis that leaves you exactly where you were, comfortable, is usually a defense.
          </li>
          <li>
            <b className="font-medium">insight without change.</b> naming the pattern is not moving out of
            it. knowing why you do a thing can even license doing it more. the framework&apos;s return path
            is a <em>move</em>, not a label — if the looking never becomes a step, it isn&apos;t finished.
          </li>
          <li>
            <b className="font-medium">going too deep, alone.</b> some material is not safe to open by
            yourself — real trauma, grief that&apos;s still open, a state that worsens the longer you stay in it.
            self-analysis can resurface pain it has no way to support. if looking makes it worse, stop looking
            and get a person.
          </li>
        </ul>
      </section>

      <section className="space-y-5">
        <p className="label border-b border-[#e3e3dd] pb-2">// where it runs out</p>
        <p className="text-[#3a3a36] leading-relaxed">
          the practice is a way of seeing your own position more clearly. it is not therapy, not
          diagnosis, not treatment, and not a substitute for a professional. the honest use of it is
          knowing its limit: it works for the drift you can face, and it hands off the rest.
        </p>
        <p className="text-[#3a3a36] leading-relaxed">
          this is for reflection, not for a crisis; if you&apos;re in danger, reach a person or a local
          emergency service.
        </p>
      </section>

      <section className="space-y-4">
        <div className="flex gap-3 items-center flex-wrap">
          <a
            href="/pathways"
            className="px-5 py-2 bg-[#18181a] text-[#f7f7f4] rounded hover:opacity-90 transition"
          >
            the way back → pathways
          </a>
          <a
            href="/auto-psychoanalysis"
            className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a] text-[#52524c]"
          >
            the practice itself →
          </a>
        </div>
      </section>

      <section className="border-t border-[#e3e3dd] pt-6">
        <p className="text-[15px] text-[#6b6b64] leading-relaxed">
          part of the same set as <a href="/psychoanalysis" className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a]">phronesis psychoanalysis</a>. the practice is only honest with its limits stated — this is the page that states them.
        </p>
      </section>
    </div>
  )
}
