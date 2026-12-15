/*
 * Banknote-style engraving (guilloche) worked out from a credential ID. Every number in the pattern
 * comes from a hash of the whole ID, so the same ID always draws the same rosette and changing a
 * single character draws a different one.
 */

const TAU = Math.PI * 2;
const STEPS = 720;
const COPIES = 6;

// FNV-1a hash feeding a small generator: text in, repeatable numbers from 0 to 1 out
const numbersFrom = (text) => {
  let h = 0x811c9dc5;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Returns draw(ctx, { x, y, radius, turn, drawn }): `drawn` runs from 0 (nothing) to 1 (complete). */
export function createRosette(id) {
  const next = numbersFrom(id);
  const pick = (min, max) => min + Math.floor(next() * (max - min + 1));

  const bands = [0.2, 0.43, 0.65, 0.86].map((base, i) => ({
    base,
    lobes: pick(5, 9) + i * pick(2, 4),
    ripple: pick(2, 3),
    depth: 0.07 + next() * 0.06,
    phase: next() * TAU,
  }));

  // Each band is one wave repeated with a shifted phase, which is what weaves the net
  const curves = bands.flatMap(({ base, lobes, ripple, depth, phase }) =>
    Array.from({ length: COPIES }, (_, copy) => {
      const shift = phase + (copy / COPIES) * TAU;
      const points = new Float32Array((STEPS + 1) * 2);
      for (let s = 0; s <= STEPS; s++) {
        const a = (s / STEPS) * TAU;
        const r = base + depth * Math.cos(lobes * a + shift) + depth * 0.4 * Math.cos(lobes * ripple * a - shift);
        points[s * 2] = Math.cos(a) * r;
        points[s * 2 + 1] = Math.sin(a) * r;
      }
      return points;
    })
  );

  return (ctx, { x, y, radius, turn = 0, drawn = 1 }) => {
    const last = Math.round(STEPS * Math.min(Math.max(drawn, 0), 1));
    if (last < 1 || radius <= 0) return;
    const cos = Math.cos(turn) * radius;
    const sin = Math.sin(turn) * radius;
    ctx.beginPath();
    // Every line starts at its own angle, so a half-drawn rosette has no straight edge
    curves.forEach((p, i) => {
      const first = Math.round((i * 0.618 * STEPS) % STEPS);
      for (let n = 0; n <= last; n++) {
        const s = (first + n) % STEPS;
        const px = p[s * 2];
        const py = p[s * 2 + 1];
        const X = x + px * cos - py * sin;
        const Y = y + px * sin + py * cos;
        if (n) ctx.lineTo(X, Y);
        else ctx.moveTo(X, Y);
      }
    });
    ctx.stroke();
  };
}
