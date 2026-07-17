export default function Pathways() {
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
        <p className="label">// pathways</p>
        <h1
          className="text-5xl leading-[1.05]"
          style={{ fontFamily: 'var(--font-serif)', fontWeight: 400 }}
        >
          roads to safety.
        </h1>
        <p className="text-lg text-[#52524c] leading-relaxed max-w-xl">
          &ldquo;safety&rdquo; here means one thing: the way back toward ground — the configuration you cost
          least to occupy. it&apos;s internal grounding, the return the framework points at, not a place
          someone else takes you. this is the constructive half of the practice: once you can see where
          you are, these are the ways back.
        </p>
      </header>

      <section className="space-y-5">
        <p className="label border-b border-[#e3e3dd] pb-2">// the roads</p>
        <ul className="space-y-4 text-[#3a3a36] leading-relaxed">
          <li>
            <b className="font-medium">the nearest step, not the whole distance.</b> the return path is
            walked one move at a time. name the smallest real thing that lowers the cost of staying, and
            do that. ground is reached by steps, not by leaps.
          </li>
          <li>
            <b className="font-medium">the body first.</b> the fastest roads back are physical and
            unglamorous — sleep, water, food, moving, one honest hour outside. a displaced mind is often
            a tired, hungry, or unmoving body reporting itself as a mood. tend the body and the mood eases.
          </li>
          <li>
            <b className="font-medium">contact.</b> one real conversation with one real person moves more
            than an hour of looking inward. isolation deepens every drift; another person can bring you back in a way
            self-observation can&apos;t.
          </li>
          <li>
            <b className="font-medium">lower the load.</b> some of the cost of staying is load you can put
            down — a task, a demand, an expectation that was never yours to carry. return isn&apos;t only
            adding; it&apos;s subtracting what pushed you off ground.
          </li>
          <li>
            <b className="font-medium">the road that leads out.</b> the most important pathway is knowing
            when the return requires another person — a friend, a professional, a service. handing off
            isn&apos;t failing the practice; it&apos;s the practice working. reaching a person
            is still a return.
          </li>
        </ul>
      </section>

      <section className="space-y-5">
        <p className="label border-b border-[#e3e3dd] pb-2">// what this is, and isn&apos;t</p>
        <p className="text-[#3a3a36] leading-relaxed">
          these are directions for internal grounding drawn from the displacement framework — a personal
          working theory, not therapy, not treatment, and not a crisis service. they point you toward the
          way back; they don&apos;t stand in for a person when you need one.
        </p>
        <p className="text-[#3a3a36] leading-relaxed">
          this is for reflection, not for a crisis; if you&apos;re in danger, reach a person or a local
          emergency service.
        </p>
      </section>

      <section className="space-y-4">
        <div className="flex gap-3 items-center flex-wrap">
          <a
            href="/auto-psychoanalysis"
            className="px-5 py-2 bg-[#18181a] text-[#f7f7f4] rounded hover:opacity-90 transition"
          >
            the practice → auto-psychoanalysis
          </a>
          <a
            href="/dangers"
            className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a] text-[#52524c]"
          >
            the limits first →
          </a>
        </div>
      </section>

      <section className="border-t border-[#e3e3dd] pt-6">
        <p className="text-[15px] text-[#6b6b64] leading-relaxed">
          part of the same set as <a href="/psychoanalysis" className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a]">phronesis psychoanalysis</a>. seeing where you are is the first step; these are the rest of them.
        </p>
      </section>
    </div>
  )
}
