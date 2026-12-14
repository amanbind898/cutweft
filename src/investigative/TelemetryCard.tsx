import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CLAMP, COLORS, MONO_FONT, TITLE_FONT } from "./theme";

export type TelemetryTone = "default" | "danger" | "safe" | "cyan";

export const TelemetryCard: React.FC<{
  label: string;
  value: string | number;
  unit?: string;
  tone?: TelemetryTone;
  x: number;
  y: number;
  w?: number;
  at?: number;
  out?: number;
  countFrom?: number;
  countTo?: number;
}> = ({ label, value, unit, tone = "default", x, y, w = 420, at = 0, out, countFrom, countTo }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sp = spring({
    frame: frame - at,
    fps,
    config: { damping: 14, stiffness: 140, mass: 0.8 },
  });

  const getColors = () => {
    switch (tone) {
      case "danger":
        return {
          bg: COLORS.hazardRedBg,
          border: COLORS.hazardRedBorder,
          text: COLORS.hazardRed,
          glow: "rgba(239, 68, 68, 0.4)",
        };
      case "safe":
        return {
          bg: COLORS.safetyGreenBg,
          border: COLORS.safetyGreenBorder,
          text: COLORS.safetyGreen,
          glow: "rgba(16, 185, 129, 0.4)",
        };
      case "cyan":
        return {
          bg: COLORS.laserCyanBg,
          border: COLORS.laserCyanBorder,
          text: COLORS.laserCyan,
          glow: "rgba(6, 182, 212, 0.4)",
        };
      default:
        return {
          bg: COLORS.cardBg,
          border: COLORS.cardBorder,
          text: COLORS.textMain,
          glow: "rgba(148, 163, 184, 0.2)",
        };
    }
  };

  const c = getColors();

  // Dynamic counter if countFrom & countTo are provided
  const displayVal = (() => {
    if (countFrom !== undefined && countTo !== undefined) {
      const k = interpolate(frame, [at + 6, at + 36], [countFrom, countTo], CLAMP);
      return Math.round(k);
    }
    return value;
  })();

  const scale = interpolate(sp, [0, 1], [0.85, 1]);
  const opacity =
    out !== undefined
      ? interpolate(frame, [at, at + 6, out, out + 6], [0, 1, 1, 0], CLAMP)
      : interpolate(frame, [at, at + 6], [0, 1], CLAMP);
  const ty = interpolate(sp, [0, 1], [30, 0]);

  if (out !== undefined && frame > out + 6) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        opacity,
        transform: `translateY(${ty}px) scale(${scale})`,
        padding: "18px 24px",
        borderRadius: 20,
        background: c.bg,
        border: `2px solid ${c.border}`,
        backdropFilter: "blur(16px)",
        boxShadow: `0 14px 35px rgba(0,0,0,0.6), 0 0 25px ${c.glow}`,
        display: "flex",
        flexDirection: "column",
        gap: 6,
        zIndex: 20,
      }}
    >
      <div
        style={{
          fontFamily: MONO_FONT,
          fontSize: 22,
          fontWeight: 700,
          letterSpacing: 2.5,
          textTransform: "uppercase",
          color: COLORS.textMuted,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            backgroundColor: c.text,
            boxShadow: `0 0 10px ${c.text}`,
          }}
        />
        {label}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: 10,
        }}
      >
        <div
          style={{
            fontFamily: TITLE_FONT,
            fontSize: 72,
            lineHeight: 1,
            fontWeight: 900,
            color: c.text,
            letterSpacing: 1,
          }}
        >
          {displayVal}
        </div>
        {unit && (
          <div
            style={{
              fontFamily: MONO_FONT,
              fontSize: 26,
              fontWeight: 800,
              color: c.text,
              opacity: 0.85,
            }}
          >
            {unit}
          </div>
        )}
      </div>
    </div>
  );
};
