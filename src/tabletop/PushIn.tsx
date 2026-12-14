import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { CLAMP } from "./theme";

export const PushIn: React.FC<{
  dur: number;
  from?: number;
  to?: number;
  dx?: number;
  dy?: number;
  children: React.ReactNode;
}> = ({ dur, from = 1, to = 1.06, dx = 0, dy = -12, children }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, dur], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.quad) });
  return (
    <AbsoluteFill style={{ transform: `translate(${dx * p}px, ${dy * p}px) scale(${from + (to - from) * p})` }}>
      {children}
    </AbsoluteFill>
  );
};
