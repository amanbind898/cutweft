import {spring, interpolate, Easing} from 'remotion';
import {motion} from './theme';
import type {Key, RichText} from './types';

export type Resolved = {
  x: number;
  y: number;
  w: number;
  h: number;
  scale: number;
  opacity: number;
  dim: number;
  accent: boolean;
  text?: RichText;
};

const NUMERIC = ['x', 'y', 'w', 'h', 'scale', 'opacity', 'dim'] as const;
const DEFAULTS: Record<(typeof NUMERIC)[number], number> = {
  x: 540,
  y: 960,
  w: 0,
  h: 0,
  scale: 1,
  opacity: 1,
  dim: 0,
};

export const sp = (frame: number, fps: number, startSec: number, cfg = motion.spring) =>
  spring({frame: frame - startSec * fps, fps, config: cfg});

/**
 * Resolve an entity's keyframes at `frame`.
 * Numeric props: chained springs — each key springs from the previous value to its own.
 * Discrete props (accent/text): last key with t <= now wins.
 * If the first key has no explicit opacity, the entity fades in at that key's t.
 */
export const resolveKeys = (keys: Key[], frame: number, fps: number): Resolved => {
  const sorted = [...keys].sort((a, b) => a.t - b.t);
  const out: any = {accent: false};
  for (const p of NUMERIC) {
    // Start from the first key's value, or the default if the first key doesn't set it
    // (so {t:5, opacity:0} on a later key fades OUT from the default 1).
    let prev = (sorted[0]?.[p] as number | undefined) ?? DEFAULTS[p];
    let v = prev;
    for (let i = 1; i < sorted.length; i++) {
      const val = sorted[i][p];
      if (val === undefined) continue;
      v += (val - prev) * sp(frame, fps, sorted[i].t);
      prev = val;
    }
    out[p] = v;
  }
  // implicit enter fade
  const first = sorted[0];
  if (first && first.opacity === undefined) {
    const enter = interpolate(frame, [first.t * fps, first.t * fps + motion.enterFrames], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    out.opacity *= enter;
    out.y += (1 - enter) * 10;
  }
  const now = frame / fps;
  for (const k of sorted) {
    if (k.t > now) break;
    if (k.accent !== undefined) out.accent = k.accent;
    if (k.text !== undefined) out.text = k.text;
  }
  return out as Resolved;
};

/** 0..1 linear-ish progress between two times, eased. */
export const prog = (frame: number, fps: number, from: number, to: number, ease = Easing.inOut(Easing.cubic)) =>
  interpolate(frame, [from * fps, to * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });

/** Quadratic bezier point. */
export const bez = (a: {x: number; y: number}, c: {x: number; y: number}, b: {x: number; y: number}, t: number) => ({
  x: (1 - t) ** 2 * a.x + 2 * (1 - t) * t * c.x + t ** 2 * b.x,
  y: (1 - t) ** 2 * a.y + 2 * (1 - t) * t * c.y + t ** 2 * b.y,
});

/** Deterministic PRNG (renders must be reproducible). */
export const seeded = (seed: number) => {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

/** Strip accent markers. */
export const plain = (t: RichText) => t.replace(/\[\[|\]\]/g, '');
