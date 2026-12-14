import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { CLAMP } from "./theme";

// A and B are the SAME framing (generate B by editing A in Gemini: "same image, but …").
export const StateMorph: React.FC<{
  a: string;
  b: string;
  at: number;
  dur?: number;
  ox?: string;
  oy?: string;
}> = ({ a, b, at, dur = 30, ox = "50%", oy = "50%" }) => {
  const f = useCurrentFrame();
  const r = interpolate(f, [at, at + dur], [-15, 140], CLAMP);
  const mask = `radial-gradient(circle at ${ox} ${oy}, #000 ${r}%, transparent ${r + 15}%)`;
  return (
    <AbsoluteFill>
      <Img src={staticFile(a)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      <AbsoluteFill style={{ WebkitMaskImage: mask, maskImage: mask }}>
        <Img src={staticFile(b)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
