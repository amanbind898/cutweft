import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CLAMP } from "./theme";

export type ShotFxType = "cut" | "whip" | "zoom" | "rack";

export const ShotFX: React.FC<{
  dur: number;
  inFx?: ShotFxType;
  outFx?: ShotFxType;
  len?: number;
  children: React.ReactNode;
}> = ({ dur, inFx = "cut", outFx = "cut", len = 6, children }) => {
  const f = useCurrentFrame();
  const i = interpolate(f, [0, len], [1, 0], CLAMP); // 1 → 0 at shot start
  const o = interpolate(f, [dur - len, dur], [0, 1], CLAMP); // 0 → 1 at shot end
  let tx = 0,
    sc = 1,
    blur = 0;
  if (inFx === "whip") {
    tx += 40 * i;
    blur += 30 * i;
  }
  if (inFx === "zoom") {
    sc *= 1 + 0.4 * i;
    blur += 20 * i;
  }
  if (inFx === "rack") {
    blur += 18 * i;
  }
  if (outFx === "whip") {
    tx -= 40 * o;
    blur += 30 * o;
  }
  if (outFx === "zoom") {
    sc *= 1 + 0.6 * o;
    blur += 24 * o;
  }
  if (outFx === "rack") {
    blur += 18 * o;
  }
  return (
    <AbsoluteFill style={{ transform: `translateX(${tx}%) scale(${sc})`, filter: blur > 0.5 ? `blur(${blur}px)` : undefined }}>
      {children}
    </AbsoluteFill>
  );
};
