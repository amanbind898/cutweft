import React from "react";
import { evolvePath } from "@remotion/paths";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CLAMP } from "./theme";

export type ThreadSegment = {
  d: string;
  fallsOnCut?: boolean;
};

export const Thread: React.FC<{
  segments: ThreadSegment[];
  at: number;
  draw?: number;
  cutAt?: number;
  width?: number;
  color?: string;
}> = ({ segments, at, draw = 18, cutAt, width = 7, color = "#C8161D" }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(f, [at, at + draw], [0, 1], CLAMP);
  const fall = cutAt === undefined ? 0 : spring({ frame: f - cutAt, fps, config: { damping: 20 } });

  return (
    <AbsoluteFill style={{ zIndex: 15, pointerEvents: "none" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", filter: "drop-shadow(0 4px 6px rgba(0,0,0,.45))" }}>
        {segments.map((s, i) => {
          const ev = evolvePath(p, s.d);
          const drop = s.fallsOnCut ? fall : 0;
          return (
            <path
              key={i}
              d={s.d}
              fill="none"
              stroke={color}
              strokeWidth={width}
              strokeLinecap="round"
              strokeDasharray={ev.strokeDasharray}
              strokeDashoffset={ev.strokeDashoffset}
              transform={`translate(0, ${drop * 120})`}
              opacity={1 - drop}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
