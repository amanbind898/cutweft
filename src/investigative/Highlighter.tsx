import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CLAMP, COLORS, MONO_FONT, TITLE_FONT } from "./theme";

export const Highlighter: React.FC<{
  title: string;
  source?: string;
  textPrefix: string;
  highlightText: string;
  textSuffix?: string;
  highlightColor?: string;
  x: number;
  y: number;
  w?: number;
  at?: number;
  highlightAt?: number;
}> = ({
  title,
  source,
  textPrefix,
  highlightText,
  textSuffix,
  highlightColor = COLORS.highlightYellowBg,
  x,
  y,
  w = 780,
  at = 0,
  highlightAt = at + 15,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Entrance spring
  const sp = spring({
    frame: frame - at,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  // Highlighter marker sweep
  const pSweep = interpolate(frame, [highlightAt, highlightAt + 14], [0, 1], CLAMP);

  const opacity = interpolate(frame, [at, at + 6], [0, 1], CLAMP);
  const ty = interpolate(sp, [0, 1], [40, 0]);

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        opacity,
        transform: `translateY(${ty}px)`,
        padding: "26px 32px",
        borderRadius: 24,
        background: "rgba(15, 23, 42, 0.92)",
        border: `2px solid rgba(148, 163, 184, 0.35)`,
        boxShadow: "0 20px 45px rgba(0,0,0,0.7), 0 0 30px rgba(0,0,0,0.4)",
        display: "flex",
        flexDirection: "column",
        gap: 14,
        zIndex: 25,
      }}
    >
      {/* Header bar: Document Title + Stamp */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid rgba(148, 163, 184, 0.2)",
          paddingBottom: 10,
        }}
      >
        <div
          style={{
            fontFamily: MONO_FONT,
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: 2,
            textTransform: "uppercase",
            color: COLORS.laserCyan,
          }}
        >
          {title}
        </div>
        {source && (
          <div
            style={{
              fontFamily: MONO_FONT,
              fontSize: 18,
              color: COLORS.textMuted,
            }}
          >
            {source}
          </div>
        )}
      </div>

      {/* Excerpt Body with Highlighter Sweep */}
      <div
        style={{
          fontFamily: TITLE_FONT,
          fontSize: 48,
          lineHeight: 1.25,
          color: COLORS.textMain,
          letterSpacing: 0.5,
        }}
      >
        <span>{textPrefix} </span>
        <span
          style={{
            position: "relative",
            display: "inline-block",
            color: "#000",
            fontWeight: 900,
            padding: "2px 8px",
            borderRadius: 6,
          }}
        >
          {/* Background Highlighter Fill Wipe */}
          <span
            style={{
              position: "absolute",
              inset: 0,
              backgroundColor: highlightColor,
              borderRadius: 6,
              clipPath: `inset(0 ${Math.max(0, 100 - pSweep * 100)}% 0 0)`,
              zIndex: -1,
            }}
          />
          {highlightText}
        </span>
        {textSuffix && <span> {textSuffix}</span>}
      </div>
    </div>
  );
};
