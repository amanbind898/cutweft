import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { theme as T } from "../theme";
import { clamp } from "../anim";
import { Scene } from "../types";

/**
 * "Canva-style" finishing layers, all procedural (no stock assets, nothing to license):
 * vignette and light leaks at cuts. (Film grain + floating decor were REMOVED for good on 13 Nov 2026 — the owner
 * never wants them; do not re-add.)
 */


/** Soft dark corners that pull the eye to the middle. */
export const Vignette: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none", background: `radial-gradient(ellipse 75% 60% at 50% 45%, transparent 62%, ${T.mode === "light" ? "rgba(15,23,42,.08)" : "rgba(2,6,23,.45)"} 100%)` }} />
);

type Shape = { kind: "ring" | "plus" | "dot" | "spark" | "square"; x: number; y: number; size: number; speed: number; phase: number };
const rand = (seed: number) => () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);


/** Warm/cool light leak that flares across a cut (on zoom and flash cuts). */
export const LightLeaks: React.FC<{ scenes: Scene[]; kinds: string[] }> = ({ scenes, kinds }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <>
      {scenes.map((sc, i) => {
        if (i === 0 || !(kinds[i] === "zoom" || kinds[i] === "flash")) return null;
        const a = interpolate(t, [sc.start - 0.1, sc.start + 0.1, sc.start + 0.7], [0, 0.55, 0], clamp);
        if (a <= 0) return null;
        const x = interpolate(t, [sc.start - 0.1, sc.start + 0.7], [-20, 70], clamp);
        return <AbsoluteFill key={i} style={{ pointerEvents: "none", mixBlendMode: "screen", opacity: a, background: `radial-gradient(ellipse 60% 40% at ${x}% 30%, ${T.leak1}, transparent 70%), radial-gradient(ellipse 50% 35% at ${100 - x}% 80%, ${T.leak2}, transparent 70%)` }} />;
      })}
    </>
  );
};
