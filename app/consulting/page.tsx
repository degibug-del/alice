export default function Consulting() {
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
        <p className="label">// consulting</p>
        <h1 className="text-5xl leading-[1.05]" style={{ fontFamily: 'var(--font-serif)', fontWeight: 400 }}>
          the read, not the build.
        </h1>
        <p className="text-lg text-[#52524c] leading-relaxed max-w-xl">
          you bring the problem — a product that stalled, a system that drains, a decision you keep
          circling. i read it through the displacement framework and hand back what it actually is,
          plus the one move that matters. you leave with clarity and a direction, not a thing i built.
        </p>
      </header>

      <section className="space-y-5">
        <p className="label border-b border-[#e3e3dd] pb-2">// how i read it</p>
        <ul className="space-y-4 text-[#3a3a36] leading-relaxed">
          <li><b className="font-medium">ground state.</b> where the system sits when coupled oscillators are synchronized — its least-cost configuration. the brain pumps the heart. the heart pumps the lungs. the lungs power the brain.</li>
          <li><b className="font-medium">displacement.</b> how far it has been pulled off synchronization, and by what force. arrhythmia. decoupling. the oscillators stop talking.</li>
          <li><b className="font-medium">the cost of staying.</b> what the displaced state quietly drains — attention, money, morale, vitality — every day it holds. the heart doesn't pump. the lungs don't oxygenate. the brain doesn't think.</li>
          <li><b className="font-medium">the return path.</b> the shortest honest way back to coupling, and the one move that opens it. re-entangle the oscillators. restore synchronization.</li>
        </ul>
        <p className="text-[#6b6b64] leading-relaxed">
          the same four questions apply everywhere: a person's nervous system, a product's feature set, an org's structure, a team's coherence. the framework is universal because systems are universal. coupled oscillators. most stuck things are stuck because the coupling is broken — the read names what broke it.
        </p>
      </section>

      <section className="space-y-5">
        <p className="label border-b border-[#e3e3dd] pb-2">// what i consult on</p>
        <ul className="space-y-4 text-[#3a3a36] leading-relaxed">
          <li>systems — a process that loses time or money, an architecture nobody trusts, a workflow everyone works around.</li>
          <li>product — a feature set that grew without an organizing structure, a launch that isn’t working.</li>
          <li>ai strategy — where a model actually helps, where it’s only for show, what to build first.</li>
          <li>design — an interface, a page, a flow that says the wrong thing without meaning to.</li>
          <li>the stuck decision — the decision you keep re-opening because no framing has yet made it simple.</li>
        </ul>
      </section>

      <section className="space-y-5">
        <p className="label border-b border-[#e3e3dd] pb-2">// what you leave with</p>
        <ul className="space-y-4 text-[#3a3a36] leading-relaxed">
          <li>the diagnosis in plain words — ground state, displacement, cost of staying.</li>
          <li>the one move that matters, and why it’s that one and not the ten around it.</li>
          <li>a direction you can act on whether or not i ever touch the code.</li>
        </ul>
        <p className="text-[#6b6b64] leading-relaxed">
          if the honest answer is “build it,” i’ll say so — that’s the $3,500 offer. consulting is the thinking that comes first. sometimes the read is the whole fix.
        </p>
      </section>

      <section className="space-y-5">
        <p className="label border-b border-[#e3e3dd] pb-2">// pricing</p>
        <div className="space-y-6">
          <div>
            <p className="font-medium text-[#18181a] mb-2">one session · $1,250</p>
            <p className="text-[#6b6b64] text-[15px] leading-relaxed">
              one problem read. diagnosis in plain words (ground state, displacement, cost of staying). the one move that matters. direction you can act on.
            </p>
          </div>
          <div>
            <p className="font-medium text-[#18181a] mb-2">retainer · $4,000/month (3 month minimum)</p>
            <p className="text-[#6b6b64] text-[15px] leading-relaxed">
              four sessions per month plus ongoing async availability. your ongoing thinking partner for product, system, or decision clarity.
            </p>
          </div>
          <p className="text-[#6b6b64] text-[15px] leading-relaxed">
            if the answer is "this needs building," i’ll name the build scope and quote it from the $3,500 build offer or higher, depending on size.
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex gap-3 items-center flex-wrap">
          <a
            href="/work/connect"
            className="px-5 py-2 bg-[#18181a] text-[#f7f7f4] rounded hover:opacity-90 transition"
          >
            bring me the problem →
          </a>
          <a
            href="/work/build"
            className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a] text-[#52524c]"
          >
            already know it needs building? →
          </a>
        </div>
      </section>

      <section className="border-t border-[#e3e3dd] pt-6">
        <p className="text-[15px] text-[#6b6b64] leading-relaxed">
          no client testimonials yet — the read stands on the work shown. the framework is{' '}
          <a
            href="https://zenodo.org/records/20675507"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a]"
          >
            published
          </a>
          ; the systems are live —{' '}
          <a
            href="https://github.com/degibug-del/laserbrain"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a]"
          >
            laserbrain
          </a>
          , moneysport, and this site.
        </p>
      </section>
    </div>
  )
}
