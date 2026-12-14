import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";

/** Moving grid + drifting glow + top progress bar + handle. */
const PATTERN = () => ({
  grid: { backgroundImage: `linear-gradient(rgba(${theme.accentRgb},.06) 2px,transparent 2px),linear-gradient(90deg,rgba(${theme.accentRgb},.06) 2px,transparent 2px)`, backgroundSize: "60px 60px" },
  dots: { backgroundImage: `radial-gradient(rgba(${theme.accentRgb},.16) 2.5px, transparent 3px)`, backgroundSize: "44px 44px" },
  lines: { backgroundImage: `repeating-linear-gradient(135deg, rgba(${theme.accentRgb},.05) 0 2px, transparent 2px 34px)` },
  // the soft-gradient looks still get a faint dot grid — keeps the "technical blueprint" feel on every video
  aurora: { backgroundImage: "radial-gradient(rgba(148,197,255,.10) 2px, transparent 2.5px)", backgroundSize: "48px 48px" },
  mesh: { backgroundImage: "radial-gradient(rgba(148,197,255,.10) 2px, transparent 2.5px)", backgroundSize: "48px 48px" },
  blueprint: {
    backgroundImage: `linear-gradient(rgba(${theme.accentRgb},.08) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(${theme.accentRgb},.08) 1.5px, transparent 1.5px)`,
    backgroundSize: "40px 40px",
  },
});

/** Background (one of four patterns, picked per video) + drifting glow + handle. (Progress bar: SafeArea.tsx, drawn above the scenes.) */
export const Chrome: React.FC<{ handle: string; total: number; background?: keyof ReturnType<typeof PATTERN>; category?: string }> = ({ handle, total, background = "grid", category }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg }}>
      {/* pattern covers the full frame; the drift scrolls the pattern itself (backgroundPosition), so there are no gaps
          at the edges and no jump when a translate wraps */}
      <AbsoluteFill style={{ ...PATTERN()[background], backgroundPosition: `${t * 8}px ${t * 14}px` }} />
      {background === "mesh" && (
        <>
          {[[theme.leak2, 200, 300, 0.21], [theme.glow2, 700, 900, 0.17], ["rgba(244,114,182,.16)", 100, 1300, 0.25], [theme.leak2, 800, 1600, 0.19]].map(([c, x, y, sp], i) => (
            <div key={i} style={{ position: "absolute", width: 820, height: 820, borderRadius: "50%", filter: "blur(140px)", background: c as string, opacity: 0.55,
              left: (x as number) - 410 + Math.sin(t * (sp as number) + i) * 180, top: (y as number) - 410 + Math.cos(t * (sp as number) * 0.8 + i) * 160 }} />
          ))}
        </>
      )}
      {background === "aurora" && (
        <>
          <div style={{ position: "absolute", width: 900, height: 900, borderRadius: "50%", filter: "blur(120px)", background: `rgba(${theme.accentRgb},.20)`, left: 300 + Math.sin(t * 0.3) * 260, top: 200 + Math.cos(t * 0.23) * 220 }} />
          <div style={{ position: "absolute", width: 800, height: 800, borderRadius: "50%", filter: "blur(130px)", background: theme.glow2, left: -200 + Math.cos(t * 0.27) * 220, top: 1000 + Math.sin(t * 0.31) * 200 }} />
        </>
      )}
      <div
        style={{
          position: "absolute", width: 1100, height: 1100, borderRadius: "50%",
          background: `radial-gradient(circle, rgba(${theme.accentRgb},.16), transparent 65%)`,
          left: -200, top: 200,
          transform: `translate(${Math.sin(t * 0.35) * 260 + 200}px, ${Math.cos(t * 0.27) * 300}px)`,
        }}
      />
      {/* top bar: topic category left (last part in accent), handle right — small but bright, inside the phone-crop margins */}
      <TopHeader handle={handle} category={category} />
    </AbsoluteFill>
  );
};

/** Shared top bar: category left (last segment accented), channel handle right. */
export const TopHeader: React.FC<{ handle: string; category?: string; accentColor?: string }> = ({
  handle,
  category,
  accentColor = theme.accent,
}) => (
  <>
    {category && (() => {
      const parts = category.split("·").map((x) => x.trim());
      const last = parts.pop();
      return (
        <div style={{ position: "absolute", top: 74, left: 120, font: `700 26px ${theme.mono}`, letterSpacing: 3, textTransform: "uppercase", color: theme.sub }}>
          {parts.map((x) => `${x} · `).join("")}<span style={{ color: accentColor }}>{last}</span>
        </div>
      );
    })()}
    <div style={{ position: "absolute", top: 74, right: 120, font: `700 26px ${theme.mono}`, color: theme.text, letterSpacing: 0.5 }}>{handle}</div>
  </>
);

/** Keep the moving follow prompt inside portrait crop margins. */
export const FollowChip: React.FC<{ total: number; at?: "top" | "bottom" }> = ({ total, at = "bottom" }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  if (height <= width) return null;
  const t = frame / fps;
  const CHIP = 150;
  const x = 120 + (width - 240 - CHIP) * Math.min(1, Math.max(0, t / Math.max(0.01, total)));
  const wave = Math.sin(t * 6) * 14;
  return (
    <div
      style={{
        position: "absolute",
        ...(at === "top" ? { top: 18 } : { bottom: 2 }),
        left: x,
        width: CHIP,
        zIndex: 20,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        font: `800 26px ${theme.font}`,
        color: theme.text,
        textShadow: "0 2px 10px rgba(0,0,0,0.9), 0 0 20px rgba(0,0,0,0.8)",
        letterSpacing: 0.5,
      }}
    >
      <span>Follow</span>
      <span aria-hidden="true"
        style={{
          width: 30,
          height: 30,
          lineHeight: "30px",
          transform: `rotate(${wave}deg)`,
          transformOrigin: "70% 90%",
          filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.8))",
        }}
      >👋</span>
    </div>
  );
};
