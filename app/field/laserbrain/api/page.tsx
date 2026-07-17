export const metadata = {
  title: "Laserbrain API reference · Phronesis",
  description: "Reference and code examples for the Laserbrain weather-field library: absorb, step, generate, hear, plus the T/Q/P/R/V fields and two use cases.",
  openGraph: {
    images: ['/og-home.png'], title: "Laserbrain API reference · Phronesis", description: "Reference and code examples for the Laserbrain weather-field library: absorb, step, generate, hear, plus the T/Q/P/R/V fields and two use cases." },
}


const Seal = () => (
  <svg width="20" height="20" viewBox="0 0 100 100" className="inline mx-1">
    <polygon points="50,10 90,35 75,85 25,85 10,35" fill="none" stroke="currentColor" strokeWidth="2"/>
    <circle cx="50" cy="50" r="15" fill="none" stroke="currentColor" strokeWidth="1.5"/>
  </svg>
)

export default function LaserbrainAPI() {
  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">Laserbrain API</h1>
        <p className="text-gray-600">Reference and code examples for building with the weather field.</p>
      </header>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold flex items-center gap-2"><Seal /> Installation</h2>
        <div className="bg-[#f0f0ec] p-4 rounded-lg font-mono text-sm overflow-x-auto">
          pip install laserbrain
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Core API</h2>

        <div className="space-y-4">
          <div className="border rounded-lg p-4">
            <h3 className="font-bold text-lg mb-2">Laserbrain()</h3>
            <p className="text-sm text-gray-600 mb-2">Create a new weather field.</p>
            <div className="bg-[#f0f0ec] p-3 rounded text-sm font-mono overflow-x-auto">
{`from laserbrain import Laserbrain

lb = Laserbrain()  # 36×80 field
# Fields: T (temp), Q (humidity), P (pressure),
#         R (rain), V (vitality)
# Terrain: permanent memory of rain carving`}
            </div>
          </div>

          <div className="border rounded-lg p-4">
            <h3 className="font-bold text-lg mb-2">step()</h3>
            <p className="text-sm text-gray-600 mb-2">Advance the weather simulation one tick.</p>
            <div className="bg-[#f0f0ec] p-3 rounded text-sm font-mono overflow-x-auto">
{`lb.step()  # runs one weather iteration
# Updates: pressure noise, wind, advection,
#          diffusion, saturation, rain, vitality,
#          terrain carving, ghost field decay`}
            </div>
          </div>

          <div className="border rounded-lg p-4">
            <h3 className="font-bold text-lg mb-2">absorb(word: str)</h3>
            <p className="text-sm text-gray-600 mb-2">Feed a word into the field (heats it).</p>
            <div className="bg-[#f0f0ec] p-3 rounded text-sm font-mono overflow-x-auto">
{`lb.absorb('fire')    # heats a region
lb.absorb('rain')    # adds moisture
# Words map to quadrants and G-elements (binary classification)`}
            </div>
          </div>

          <div className="border rounded-lg p-4">
            <h3 className="font-bold text-lg mb-2">generate(n: int) → List[str]</h3>
            <p className="text-sm text-gray-600 mb-2">Generate words from the language layer.</p>
            <div className="bg-[#f0f0ec] p-3 rounded text-sm font-mono overflow-x-auto">
{`words = lb.generate(n=12)  # temperature driven by humidity
# Hot, humid field → creative, wild
# Cold, dry field → sparse, literal`}
            </div>
          </div>

          <div className="border rounded-lg p-4">
            <h3 className="font-bold text-lg mb-2">hear(text: str) → str</h3>
            <p className="text-sm text-gray-600 mb-2">Full conversational loop: absorb input, generate reply.</p>
            <div className="bg-[#f0f0ec] p-3 rounded text-sm font-mono overflow-x-auto">
{`reply = lb.hear('what is fire?')
# Absorbs all words from input,
# generates reply based on field state`}
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Use Case: Weather-regulated System</h2>
        <p>Feed sensor data, read a control signal 0–1.</p>
        <div className="bg-[#f0f0ec] p-4 rounded-lg font-mono text-sm overflow-x-auto">
{`import laserbrain
import threading
import time

lb = laserbrain.Laserbrain()

def step_loop():
    while True:
        lb.step()
        time.sleep(0.05)

threading.Thread(target=step_loop, daemon=True).start()

def control_signal():
    """Returns 0–1 based on field state."""
    t = float(lb.T.mean())  # avg temperature
    q = float(lb.Q.mean())  # avg humidity
    r = float(lb.R.mean())  # avg rain
    # Hot and clear → high. Cold and rainy → low.
    return max(0.0, min(1.0, t * (1 - r) + 0.1 * (1 - q)))

def feed_sensor(activity, pressure):
    """Inject sensor readings into the field."""
    cy, cx = lb.H // 2, lb.W // 2
    import numpy as np
    # Heat up the center region
    lb.T[cy-3:cy+3, cx-6:cx+6] = np.clip(
        lb.T[cy-3:cy+3, cx-6:cx+6] + activity * 0.06, 0, 1)
    # Add moisture
    lb.Q[cy-3:cy+3, cx-6:cx+6] = np.clip(
        lb.Q[cy-3:cy+3, cx-6:cx+6] + pressure * 0.02, 0, 1)

# Main loop
while True:
    activity = 0.5  # from sensor
    pressure = 0.3  # from sensor
    feed_sensor(activity, pressure)
    signal = control_signal()
    # Use signal to control LED, fan, color, etc.
    print(f"Signal: {signal:.2f}")
    time.sleep(0.2)`}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Use Case: Language Field</h2>
        <p>Feed text, read temperature-modulated output.</p>
        <div className="bg-[#f0f0ec] p-4 rounded-lg font-mono text-sm overflow-x-auto">
{`lb = laserbrain.Laserbrain()
lb.seed()  # initialize the holographic memory

# Single words
lb.absorb('morning')
lb.absorb('rain')
output = lb.generate(n=8)
print(' '.join(output))

# Conversation
while True:
    user = input('> ')
    reply = lb.hear(user)
    print(f'lb: {reply}')
    # Field state (humidity, temperature) modulates generation`}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Fields Reference</h2>
        <div className="space-y-2 text-sm">
          <div className="border-l-4 border-[#18181a] pl-4">
            <p><strong>T</strong> (temperature) — 0–1. Drives intensity and speed. High T → fast generation, strong convection.</p>
          </div>
          <div className="border-l-4 border-[#18181a] pl-4">
            <p><strong>Q</strong> (humidity) — 0–1. Drives creativity. High Q → wild language, condensation. Low Q → dry, literal.</p>
          </div>
          <div className="border-l-4 border-[#18181a] pl-4">
            <p><strong>P</strong> (pressure) — unbounded. Drives wind (advection). High P compresses and heats.</p>
          </div>
          <div className="border-l-4 border-[#18181a] pl-4">
            <p><strong>R</strong> (rain) — 0–1. Precipitation. Forms when Q &gt; saturation. Carves terrain permanently.</p>
          </div>
          <div className="border-l-4 border-[#18181a] pl-4">
            <p><strong>V</strong> (vitality) — 0–1. Accumulates when T &gt; 0.4. Measures aliveness.</p>
          </div>
          <div className="border-l-4 border-[#18181a] pl-4">
            <p><strong>terrain</strong> — Permanent. Rain carves basins. Shapes future moisture flow. Persists across steps.</p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Learn more</h2>
        <p>
          <a href="/field/laserbrain/guide" className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a]">Guide</a> — full explanation of how it works
        </p>
        <p>
          <a href="https://github.com/degibug-del/laserbrain" className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a]">GitHub</a> — source code, full implementation
        </p>
        <p>
          <a href="/field/laserbrain/guide" className="underline decoration-stone-300 underline-offset-2 hover:decoration-[#18181a]">Teach</a> — book a live session to build something
        </p>
      </section>
    </div>
  )
}
