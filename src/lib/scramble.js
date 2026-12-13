import gsap from 'gsap';
import ScrambleTextPlugin from 'gsap/ScrambleTextPlugin';

gsap.registerPlugin(ScrambleTextPlugin);

const HEX_CHARS = '0123456789abcdef';

/**
 * Deterministic scrub-friendly Proof-of-Work hash generator.
 * Shows a growing run of leading zeros as progress climbs 0 -> 1,
 * then locks onto the exact 64-char finalHash when progress >= 1.
 */
export function formatProofOfWorkHash(progress, finalHash, targetZeros = 4) {
  const p = Math.max(0, Math.min(1, progress));
  if (p >= 0.995) return finalHash;

  const currentZeros = Math.min(targetZeros, Math.floor(p * (targetZeros + 1)));
  const zeroPrefix = '0'.repeat(currentZeros);

  // Deterministic pseudo-random hex tail driven by scrub progress
  const step = Math.floor(p * 120);
  let tail = '';
  for (let i = currentZeros; i < finalHash.length; i++) {
    const idx = (step * 17 + i * 31 + finalHash.charCodeAt(i)) % 16;
    tail += HEX_CHARS[idx];
  }
  return zeroPrefix + tail;
}

/**
 * Shared one-shot ScrambleText decode helper for interactive reveals.
 */
export function scrambleTextOnce(el, finalText, options = {}) {
  if (!el) return null;
  const {
    duration = 0.9,
    chars = HEX_CHARS,
    revealDelay = 0.1,
    speed = 0.4,
    ease = 'none',
  } = options;

  return gsap.to(el, {
    duration,
    ease,
    scrambleText: {
      text: finalText,
      chars,
      revealDelay,
      speed,
    },
  });
}
