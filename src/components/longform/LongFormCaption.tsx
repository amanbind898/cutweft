import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Sentence } from "../../types";
import { theme } from "../../theme";

const isKey = (w: string) => {
  const letters = w.replace(/[^A-Za-z]/g, "");
  return letters.length >= 2 && letters === letters.toUpperCase();
};

export const LongFormCaption: React.FC<{ sentences: Sentence[] }> = ({ sentences }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Find sentence currently speaking
  const s = sentences.find((x) => t >= x.start && t < x.start + x.dur + 0.15);
  if (!s) return null;

  const p = spring({
    frame: frame - Math.round(s.start * fps),
    fps,
    config: { damping: 14, stiffness: 220 },
  });

  const k = spring({
    frame: frame - Math.round((s.start + 0.1) * fps),
    fps,
    config: { damping: 10, stiffness: 240, mass: 0.5 },
  });

  const words = s.text.split(" ");

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 42,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        pointerEvents: "none",
        zIndex: 50,
      }}
    >
      <div
        style={{
          background: "rgba(11, 18, 32, 0.95)",
          border: "1px solid rgba(34, 211, 238, 0.28)",
          borderRadius: 18,
          padding: "10px 32px",
          boxShadow: "0 14px 40px rgba(0, 0, 0, 0.6), 0 0 20px rgba(34, 211, 238, 0.12)",
          opacity: Math.min(1, p * 1.5),
          transform: `translateY(${(1 - p) * 16}px) scale(${0.92 + 0.08 * p})`,
        }}
      >
        <span
          style={{
            fontFamily: theme.font,
            fontWeight: 800,
            fontSize: 34,
            lineHeight: 1.3,
            letterSpacing: -0.5,
            color: "#FFFFFF",
          }}
        >
          {words.map((w, i) => {
            const key = isKey(w);
            return (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  margin: "0 0.18em",
                  color: key ? theme.accent : "#FFFFFF",
                  transform: key ? `scale(${0.92 + 0.08 * k})` : undefined,
                  textShadow: key ? `0 0 16px ${theme.accent}` : "none",
                }}
              >
                {w}
              </span>
            );
          })}
        </span>
      </div>
    </div>
  );
};
