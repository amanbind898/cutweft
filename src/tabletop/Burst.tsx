import React from "react";
import { Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";

export const Burst: React.FC<{
  src: string;
  x: number;
  y: number;
  at: number;
  n?: number;
  spread?: number;
  gravity?: number;
  life?: number;
  size?: number;
  seed?: string;
}> = ({ src, x, y, at, n = 14, spread = 60, gravity = 1.4, life = 24, size = 26, seed = "b" }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > life + 10) return null;
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const d = random(`${seed}-d-${i}`) * 8; // stagger
        const t = Math.max(0, f - d);
        const vx = ((random(`${seed}-x-${i}`) - 0.5) * spread) / 10;
        const px = x + vx * t;
        const py = y + 0.5 * gravity * t * t;
        const op = interpolate(t, [0, 3, life - 6, life], [0, 1, 1, 0], { extrapolateRight: "clamp" });
        return (
          <Img
            key={i}
            src={staticFile(src)}
            style={{
              position: "absolute",
              left: px,
              top: py,
              width: size,
              opacity: op,
              pointerEvents: "none",
              zIndex: 18,
            }}
          />
        );
      })}
    </>
  );
};
