import React from "react";
import { evolvePath } from "@remotion/paths";
import { interpolate, useCurrentFrame } from "remotion";
import { CLAMP } from "./theme";

const D = "M 10 70 C 30 90, 45 115, 55 130 C 90 70, 140 25, 190 5";
export const Tick: React.FC<{ x: number; y: number; at: number; size?: number; color?: string }> = ({
  x,
  y,
  at,
  size = 200,
  color = "#C8161D",
}) => {
  const f = useCurrentFrame();
  const ev = evolvePath(interpolate(f, [at, at + 10], [0, 1], CLAMP), D);
  return (
    <svg
      viewBox="0 0 200 140"
      width={size}
      style={{
        position: "absolute",
        left: x,
        top: y,
        overflow: "visible",
        filter: "drop-shadow(0 6px 10px rgba(0,0,0,.45))",
        zIndex: 30,
      }}
    >
      <path
        d={D}
        fill="none"
        stroke={color}
        strokeWidth={14}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={ev.strokeDasharray}
        strokeDashoffset={ev.strokeDashoffset}
      />
    </svg>
  );
};
