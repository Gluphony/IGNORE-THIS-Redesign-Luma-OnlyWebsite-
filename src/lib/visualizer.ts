export interface BandSample {
  heightPct: number;
  duration: string;
  delay: string;
}

export function computeBandProfile(
  index: number,
  total: number,
  progress: number,
  bpm: number,
  rootMidi: number,
  volume: number,
  gainMultiplier: number,
  hoveredBand: number | null = null
): BandSample {
  const norm = total > 1 ? index / (total - 1) : 0;
  const beatPhase = (progress * bpm) / 60;
  const subBass =
    Math.max(0, 1 - norm * 2.2) *
    (0.55 + 0.45 * Math.sin(beatPhase * 1.4 + rootMidi));
  const midHarmonic =
    Math.sin(norm * Math.PI * 3.5 + progress * 0.9 + rootMidi * 0.25) * 0.32 +
    0.38;
  const trebleShimmer =
    norm * (0.35 + 0.35 * Math.cos(norm * 14 - progress * 1.6));

  let energy =
    (subBass * 0.55 + midHarmonic * 0.65 + trebleShimmer * 0.45) *
    (0.42 + volume * 0.72);

  if (hoveredBand !== null) {
    const dist = Math.abs(index - hoveredBand);
    if (dist <= 5) {
      energy += (1 - dist / 6) * 0.36;
    }
  }

  const clamped = Math.min(1, Math.max(0.16, energy * gainMultiplier));
  const durationSec = Math.max(
    0.38,
    Math.min(1.15, (60 / Math.max(70, bpm)) * (0.9 + (index % 5) * 0.12))
  );
  const delaySec = ((index * 0.065) % 0.85).toFixed(2);

  return {
    heightPct: Math.round(clamped * 100),
    duration: `${durationSec.toFixed(2)}s`,
    delay: `${delaySec}s`,
  };
}

export function getBandColor(index: number, total: number): string {
  const ratio = total > 1 ? index / (total - 1) : 0;
  if (ratio < 0.34) return "var(--luma-lime)";
  if (ratio < 0.68) return "var(--luma-violet)";
  return "var(--luma-pink)";
}
