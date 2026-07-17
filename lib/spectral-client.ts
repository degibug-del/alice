/**
 * Spectral Grammar API Client
 * Communicates with the Spectral Grammar Worker on phronesis.world
 */

export interface SpectralAnalysis {
  text: string;
  spectral_gap: number;
  eigenvalues: number[];
  frequency: number;
  confidence: number;
  structure_clarity: number;
  inner_sine_frequency?: number;
  outer_sine_frequency?: number;
  frequency_velocity?: number;
  frequency_acceleration?: number;
  frequency_jerk?: number;
  frequency_snap?: number;
}

const SPECTRAL_API_URL = "/api/spectral";

export async function analyzeText(text: string): Promise<SpectralAnalysis> {
  try {
    const response = await fetch(`${SPECTRAL_API_URL}/analyze`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text }),
    });

    if (!response.ok) {
      throw new Error(`Spectral API error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Spectral analysis failed:", error);
    throw error;
  }
}

export function interpretFrequency(frequency: number): string {
  if (frequency < 5) return "Fragmented — structure unclear";
  if (frequency < 6) return "Confused — multiple interpretations";
  if (frequency < 7) return "Uncertain — some ambiguity";
  if (frequency < 8) return "Clear — coherent structure";
  if (frequency < 9) return "Very Clear — strong pattern";
  if (frequency < 10) return "Crystalline — highly organized";
  return "Brilliant — maximum clarity";
}

export function interpretConfidence(confidence: number): string {
  if (confidence < 0.3) return "Low confidence";
  if (confidence < 0.6) return "Moderate confidence";
  if (confidence < 0.8) return "High confidence";
  return "Very high confidence";
}

export function frequencyBand(frequency: number): string {
  if (frequency < 4) return "Infrasonic";
  if (frequency < 8) return "Theta (4-8 Hz) — drowsy, meditative";
  if (frequency < 12) return "Alpha (8-12 Hz) — relaxed, aware";
  if (frequency < 30) return "Beta (12-30 Hz) — alert, focused";
  return "Gamma (30+ Hz) — intense, integrated";
}

export function interpretInnerFrequency(inner: number | undefined): string {
  if (!inner) return "Core structure not measured";
  if (inner < 5) return "Core fragmented";
  if (inner < 6) return "Core unclear";
  if (inner < 7) return "Core ambiguous";
  if (inner < 8) return "Core coherent";
  return "Core crystalline";
}

export function interpretOuterFrequency(outer: number | undefined): string {
  if (!outer) return "Surface not measured";
  if (outer < 7) return "Surface weak";
  if (outer < 8) return "Surface unclear";
  if (outer < 9) return "Surface clear";
  if (outer < 10) return "Surface strong";
  return "Surface brilliant";
}

export function interpretVelocity(velocity: number | undefined): string {
  if (velocity === undefined) return "No clarity momentum";
  if (velocity < -0.5) return "Diverging — clarity decreasing";
  if (velocity < -0.1) return "Slowing — clarification decelerating";
  if (velocity < 0.1) return "Stable — unchanged clarity";
  if (velocity < 0.5) return "Clarifying — getting clearer";
  return "Crystallizing — rapidly clarifying";
}

export function interpretAcceleration(accel: number | undefined): string {
  if (accel === undefined) return "No momentum change";
  if (accel < -0.2) return "Confusion increasing";
  if (accel < -0.05) return "Clarity plateauing";
  if (accel < 0.05) return "Steady state";
  if (accel < 0.2) return "Accelerating toward clarity";
  return "Rapidly accelerating toward brilliance";
}

export function interpretJerk(jerk: number | undefined): string {
  if (jerk === undefined) return "No convergence smoothness data";
  if (jerk < -0.5) return "Sudden collapse — coherence breaking";
  if (jerk < -0.1) return "Rough patches — convergence stuttering";
  if (jerk < 0.1) return "Smooth flow — steady convergence";
  if (jerk < 0.5) return "Breakthrough emerging — clarity jolting forward";
  return "Explosive coherence — sudden clarity surge";
}

export function interpretSnap(snap: number | undefined): string {
  if (snap === undefined) return "No trajectory stability data";
  if (snap < -0.5) return "Stabilizing — wild swings settling";
  if (snap < -0.1) return "Dampening — volatility decreasing";
  if (snap < 0.1) return "Steady state — stable trajectory";
  if (snap < 0.5) return "Building tension — volatility increasing";
  return "Chaotic — trajectory destabilizing";
}
