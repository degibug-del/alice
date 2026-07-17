export default function Psychoanalysis() {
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
        <p className="label">// psychoanalysis</p>
        <h1
          className="text-5xl leading-[1.05]"
          style={{ fontFamily: 'var(--font-serif)', fontWeight: 400 }}
        >
          look at yourself clearly.
        </h1>
        <p className="text-lg text-[#52524c] leading-relaxed max-w-xl">
          the whole site, at root, is a set of tools for looking at yourself. this is the page
          that says so plainly. take the displacement framework and turn it inward: where you rest,
          how far you&apos;ve drifted, what the drift costs, and the way back. seeing where you are
          is the first step of the way back toward ground.
        </p>
      </header>

      <section className="space-y-5">
        <p className="label border-b border-[#e3e3dd] pb-2">// the four questions</p>
        <ul className="space-y-4 text-[#3a3a36] leading-relaxed">
          <li>
            <b className="font-medium">ground.</b> the configuration you cost least to occupy —
            the version of you that takes the least effort to maintain. name it, plainly.
          </li>
          <li>
            <b className="font-medium">displacement.</b> how far you&apos;ve drifted from it, and
            what pushed you. drift isn&apos;t failure; it&apos;s a reading.
          </li>
          <li>
            <b className="font-medium">the cost of staying.</b> what holding a displaced
            configuration takes out of you, every day, to keep holding it.
          </li>
          <li>
            <b className="font-medium">the return path.</b> the nearest real move back — one step,
            not the whole distance at once.
          </li>
        </ul>
      </section>

      <section className="space-y-5">
        <p className="label border-b border-[#e3e3dd] pb-2">// where this comes from</p>
        <p className="text-[#3a3a36] leading-relaxed">
          self-analysis is old and real. freud analyzed his own dreams and used what he found as the
          spine of his early work. karen horney wrote <em>self-analysis</em> in 1942, arguing that a
          person can, within limits, do this work on themselves — and she was clear about the limits.
          this page stands in that lineage: the practice of applying the framework to yourself, honestly,
          knowing where it runs out.
        </p>
        <p className="text-[#6b6b64] leading-relaxed">
          the second source is the site&apos;s own displacement framework — a personal working theory,
          published on{' '}
          <a
            href="https://zenodo.org/records/20675507"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a]"
          >
            zenodo
          </a>
          . it is not peer-reviewed clinical science. it&apos;s a way of reading your own position that has been useful, and it&apos;s offered
          as exactly that. the ground / displacement / cost / return shape above is that framework, aimed
          inward.
        </p>
      </section>

      <section className="space-y-5">
        <p className="label border-b border-[#e3e3dd] pb-2">// what this is, and isn&apos;t</p>
        <p className="text-[#3a3a36] leading-relaxed">
          this is a structured practice for self-understanding. it is not therapy, not diagnosis, not
          treatment, and not a substitute for a professional. it&apos;s a way of reading your own
          position more clearly than you were reading it.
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
            do it — the how-to →
          </a>
          <a
            href="/sheet"
            className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a] text-[#52524c]"
          >
            the framework it draws on →
          </a>
        </div>
      </section>

      <section className="border-t border-[#e3e3dd] pt-6">
        <p className="text-[15px] text-[#6b6b64] leading-relaxed">
          the offers here stand on the work shown, not on testimonials — there aren&apos;t any yet.
          the work:{' '}
          <a
            href="https://zenodo.org/records/20675507"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a]"
          >
            the framework
          </a>
          ,{' '}
          <a
            href="https://github.com/degibug-del/laserbrain"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a]"
          >
            laserbrain
          </a>
          , and this site. want it built for your own use?{' '}
          <a
            href="/work/connect"
            className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a]"
          >
            reach out for a rate
          </a>{' '}
          — builds start at $3,500.
        </p>
      </section>
    </div>
  )
}
