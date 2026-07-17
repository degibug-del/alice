export const metadata = {
  title: "privacy · phronesis",
  description: "what phronesis.world collects, where it goes, and how to get it deleted.",
  openGraph: {
    images: ['/og-home.png'],
    title: "privacy · phronesis",
    description: "what phronesis.world collects, where it goes, and how to get it deleted.",
  },
}

export default function Privacy() {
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
        <p className="label">// privacy</p>
        <h1
          className="text-4xl sm:text-5xl leading-[1.05]"
          style={{ fontFamily: "var(--font-serif)", fontWeight: 400 }}
        >
          privacy
        </h1>
        <p className="text-lg text-[#52524c] leading-relaxed">
          short and plain. this is a one-person site — everything below is everything.
        </p>
      </header>

      <section className="space-y-1.5">
        <p className="label">// the survey (suggestion box)</p>
        <p className="text-[#3a3a36] leading-relaxed">
          submissions at <a href="/survey" className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a]">/survey</a> — and an optional contact field, if you leave one — are kept for 90 days so they can actually be
          read and acted on, then they expire automatically.
        </p>
      </section>

      <section className="space-y-1.5">
        <p className="label">// ask / the build</p>
        <p className="text-[#3a3a36] leading-relaxed">
          messages sent from <a href="/work/connect" className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a]">/work/connect</a> — your message, whether it's an "ask" or a "build" request, a timestamp, and your
          browser's user-agent string — are kept for 90 days, same as the survey, then expire automatically.
        </p>
      </section>

      <section className="space-y-1.5">
        <p className="label">// the natural bias (reserve)</p>
        <p className="text-[#3a3a36] leading-relaxed">
          reserving at <a href="/natural-bias" className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a]">/natural-bias</a> — your name, email, and an optional note — is kept until the product ships or the reserve
          is dropped, since that's the whole mechanism (once enough people reserve, the bulk order goes in). not on a timer
          like the boxes above. want yours deleted before then? just ask.
        </p>
      </section>

      <section className="space-y-1.5">
        <p className="label">// talking to phronesis ai</p>
        <p className="text-[#3a3a36] leading-relaxed">
          chat with phronesis ai runs through Cloudflare Workers AI to generate a reply. the conversation lives in your browser tab —
          it isn't saved on our end once the reply comes back.
        </p>
      </section>

      <section className="space-y-1.5">
        <p className="label">// where it's kept</p>
        <p className="text-[#3a3a36] leading-relaxed">
          everything above that is stored is stored in Cloudflare KV, a key-value store tied to this site's own infrastructure
          — not sold, not used for ads, not shared beyond what's named above.
        </p>
      </section>

      <section className="border-t border-[#e3e3dd] pt-6">
        <p className="text-[#3a3a36]">
          questions, or want something deleted right now:{" "}
          <a href="mailto:degibug@gmail.com" className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a]">degibug@gmail.com</a>
        </p>
      </section>

    </div>
  )
}
