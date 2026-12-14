import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CLAMP, COLORS } from "./theme";

export const WindDispersal: React.FC<{
  at: number;
  blowAt: number;
  centerX?: number;
  centerY?: number;
}> = ({ at, blowAt, centerX = 540, centerY = 820 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const appear = interpolate(frame, [at, at + 8], [0, 1], CLAMP);
  const pBlow = interpolate(frame, [blowAt, blowAt + 24], [0, 1], CLAMP);

  // Wind speed accelerates when breeze strikes
  const windSpeed = interpolate(frame, [blowAt, blowAt + 20], [0.8, 3.4], CLAMP);

  // Bubble collapse & dissolve as it gets blown away to the right
  const bubbleOp = interpolate(frame, [blowAt + 6, blowAt + 26], [0.85, 0], CLAMP);
  const bubbleDriftX = pBlow * 260; // blows downwind to the right
  const bubbleStretchX = 1 + pBlow * 0.4;
  const bubbleSquashY = 1 - pBlow * 0.5;

  // Streamlines blowing left-to-right across the breathing zone and locket
  const lines = [
    { y: centerY - 260, speed: 1.1, len: 260 },
    { y: centerY - 180, speed: 1.4, len: 320 },
    { y: centerY - 110, speed: 1.6, len: 360 },
    { y: centerY + 140, speed: 1.8, len: 380 },
    { y: centerY + 220, speed: 2.1, len: 420 },
    { y: centerY + 300, speed: 1.5, len: 340 },
  ];

  return (
    <AbsoluteFill style={{ opacity: appear, pointerEvents: "none", zIndex: 15 }}>
      {/* Dynamic Wind Velocity Streamlines */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {lines.map((l, i) => {
          const shift = (((frame - blowAt) * windSpeed * l.speed * 4.5) % 1500) - 250;
          const lineOp = interpolate(frame, [blowAt - 8, blowAt + 12], [0, 0.65], CLAMP);
          if (lineOp <= 0) return null;
          return (
            <line
              key={i}
              x1={shift}
              y1={l.y}
              x2={shift + l.len}
              y2={l.y}
              stroke={`rgba(248, 250, 252, ${lineOp})`}
              strokeWidth={3}
              strokeDasharray="18 14"
              strokeLinecap="round"
            />
          );
        })}

        {/* Collapsing & Dispersing Bubble Outline Centered on Commuter's Head */}
        <ellipse
          cx={centerX + bubbleDriftX}
          cy={centerY}
          rx={260 * bubbleStretchX * (1 - pBlow * 0.3)}
          ry={240 * bubbleSquashY}
          fill="none"
          stroke={COLORS.laserCyan}
          strokeWidth={4}
          strokeDasharray="12 10"
          opacity={bubbleOp}
          style={{
            filter: "drop-shadow(0 0 14px rgba(6,182,212,0.75))",
          }}
        />
      </svg>

      {/* Negative Ion Particles Dispersing Downwind (Blown to the right) */}
      {Array.from({ length: 22 }).map((_, i) => {
        // Initial distribution orbiting commuter's head/neck
        const angle = (i / 22) * Math.PI * 2;
        const radX = 180 + (i % 4) * 25;
        const radY = 160 + (i % 3) * 25;
        const baseX = centerX + Math.cos(angle) * radX;
        const baseY = centerY + Math.sin(angle) * radY;

        // Downwind drift when wind hits
        const driftX = pBlow * (380 + (i % 5) * 120);
        const driftY = pBlow * ((i % 3 - 1) * 45);

        const ionOp = interpolate(
          frame,
          [at + 4, at + 12, blowAt + 12, blowAt + 28],
          [0, 1, 1, 0.1],
          CLAMP
        );

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: baseX + driftX,
              top: baseY + driftY,
              width: 10,
              height: 10,
              borderRadius: "50%",
              backgroundColor: COLORS.laserCyan,
              boxShadow: "0 0 14px #06B6D4, 0 0 4px #FFF",
              opacity: ionOp,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
