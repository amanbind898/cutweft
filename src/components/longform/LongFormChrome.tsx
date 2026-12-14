import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../../theme";

interface LongFormChromeProps {
  handle: string;
  seriesTitle?: string;
  chapterTitle: string;
  chapterIndex: number;
  totalChapters: number;
  totalDuration: number;
}

export const LongFormChrome: React.FC<LongFormChromeProps> = ({
  handle,
  seriesTitle = "JS UNDER THE HOOD · MASTERCLASS",
  chapterTitle,
  chapterIndex,
  totalChapters,
  totalDuration,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const currentMinutes = Math.floor(t / 60);
  const currentSeconds = Math.floor(t % 60);
  const totalMinutes = Math.floor(totalDuration / 60);
  const totalSeconds = Math.floor(totalDuration % 60);

  const timeStr = `${String(currentMinutes).padStart(2, "0")}:${String(currentSeconds).padStart(2, "0")} / ${String(totalMinutes).padStart(2, "0")}:${String(totalSeconds).padStart(2, "0")}`;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Background Animated Cyberpunk Grid */}
      <AbsoluteFill
        style={{
          inset: -60,
          backgroundImage:
            "linear-gradient(rgba(34, 211, 238, 0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(34, 211, 238, 0.04) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          transform: `translate(${(t * 10) % 64}px, ${(t * 12) % 64}px)`,
        }}
      />

      {/* Ambient Lighting Orbs */}
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 900,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(34,211,238,0.12), transparent 70%)",
          left: -150,
          top: -150,
          transform: `translate(${Math.sin(t * 0.25) * 120}px, ${Math.cos(t * 0.2) * 90}px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 800,
          height: 800,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(244,114,182,0.08), transparent 70%)",
          right: -100,
          bottom: -100,
          transform: `translate(${Math.cos(t * 0.22) * 100}px, ${Math.sin(t * 0.18) * 80}px)`,
        }}
      />

      {/* Top Header Glassmorphic Bar */}
      <div
        style={{
          position: "absolute",
          top: 28,
          left: 48,
          right: 48,
          height: 60,
          borderRadius: 16,
          background: "rgba(11, 18, 32, 0.94)",
          border: "1px solid rgba(255, 255, 255, 0.08)",
          boxShadow: "0 10px 30px rgba(0, 0, 0, 0.4)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 28px",
          fontFamily: theme.font,
        }}
      >
        {/* Left: Series & Channel Handle */}
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              backgroundColor: theme.accent,
              boxShadow: `0 0 12px ${theme.accent}`,
            }}
          />
          <span
            style={{
              fontFamily: theme.mono,
              fontSize: 14,
              fontWeight: 700,
              letterSpacing: 2,
              color: theme.accent,
              textTransform: "uppercase",
            }}
          >
            {seriesTitle}
          </span>
          <span style={{ color: "rgba(255, 255, 255, 0.25)", fontSize: 16 }}>•</span>
          <span
            style={{
              fontFamily: theme.mono,
              fontSize: 14,
              fontWeight: 500,
              color: theme.muted,
            }}
          >
            {handle}
          </span>
        </div>

        {/* Center: Current Chapter Badge */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            background: "rgba(34, 211, 238, 0.08)",
            border: "1px solid rgba(34, 211, 238, 0.25)",
            padding: "6px 18px",
            borderRadius: 20,
          }}
        >
          <span
            style={{
              fontFamily: theme.mono,
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: 1.5,
              color: theme.accent,
            }}
          >
            CH {chapterIndex + 1}/{totalChapters}
          </span>
          <span style={{ color: "rgba(255, 255, 255, 0.3)", fontSize: 13 }}>|</span>
          <span
            style={{
              fontSize: 14,
              fontWeight: 700,
              letterSpacing: 0.5,
              color: "#FFFFFF",
              textTransform: "uppercase",
            }}
          >
            {chapterTitle}
          </span>
        </div>

        {/* Right: Runtime Telemetry */}
        <div
          style={{
            fontFamily: theme.mono,
            fontSize: 14,
            fontWeight: 600,
            letterSpacing: 1,
            color: theme.muted,
          }}
        >
          {timeStr}
        </div>
      </div>

      {/* Bottom Progress Bar */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 5,
          background: "rgba(255, 255, 255, 0.08)",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${Math.min(100, (t / totalDuration) * 100)}%`,
            background: `linear-gradient(90deg, ${theme.accent}, #38BDF8)`,
            boxShadow: `0 0 16px ${theme.accent}`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
