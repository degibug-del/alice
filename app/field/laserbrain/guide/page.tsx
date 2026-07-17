export const metadata = {
  title: "Laserbrain: a virtual leaf · Phronesis",
  description: "A field that responds to the present instead of learning from the past. Five coupled physics fields, read as a signal or as language. Open source.",
  openGraph: {
    images: ['/og-home.png'], title: "Laserbrain: a virtual leaf · Phronesis", description: "A field that responds to the present instead of learning from the past. Five coupled physics fields, read as a signal or as language. Open source." },
}


const Seal = () => (
  <svg width="20" height="20" viewBox="0 0 100 100" className="inline mx-1">
    <polygon points="50,10 90,35 75,85 25,85 10,35" fill="none" stroke="currentColor" strokeWidth="2"/>
    <circle cx="50" cy="50" r="15" fill="none" stroke="currentColor" strokeWidth="1.5"/>
  </svg>
)

export default function LaserbrainGuide() {
  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">Laserbrain</h1>
        <p className="text-gray-600">A continuous physics field that responds to present input and never learns from history — five coupled fields, read as a 0–1 signal or as language.</p>
      </header>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold flex items-center gap-2"><Seal /> What it is</h2>
        <p>
          Laserbrain is a <strong>continuous physics-field simulation</strong>. It takes the input arriving right now and transduces it into structured state — no stored program, no memory, no learning, just response to the present.
        </p>
        <p>
          It is not a neural network. It doesn't learn from your data, doesn't predict sequences, doesn't store history. It's a <strong>field</strong> — a flat, two-dimensional surface of coupled physical quantities — that runs continuously and answers what's happening right now.
        </p>
        <p>
          The five coupled fields: <strong>temperature</strong> (T), <strong>humidity</strong> (Q), <strong>pressure</strong> (P), <strong>rain</strong> (R), and <strong>vitality</strong> (V). They interact physically: pressure drives flow, flow moves heat and moisture, moisture condenses into rain, rain carves terrain.
        </p>
        <p>
          A language layer sits on top. Words absorb into the field, heating it, and field state drives what words come back out. Same system, two reads: a signal, and a language.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">The five fields</h2>
        <div className="space-y-3">
          <div className="border-l-4 border-[#18181a] pl-4">
            <h3 className="font-bold">Temperature (T)</h3>
            <p className="text-sm text-gray-600">Thermal energy. Drives convection. When high: fast, intense language. When low: sparse, slow.</p>
          </div>
          <div className="border-l-4 border-[#18181a] pl-4">
            <h3 className="font-bold">Humidity (Q)</h3>
            <p className="text-sm text-gray-600">Moisture. Drives creativity. When high: associative, wild language. When low: direct, literal.</p>
          </div>
          <div className="border-l-4 border-[#18181a] pl-4">
            <h3 className="font-bold">Pressure (P)</h3>
            <p className="text-sm text-gray-600">Atmospheric pressure. Drives wind (advection). High pressure compresses and heats; low pressure expands and cools.</p>
          </div>
          <div className="border-l-4 border-[#18181a] pl-4">
            <h3 className="font-bold">Rain (R)</h3>
            <p className="text-sm text-gray-600">Precipitation. Forms when humidity exceeds saturation. Carves terrain permanently. Cools the system.</p>
          </div>
          <div className="border-l-4 border-[#18181a] pl-4">
            <h3 className="font-bold">Vitality (V)</h3>
            <p className="text-sm text-gray-600">Aliveness. Accumulates when T is above baseline. Measures how much the system is alive right now.</p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">How it works</h2>
        <h3 className="font-bold text-lg">Feed</h3>
        <p>
          You feed it signals or words. A word heats a region of the field. A sensor reading shifts pressure or humidity. The field absorbs the input and changes state.
        </p>
        <h3 className="font-bold text-lg mt-4">Respond</h3>
        <p>
          The field state drives what comes back out. You can read it two ways:
        </p>
        <ul className="list-disc list-inside text-gray-700 space-y-1">
          <li><strong>As a signal:</strong> float 0–1. Hot and clear → high. Cold and rainy → low. Use it to modulate size, timing, color, anything.</li>
          <li><strong>As language:</strong> words from the holographic memory, generation temperature set by humidity. Hot, humid field → creative. Cold field → sparse.</li>
        </ul>
        <h3 className="font-bold text-lg mt-4">Continue</h3>
        <p>
          The field doesn't sleep. It runs continuously. Temperature diffuses, wind advects moisture, rain carves terrain. Between your inputs, it evolves on its own. The system has a short-term memory (ghost fields that decay slowly) and long-term memory (terrain that persists).
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Use cases</h2>
        <div className="space-y-3">
          <div className="p-4 border rounded-lg">
            <h3 className="font-bold">Regulator</h3>
            <p className="text-sm text-gray-600">Feed it sensor data (temperature, pressure, activity). Read a signal 0–1. Use it to control fan speed, color, intensity — anything you're building.</p>
          </div>
          <div className="p-4 border rounded-lg">
            <h3 className="font-bold">Language field</h3>
            <p className="text-sm text-gray-600">Feed it text. It absorbs words (heating the field), generates replies. Field state modulates the language — humid, warm → creative; cold, dry → literal.</p>
          </div>
          <div className="p-4 border rounded-lg">
            <h3 className="font-bold">Creative instrument</h3>
            <p className="text-sm text-gray-600">Feed it music, images, movement. Watch the field evolve. Generate text, music, visuals based on field state. The coupling between input and output is emergent, not learned.</p>
          </div>
          <div className="p-4 border rounded-lg">
            <h3 className="font-bold">Meditation/observation</h3>
            <p className="text-sm text-gray-600">Run it in your terminal. Type words, watch them heat the field. Watch the weather evolve. No goal — just observation of how input and present state couple.</p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">The philosophy</h2>
        <p>
          Laserbrain is built on a principle: <strong>don&apos;t learn from history; respond to the present.</strong> It has no training loop, no gradient descent, no model weights. It&apos;s pure physics plus pure language, coupled. The coupling is the intelligence.
        </p>
        <p>
          This is different from every mainstream language model. Such models learn from billions of examples and become very good at predicting the next token based on pattern. Laserbrain has no model — it's a field. The weather doesn't learn from the past; it just responds to the present pressure and energy. Laserbrain does the same, but for language.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Get started</h2>
        <p>
          <a href="https://github.com/degibug-del/laserbrain" className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a]">github.com/degibug-del/laserbrain</a> — open source, MIT license.
        </p>
        <p>
          <code className="bg-gray-100 px-2 py-1 rounded">pip install laserbrain</code>
        </p>
        <p>
          Run it:
        </p>
        <code className="block bg-gray-100 p-3 rounded text-sm">python laserbrain.py</code>
        <p className="text-sm text-gray-600">
          Live weather simulation with text input. Type anything. Commands: <code>twirl</code>, <code>cloud</code>, <code>eye</code> (camera), <code>voice</code> (speech).
        </p>
      </section>
    </div>
  )
}
