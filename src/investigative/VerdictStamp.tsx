import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CLAMP, COLORS, TITLE_FONT } from "./theme";

export const VerdictStamp: React.FC<{
  text: string;
  tone: "danger" | "safe";
  x: number;
  y: number;
  at?: number;
  rot?: number;
}> = ({ text, tone, x, y, at = 0, rot = -7 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sp = spring({
    frame: frame - at,
    fps,
    config: { damping: 12, stiffness: 220, mass: 0.6 },
  });

  const isDanger = tone === "danger";
  const color = isDanger ? COLORS.hazardRed : COLORS.safetyGreen;
  const bg = isDanger ? COLORS.hazardRedBg : COLORS.safetyGreenBg;
  const border = isDanger ? COLORS.hazardRedBorder : COLORS.safetyGreenBorder;

  const scale = interpolate(sp, [0, 1], [2.4, 1]);
  const opacity = interpolate(frame, [at, at + 4], [0, 1], CLAMP);
  const r = interpolate(sp, [0, 1], [rot - 12, rot]);

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        opacity,
        transform: `rotate(${r}deg) scale(${scale})`,
        padding: "16px 28px",
        borderRadius: 16,
        background: bg,
        border: `5px solid ${border}`,
        boxShadow: `0 15px 35px rgba(0,0,0,0.8), 0 0 30px ${color}66`,
        fontFamily: TITLE_FONT,
        fontSize: 54,
        fontWeight: 900,
        letterSpacing: 3,
        textTransform: "uppercase",
        color,
        display: "inline-flex",
        alignItems: "center",
        gap: 12,
        zIndex: 50,
        pointerEvents: "none",
      }}
    >
      {text}
    </div>
  );
};
