/** Exponential ease-out that runs from 1 at t = 0 to exactly 0 at t = T (seconds). */
export function decay(k: number, T: number) {
  const end = Math.exp(-k * T);
  return (t: number) => (Math.exp(-k * t) - end) / (1 - end);
}

/** Keyframes taken every 20 ms from a formula, so the whole move is one continuous curve. */
export function sampled(T: number, transformAt: (t: number) => string): Keyframe[] {
  const steps = Math.round(T / 0.02);
  return Array.from({ length: steps + 1 }, (_, i) => ({
    offset: i / steps,
    transform: transformAt((i / steps) * T),
    easing: "linear",
  }));
}
