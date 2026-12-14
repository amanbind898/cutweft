import { Easing, interpolate, spring } from "remotion";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** 0→1 entrance progress for an element that appears at time `at` (seconds). */
export const enter = (frame: number, fps: number, at: number) =>
  spring({ frame: frame - Math.round(at * fps), fps, config: { damping: 14, stiffness: 140, mass: 0.7 } });

export const fade = (frame: number, fps: number, at: number, dur = 0.3) =>
  interpolate(frame, [at * fps, (at + dur) * fps], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
