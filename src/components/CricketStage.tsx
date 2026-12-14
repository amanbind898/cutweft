import { STUDIO } from "../studio.config";
import React from "react";
import { Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme as T } from "../theme";
import type { CricketStageEl, ArchTime } from "../types";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Reusable 2.5D Parallax Atmospheric Night City + Stadium Floodlights Backdrop */
const NightAtmosphere: React.FC<{
  lt: number;
  accent?: string;
  dangerGlow?: boolean;
}> = ({ lt, accent = "#10B981", dangerGlow = false }) => {
  // 2.5D Parallax drift: distant skyline moves half speed vs foreground glow
  const bgY = interpolate(lt, [0, 10], [0, -8], clamp);
  const midY = interpolate(lt, [0, 10], [0, -15], clamp);

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: 28, pointerEvents: "none" }}>
      {/* Deep atmospheric navy slate */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: dangerGlow
            ? "radial-gradient(circle at 50% 25%, rgba(239,68,68,0.22) 0%, rgba(15,23,42,0.92) 55%, #060913 100%)"
            : `radial-gradient(circle at 50% 20%, ${accent}2E 0%, rgba(11,19,43,0.92) 58%, #050811 100%)`,
        }}
      />

      {/* Subtle telemetry grid */}
      <div
        style={{
          position: "absolute",
          inset: -20,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
          transform: `translateY(${bgY}px)`,
        }}
      />

      {/* 2.5D Far City Skyline Silhouette */}
      <svg
        width="840"
        height="220"
        viewBox="0 0 840 220"
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          opacity: 0.38,
          transform: `translateY(${midY}px)`,
        }}
      >
        <path
          d="M0 220 L0 140 L35 140 L35 90 L72 90 L72 150 L105 150 L105 70 L150 70 L150 135 L185 135 L185 110 L225 110 L225 160 L265 160 L265 55 L315 55 L315 145 L360 145 L360 85 L405 85 L405 130 L450 130 L450 65 L505 65 L505 140 L545 140 L545 95 L590 95 L590 155 L635 155 L635 45 L685 45 L685 135 L730 135 L730 80 L780 80 L780 125 L840 125 L840 220 Z"
          fill="#020617"
        />
        {/* Tiny warm apartment lights in city skyline */}
        {[50, 120, 280, 295, 470, 488, 650, 668, 748].map((x, idx) => (
          <rect
            key={idx}
            x={x}
            y={idx % 2 === 0 ? 95 : 118}
            width="8"
            height="10"
            rx="1"
            fill={idx % 3 === 0 ? "#FACC15" : "#38BDF8"}
            opacity={0.55}
          />
        ))}
      </svg>

      {/* Atmospheric fog vignette along bottom */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 110,
          background: "linear-gradient(180deg, transparent 0%, rgba(15,23,42,0.85) 100%)",
        }}
      />
    </div>
  );
};

/** Vox-style Animated Fluorescent Highlighter Wipe */
const VoxHighlight: React.FC<{
  children: React.ReactNode;
  progress: number;
  color?: string;
  textColor?: string;
}> = ({ children, progress, color = "#FACC15", textColor = "#020617" }) => {
  const p = Math.max(0, Math.min(1, progress));
  return (
    <span style={{ position: "relative", display: "inline-block", padding: "2px 10px" }}>
      <span
        style={{
          position: "absolute",
          inset: 0,
          background: color,
          borderRadius: 6,
          clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`,
          boxShadow: p > 0.1 ? `0 0 18px ${color}66` : "none",
        }}
      />
      <span
        style={{
          position: "relative",
          zIndex: 1,
          color: p > 0.45 ? textColor : "#FFFFFF",
          transition: "color 0.12s",
        }}
      >
        {children}
      </span>
    </span>
  );
};

/** High-Impact Verdict Stamp with Impact Spring */
const VerdictStamp: React.FC<{
  text: string;
  tone: "danger" | "ok";
  triggerAt: number;
  t: number;
  fps: number;
  rotate?: number;
}> = ({ text, tone, triggerAt, t, fps, rotate = -4 }) => {
  if (t < triggerAt) return null;
  const s = spring({
    frame: Math.max(0, Math.round((t - triggerAt) * fps)),
    fps,
    config: { damping: 11, stiffness: 220 },
  });
  const scale = interpolate(s, [0, 1], [1.9, 1], clamp);
  const col = tone === "danger" ? "#EF4444" : "#10B981";
  const bg = tone === "danger" ? "rgba(127, 29, 29, 0.92)" : "rgba(6, 78, 59, 0.92)";

  return (
    <div
      style={{
        display: "inline-block",
        padding: "8px 22px",
        borderRadius: 12,
        border: `3.5px solid ${col}`,
        background: bg,
        color: "#FFFFFF",
        font: `900 22px ${T.mono}`,
        letterSpacing: 1.5,
        textTransform: "uppercase",
        transform: `rotate(${rotate}deg) scale(${scale})`,
        opacity: Math.min(1, s * 1.5),
        boxShadow: `0 10px 28px rgba(0,0,0,0.75), 0 0 24px ${col}66`,
      }}
    >
      {text}
    </div>
  );
};

export const CricketStage: React.FC<{ el: CricketStageEl; at: number; starts: number[] }> = ({
  el,
  at,
  starts,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const lt = Math.max(0, t - at);

  const abs = (x: ArchTime) => (x.s !== undefined ? starts[x.s] ?? at : at) + x.at;
  const steps = (el.steps ?? []).map((x: ArchTime & { [key: string]: any }) => ({ ...x, t0: abs(x) }));
  let k = 0;
  steps.forEach((st: { t0: number; [key: string]: any }, i: number) => {
    if (t >= st.t0) k = i;
  });
  const cur: ArchTime & { t0: number; [key: string]: any } = steps[k] || { t0: at, at: 0 };
  const pulse = 0.5 + 0.5 * Math.sin(t * 7);

  // Foreground 2.5D parallax drift
  const fgDriftY = interpolate(lt, [0, 10], [0, -10], clamp);

  switch (el.stage) {
    // =====================================================================
    // STAGE 1: HOOK — Atmospheric Stadium Phone + Spring Counter (0 -> 7.25 Cr)
    // =====================================================================
    case "hook": {
      const s0 = starts[0] ?? at;
      const s1 = starts[1] ?? at + 2.0;
      const s2 = starts[2] ?? at + 4.4;

      const enter = spring({ frame: Math.max(0, frame - Math.round(at * fps)), fps, config: { damping: 14 } });
      const metricEnter = spring({ frame: Math.max(0, frame - Math.round(s1 * fps)), fps, config: { damping: 12, stiffness: 160 } });
      const bubbleEnter = spring({ frame: Math.max(0, frame - Math.round(s2 * fps)), fps, config: { damping: 11, stiffness: 200 } });

      // Spring-driven viewer counter: ticks 0 -> 7,25,00,000 smoothly from frame 0!
      const countProg = interpolate(lt, [0.1, 3.2], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
      const liveViewers = Math.round(countProg * 72500000);
      const formattedViewers = liveViewers.toLocaleString("en-IN");

      return (
        <div
          style={{
            position: "relative",
            width: 840,
            height: 750,
            borderRadius: 28,
            overflow: "hidden",
            border: "1.5px solid rgba(16,185,129,0.3)",
            boxShadow: "0 24px 64px rgba(0,0,0,0.8)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "24px 28px",
            boxSizing: "border-box",
            opacity: enter,
          }}
        >
          <NightAtmosphere lt={lt} accent="#10B981" />

          {/* Top Telemetry Strip */}
          <div
            style={{
              position: "relative",
              zIndex: 2,
              width: "100%",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "6px 16px",
                borderRadius: 999,
                background: "rgba(10,18,32,0.85)",
                border: "1.5px solid rgba(16,185,129,0.45)",
              }}
            >
              <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#EF4444", boxShadow: "0 0 10px #EF4444" }} />
              <span style={{ font: `800 16px ${T.mono}`, color: "#FFFFFF", letterSpacing: 1.5 }}>LIVE BROADCAST</span>
            </div>
            <div
              style={{
                padding: "6px 14px",
                borderRadius: 999,
                background: "rgba(15,23,42,0.8)",
                border: "1px solid rgba(255,255,255,0.16)",
                font: `700 15px ${T.mono}`,
                color: "#94A3B8",
              }}
            >
              HOW LIVE STREAMING GENERALLY WORKS
            </div>
          </div>

          {/* 2.5D Phone Broadcast Mockup (Generic Blue vs Gold Pitch — ZERO brand UI) */}
          <div
            style={{
              position: "relative",
              zIndex: 3,
              width: 740,
              borderRadius: 28,
              background: "rgba(6, 12, 24, 0.92)",
              border: "3px solid #10B981",
              boxShadow: "0 25px 60px rgba(0,0,0,0.85), 0 0 40px rgba(16,185,129,0.25)",
              overflow: "hidden",
              transform: `translateY(${fgDriftY}px) scale(${0.95 + 0.05 * enter})`,
            }}
          >
            {/* Stadium Pitch Illustration (SVG Floodlit Night Stadium) */}
            <div
              style={{
                position: "relative",
                height: 235,
                background: "radial-gradient(ellipse at 50% 85%, #065F46 0%, #022C22 55%, #020617 100%)",
                padding: "18px 26px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              {/* Floodlight Towers */}
              <svg width="688" height="160" viewBox="0 0 688 160" style={{ position: "absolute", inset: 0, opacity: 0.75 }}>
                {/* Left & Right Stadium Floodlight Beams */}
                <polygon points="45,18 260,160 110,160" fill="url(#beamGrad)" opacity="0.22" />
                <polygon points="643,18 578,160 428,160" fill="url(#beamGrad)" opacity="0.22" />
                <rect x="35" y="10" width="24" height="12" rx="3" fill="#F8FAFC" />
                <rect x="629" y="10" width="24" height="12" rx="3" fill="#F8FAFC" />
                {/* Cricket Pitch Oval */}
                <ellipse cx="344" cy="145" rx="220" ry="34" fill="#059669" opacity="0.45" />
                <rect x="328" y="120" width="32" height="40" rx="3" fill="#D97706" opacity="0.7" />
                <defs>
                  <linearGradient id="beamGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="100%" stopColor="transparent" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Generic Scoreboard Top Row */}
              <div style={{ position: "relative", zIndex: 2, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div
                    style={{
                      padding: "6px 14px",
                      borderRadius: 10,
                      background: "#1D4ED8",
                      font: `900 20px ${T.font}`,
                      color: "#FFFFFF",
                    }}
                  >
                    TEAM A · 182/4
                  </div>
                  <span style={{ font: `700 20px ${T.mono}`, color: "#CBD5E1" }}>19.5 OV</span>
                </div>
                <div
                  style={{
                    padding: "6px 16px",
                    borderRadius: 999,
                    background: "rgba(239,68,68,0.22)",
                    border: "2px solid #EF4444",
                    font: `800 18px ${T.mono}`,
                    color: "#FCA5A5",
                  }}
                >
                  LAST BALL
                </div>
              </div>

              {/* Target Scoreboard Banner */}
              <div
                style={{
                  position: "relative",
                  zIndex: 2,
                  padding: "16px 24px",
                  borderRadius: 16,
                  background: "rgba(2, 6, 23, 0.86)",
                  border: "2px solid #F59E0B",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  boxShadow: "0 12px 28px rgba(0,0,0,0.7)",
                }}
              >
                <span style={{ font: `800 22px ${T.mono}`, color: "#94A3B8" }}>TARGET: 188</span>
                <span
                  style={{
                    font: `900 38px ${T.font}`,
                    color: "#FACC15",
                    letterSpacing: 1,
                    textShadow: "0 0 22px rgba(250,204,21,0.6)",
                  }}
                >
                  NEED 6 OFF 1
                </span>
              </div>
            </div>

            {/* Hostel Tension Speech Bubble (appears on s2) */}
            {t >= s2 && (
              <div
                style={{
                  padding: "12px 24px",
                  background: "rgba(127, 29, 29, 0.38)",
                  borderTop: "1.5px solid rgba(239,68,68,0.4)",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: 12,
                  transform: `scale(${0.85 + 0.15 * bubbleEnter})`,
                  opacity: bubbleEnter,
                }}
              >
                <span style={{ font: `800 20px ${T.mono}`, color: "#FCA5A5" }}>
                  ⚠️ HOSTEL CROWD: "PLEASE DON'T BUFFER NOW!!"
                </span>
              </div>
            )}
          </div>

          {/* High-Impact Hero Metric Card (7.25 Crore Spring Card) */}
          <div
            style={{
              position: "relative",
              zIndex: 4,
              width: 780,
              height: 156,
              borderRadius: 24,
              background: "rgba(11, 19, 43, 0.9)",
              backdropFilter: "blur(16px)",
              border: "2.5px solid rgba(16,185,129,0.55)",
              boxShadow: "0 0 36px rgba(16,185,129,0.28), inset 0 0 18px rgba(16,185,129,0.12)",
              padding: "18px 28px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              boxSizing: "border-box",
              transform: `translateY(${(1 - Math.max(0.25, metricEnter)) * 18}px)`,
            }}
          >
            <div>
              <div style={{ font: `900 56px/1 ${T.mono}`, color: "#34D399", letterSpacing: -1.5 }}>
                {formattedViewers}
              </div>
              <div style={{ font: `700 17px ${T.mono}`, color: "#94A3B8", marginTop: 6 }}>
                PEAK CONCURRENT STREAMS
              </div>
            </div>

            <div style={{ textAlign: "right", display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
              <div
                style={{
                  padding: "6px 16px",
                  borderRadius: 999,
                  border: "2px solid #10B981",
                  background: "rgba(16,185,129,0.18)",
                  font: `800 16px ${T.mono}`,
                  color: "#6EE7B7",
                  letterSpacing: 1.2,
                }}
              >
                7.25 CRORE RECORD
              </div>
              <div style={{ font: `600 15px ${T.mono}`, color: "#CBD5E1" }}>
                ICC RELEASE · 8 MAR 2026
              </div>
            </div>
          </div>
        </div>
      );
    }

    // =====================================================================
    // STAGE 2: ONE SERVER MYTH — Particle Request Storm + Stamp Crash
    // =====================================================================
    case "oneServer": {
      const s1 = starts[1] ?? at + 2.4;
      const s2 = starts[2] ?? at + 5.2;
      const crashAt = s1 + 0.6;
      const crashed = t >= crashAt;

      const reqProg = interpolate(lt, [0.3, crashAt - at], [0.05, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
      const reqPerSec = Math.round(reqProg * 12083333);

      // Particle storm positions (deterministic 28 packets flying from Phones -> One Server)
      const packets = Array.from({ length: 28 }, (_, i) => {
        const speed = 0.75 + random(`sp-${i}`) * 0.65;
        const phase = random(`ph-${i}`);
        const u = ((lt * speed + phase) % 1 + 1) % 1;
        const xSpread = (random(`xs-${i}`) - 0.5) * 440;
        const startX = 420 + xSpread;
        const endX = 420 + xSpread * 0.14;
        const x = interpolate(u, [0, 1], [startX, endX]);
        const y = interpolate(u, [0, 1], [115, 295]);
        return { x, y, u };
      });

      const chipWipe = interpolate(t, [s2 + 0.2, s2 + 1.0], [0, 1], clamp);

      return (
        <div
          style={{
            position: "relative",
            width: 840,
            height: 750,
            borderRadius: 28,
            overflow: "hidden",
            border: `2px solid ${crashed ? "rgba(239,68,68,0.5)" : "rgba(56,189,248,0.3)"}`,
            boxShadow: crashed ? "0 0 60px rgba(239,68,68,0.3)" : "0 24px 60px rgba(0,0,0,0.75)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "24px 28px",
            boxSizing: "border-box",
          }}
        >
          <NightAtmosphere lt={lt} accent={crashed ? "#EF4444" : "#38BDF8"} dangerGlow={crashed} />

          {/* Top Node: 72.5M PHONES */}
          <div
            style={{
              position: "relative",
              zIndex: 3,
              padding: "14px 36px",
              borderRadius: 18,
              background: "rgba(15,23,42,0.9)",
              border: "2px solid rgba(56,189,248,0.5)",
              display: "flex",
              alignItems: "center",
              gap: 16,
            }}
          >
            <span style={{ font: `900 26px ${T.font}`, color: "#FFFFFF" }}>72.5M PHONES</span>
            <span style={{ font: `800 18px ${T.mono}`, color: "#38BDF8", background: "rgba(56,189,248,0.16)", padding: "4px 12px", borderRadius: 8 }}>
              REQUESTING VIDEO
            </span>
          </div>

          {/* Physical Particle Request Storm Layer */}
          <svg width="840" height="230" viewBox="0 0 840 230" style={{ position: "absolute", top: 65, left: 0, zIndex: 2 }}>
            {packets.map((p, idx) => (
              <g key={idx} opacity={crashed ? (idx % 2 === 0 ? 0.9 : 0.35) : 0.85}>
                <circle cx={p.x} cy={p.y - 65} r={5} fill={crashed ? "#EF4444" : "#38BDF8"} />
                <line
                  x1={p.x}
                  y1={p.y - 65}
                  x2={p.x}
                  y2={p.y - 82}
                  stroke={crashed ? "#FCA5A5" : "#7DD3FC"}
                  strokeWidth="2.5"
                  opacity={0.6}
                />
              </g>
            ))}
          </svg>

          {/* Central Server Box */}
          <div
            style={{
              position: "relative",
              zIndex: 4,
              width: 720,
              marginTop: 70,
              padding: "26px 28px",
              borderRadius: 24,
              background: "rgba(10, 15, 28, 0.92)",
              backdropFilter: "blur(14px)",
              border: `3px solid ${crashed ? "#EF4444" : "#38BDF8"}`,
              boxShadow: crashed ? "0 0 50px rgba(239,68,68,0.45)" : "0 16px 40px rgba(0,0,0,0.7)",
              display: "flex",
              flexDirection: "column",
              gap: 16,
              transform: crashed ? `translateX(${Math.sin(frame * 2.5) * 3}px)` : "none",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ font: `900 30px ${T.font}`, color: "#FFFFFF" }}>SINGLE CENTRAL SERVER</span>
              <span
                style={{
                  padding: "6px 16px",
                  borderRadius: 10,
                  background: crashed ? "rgba(239,68,68,0.22)" : "rgba(56,189,248,0.16)",
                  border: `2px solid ${crashed ? "#EF4444" : "#38BDF8"}`,
                  font: `900 20px ${T.mono}`,
                  color: crashed ? "#FCA5A5" : "#7DD3FC",
                }}
              >
                {crashed ? "HTTP 503 OVERLOAD" : "INCOMING TRAFFIC"}
              </span>
            </div>

            {/* Live Request Counter */}
            <div style={{ background: "rgba(2,6,23,0.75)", borderRadius: 16, padding: "16px 22px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
                <span style={{ font: `700 17px ${T.mono}`, color: "#94A3B8", whiteSpace: "nowrap" }}>72.5M ÷ 6s CHUNKS</span>
                <span style={{ font: `900 36px ${T.mono}`, color: crashed ? "#EF4444" : "#38BDF8", whiteSpace: "nowrap" }}>
                  {reqPerSec.toLocaleString("en-IN")} <span style={{ fontSize: 18 }}>req/s</span>
                </span>
              </div>
              <div style={{ width: "100%", height: 14, borderRadius: 999, background: "rgba(255,255,255,0.08)", marginTop: 12, overflow: "hidden" }}>
                <div
                  style={{
                    width: `${Math.min(100, Math.round(reqProg * 100))}%`,
                    height: "100%",
                    background: crashed ? "#EF4444" : "#38BDF8",
                  }}
                />
              </div>
            </div>

            {/* Stamp overlay */}
            <div style={{ position: "absolute", right: 18, top: -32 }}>
              <VerdictStamp text="SERVER DOWN ❌" tone="danger" triggerAt={crashAt} t={t} fps={fps} rotate={-5} />
            </div>
          </div>

          {/* Open Loop Evidence Strip */}
          <div
            style={{
              position: "relative",
              zIndex: 4,
              width: 760,
              padding: "16px 24px",
              borderRadius: 18,
              background: "rgba(15,23,42,0.92)",
              border: "1.5px solid rgba(250,204,21,0.4)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span style={{ font: `700 20px ${T.mono}`, color: "#CBD5E1" }}>THE HIDDEN SHORTCUT:</span>
            <span style={{ font: `900 22px ${T.mono}` }}>
              <VoxHighlight progress={chipWipe} color="#FACC15" textColor="#020617">
                EVERYONE WANTS: seg1950.ts
              </VoxHighlight>
            </span>
          </div>
        </div>
      );
    }

    // =====================================================================
    // STAGE 3: FILM STRIP CHUNKS — Slicing + Vox Highlighter on Playlist + 18s Gap
    // =====================================================================
    case "filmStrip": {
      const s1 = starts[1] ?? at + 2.4;
      const s2 = starts[2] ?? at + 5.0;

      const sliceProg = interpolate(lt, [0.4, 1.4], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
      const segGap = interpolate(sliceProg, [0, 1], [0, 16]);
      const wipeProg = interpolate(t, [s1 + 0.3, s1 + 1.2], [0, 1], clamp);
      const clockEnter = spring({ frame: Math.max(0, frame - Math.round(s2 * fps)), fps, config: { damping: 14 } });

      return (
        <div
          style={{
            position: "relative",
            width: 840,
            height: 750,
            borderRadius: 28,
            overflow: "hidden",
            border: "1.5px solid rgba(16,185,129,0.35)",
            boxShadow: "0 24px 60px rgba(0,0,0,0.8)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "24px 28px",
            boxSizing: "border-box",
          }}
        >
          <NightAtmosphere lt={lt} accent="#10B981" />

          {/* Physical 35mm Film Strip Slicing Into Static Chunks */}
          <div
            style={{
              position: "relative",
              zIndex: 3,
              width: 780,
              padding: "18px 22px",
              borderRadius: 22,
              background: "rgba(10,18,32,0.9)",
              border: "2px solid rgba(16,185,129,0.45)",
              display: "flex",
              flexDirection: "column",
              gap: 14,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ font: `800 18px ${T.mono}`, color: "#34D399", letterSpacing: 1 }}>
                HLS CHUNKING · ~6s PER FILE
              </span>
              <span style={{ font: `700 15px ${T.mono}`, color: "#94A3B8" }}>APPLE HLS GUIDELINE · RFC 8216</span>
            </div>

            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: segGap }}>
              {[
                { id: "seg1948.ts", sub: "18s ago", acc: false },
                { id: "seg1949.ts", sub: "12s ago", acc: false },
                { id: "seg1950.ts", sub: "LAST BALL", acc: true },
              ].map((seg, i) => (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    padding: "14px 12px",
                    borderRadius: segGap > 4 ? 14 : 4,
                    background: seg.acc ? "rgba(16,185,129,0.22)" : "rgba(15,23,42,0.85)",
                    border: `2.5px solid ${seg.acc ? "#10B981" : "rgba(255,255,255,0.18)"}`,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 4,
                    boxShadow: seg.acc ? "0 0 28px rgba(16,185,129,0.35)" : "none",
                  }}
                >
                  <span style={{ font: `900 22px ${T.mono}`, color: seg.acc ? "#A7F3D0" : "#CBD5E1" }}>{seg.id}</span>
                  <span style={{ font: `700 15px ${T.mono}`, color: seg.acc ? "#FACC15" : "#64748B" }}>{seg.sub}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Authentic .m3u8 Playlist Card with Vox Fluorescent Highlighter Sweep */}
          <div
            style={{
              position: "relative",
              zIndex: 3,
              width: 780,
              padding: "20px 26px",
              borderRadius: 22,
              background: "rgba(6, 11, 22, 0.94)",
              border: "2px solid rgba(56,189,248,0.35)",
              font: `700 20px/1.6 ${T.mono}`,
              color: "#94A3B8",
              boxShadow: "0 16px 40px rgba(0,0,0,0.65)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ font: `800 15px ${T.mono}`, color: "#38BDF8" }}>playlist.m3u8 (LIVE INDEX)</span>
              <span style={{ font: `700 15px ${T.mono}`, color: "#64748B" }}>PLAIN TEXT</span>
            </div>
            <div>#EXTM3U</div>
            <div>#EXT-X-TARGETDURATION:6</div>
            <div>#EXTINF:6.0, seg1949.ts</div>
            <div style={{ marginTop: 4 }}>
              #EXTINF:6.0,{" "}
              <VoxHighlight progress={wipeProg} color="#FACC15" textColor="#020617">
                seg1950.ts ← LAST BALL
              </VoxHighlight>
            </div>
          </div>

          {/* Telemetry Latency Caliper: Stadium vs Phone */}
          <div
            style={{
              position: "relative",
              zIndex: 4,
              width: 780,
              height: 125,
              padding: "16px 28px",
              borderRadius: 22,
              background: "rgba(11, 19, 43, 0.9)",
              border: "2px solid rgba(245,158,11,0.5)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              boxSizing: "border-box",
              opacity: clockEnter,
              transform: `translateY(${(1 - clockEnter) * 16}px)`,
            }}
          >
            <div>
              <div style={{ font: `700 15px ${T.mono}`, color: "#94A3B8" }}>STADIUM REALITY</div>
              <div style={{ font: `900 32px ${T.mono}`, color: "#10B981" }}>21:47:30</div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  padding: "6px 18px",
                  borderRadius: 999,
                  background: "rgba(245,158,11,0.2)",
                  border: "2px solid #F59E0B",
                  font: `900 18px ${T.mono}`,
                  color: "#FACC15",
                }}
              >
                ~18s BUFFER LAG
              </div>
              <div style={{ font: `600 14px ${T.mono}`, color: "#94A3B8", marginTop: 6 }}>
                3 × 6s CHUNKS (RFC 8216 §6.3.3)
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ font: `700 15px ${T.mono}`, color: "#94A3B8" }}>PHONE STREAM</div>
              <div style={{ font: `900 32px ${T.mono}`, color: "#F59E0B" }}>21:47:12</div>
            </div>
          </div>
        </div>
      );
    }

    // =====================================================================
    // STAGE 4: CDN EDGE FAN-OUT — Layered City Nodes + Travelling Trace Pulses
    // =====================================================================
    case "cdnEdges": {
      const s1 = starts[1] ?? at + 2.2;
      const s2 = starts[2] ?? at + 4.8;

      const edgeTravel = interpolate(lt, [0.3, 1.4], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
      const fanActive = t >= s1;
      const badgeEnter = spring({ frame: Math.max(0, frame - Math.round(s2 * fps)), fps, config: { damping: 12, stiffness: 170 } });

      const edges = [
        { label: "PUNE EDGE", x: 165, users: "ARJUN" },
        { label: "NASHIK EDGE", x: 420, users: "USERS" },
        { label: "SATARA EDGE", x: 675, users: "RAVI" },
      ];

      // Continuous small fan-out traces from edges to phones
      const fanTraces = Array.from({ length: 18 }, (_, i) => {
        const edge = edges[i % 3];
        const phase = random(`fan-ph-${i}`);
        const speed = 0.7 + random(`fan-sp-${i}`) * 0.4;
        const u = ((lt * speed + phase) % 1 + 1) % 1;
        const dx = ((i % 6) - 2.5) * 28;
        const x = interpolate(u, [0, 1], [edge.x, edge.x + dx]);
        const y = interpolate(u, [0, 1], [355, 515]);
        return { x, y, u, highlight: i % 3 === 0 };
      });

      return (
        <div
          style={{
            position: "relative",
            width: 840,
            height: 750,
            borderRadius: 28,
            overflow: "hidden",
            border: "1.5px solid rgba(16,185,129,0.35)",
            boxShadow: "0 24px 60px rgba(0,0,0,0.8)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "24px 28px",
            boxSizing: "border-box",
          }}
        >
          <NightAtmosphere lt={lt} accent="#10B981" />

          {/* SVG Topology Curves + Travelling Traces */}
          <svg width="840" height="580" viewBox="0 0 840 580" style={{ position: "absolute", top: 0, left: 0, zIndex: 2 }}>
            {edges.map((e, i) => {
              const pathD = `M 420 96 Q ${(420 + e.x) / 2} 180 ${e.x} 285`;
              const px = interpolate(edgeTravel, [0, 1], [420, e.x]);
              const py = interpolate(edgeTravel, [0, 1], [96, 285]);
              return (
                <g key={i}>
                  <path d={pathD} fill="none" stroke="rgba(56,189,248,0.35)" strokeWidth="3" strokeDasharray="7 7" />
                  <circle cx={px} cy={py} r={8} fill="#38BDF8" />
                  <circle cx={px} cy={py} r={16} fill="#38BDF8" opacity={0.28} />
                </g>
              );
            })}

            {fanActive &&
              fanTraces.map((tr, idx) => (
                <g key={idx}>
                  <circle cx={tr.x} cy={tr.y} r={4.5} fill={tr.highlight ? "#34D399" : "#38BDF8"} opacity={0.9} />
                </g>
              ))}
          </svg>

          {/* Top Origin Encoder */}
          <div
            style={{
              position: "relative",
              zIndex: 3,
              padding: "14px 32px",
              borderRadius: 18,
              background: "rgba(10,18,32,0.92)",
              border: "2.5px solid #38BDF8",
              boxShadow: "0 0 30px rgba(56,189,248,0.3)",
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}
          >
            <span style={{ font: `900 24px ${T.font}`, color: "#38BDF8" }}>ORIGIN ENCODER</span>
            <span style={{ padding: "4px 12px", borderRadius: 8, background: "rgba(56,189,248,0.2)", font: `800 18px ${T.mono}`, color: "#E0F2FE" }}>
              seg1950.ts (1 COPY)
            </span>
          </div>

          {/* Middle 3 City Edge Cards */}
          <div style={{ position: "relative", zIndex: 3, display: "flex", gap: 18, width: 780, marginTop: 115 }}>
            {edges.map((e, idx) => {
              const cached = edgeTravel > 0.92;
              return (
                <div
                  key={idx}
                  style={{
                    flex: 1,
                    padding: "18px 14px",
                    borderRadius: 18,
                    background: "rgba(11, 19, 43, 0.92)",
                    border: `2.5px solid ${cached ? "#10B981" : "rgba(255,255,255,0.2)"}`,
                    boxShadow: cached ? "0 0 28px rgba(16,185,129,0.28)" : "none",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <span style={{ font: `900 21px ${T.font}`, color: "#FFFFFF" }}>{e.label}</span>
                  <span style={{ font: `800 16px ${T.mono}`, color: cached ? "#34D399" : "#94A3B8" }}>
                    {cached ? "CACHED ✓ seg1950" : "PULLING..."}
                  </span>
                  <span style={{ font: `600 13px ${T.mono}`, color: "#94A3B8" }}>INSIDE LOCAL ISP</span>
                </div>
              );
            })}
          </div>

          {/* Bottom City Phones Strip */}
          <div
            style={{
              position: "relative",
              zIndex: 3,
              width: 780,
              display: "flex",
              justifyContent: "space-around",
              marginTop: 55,
            }}
          >
            {["ARJUN (PUNE)", "MILLIONS LOCAL", "RAVI (VILLAGE)"].map((lbl, i) => (
              <div
                key={i}
                style={{
                  padding: "8px 18px",
                  borderRadius: 12,
                  background: i === 0 ? "rgba(16,185,129,0.2)" : "rgba(15,23,42,0.85)",
                  border: `1.5px solid ${i === 0 ? "#10B981" : "rgba(255,255,255,0.18)"}`,
                  font: `800 16px ${T.mono}`,
                  color: i === 0 ? "#6EE7B7" : "#CBD5E1",
                }}
              >
                📱 {lbl}
              </div>
            ))}
          </div>

          {/* Hero Metric Card (One Up, Crores Down) */}
          <div
            style={{
              position: "relative",
              zIndex: 4,
              width: 780,
              height: 120,
              borderRadius: 22,
              background: "rgba(11, 19, 43, 0.92)",
              border: "2.5px solid #10B981",
              boxShadow: "0 0 36px rgba(16,185,129,0.3)",
              padding: "16px 28px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              boxSizing: "border-box",
              transform: `scale(${0.92 + 0.08 * badgeEnter})`,
            }}
          >
            <div>
              <div style={{ font: `900 44px/1 ${T.mono}`, color: "#34D399" }}>99.9% EDGE HIT</div>
              <div style={{ font: `700 16px ${T.mono}`, color: "#94A3B8", marginTop: 4 }}>
                COPIES SIT INSIDE LOCAL ISP NETWORKS
              </div>
            </div>
            <div
              style={{
                padding: "8px 18px",
                borderRadius: 999,
                background: "rgba(16,185,129,0.2)",
                border: "2px solid #10B981",
                font: `900 18px ${T.mono}`,
                color: "#FFFFFF",
              }}
            >
              ONE UP · CRORES DOWN
            </div>
          </div>
        </div>
      );
    }

    // =====================================================================
    // STAGE 5: REQUEST COLLAPSING — 10,00,000 -> 1 Mutex Funnel Simulation
    // =====================================================================
    case "collapsing": {
      const s1 = starts[1] ?? at + 2.4;
      const s2 = starts[2] ?? at + 4.8;
      const lockActive = t >= s1;
      const wipeProg = interpolate(t, [s2 + 0.2, s2 + 1.0], [0, 1], clamp);
      const countDownProg = interpolate(t, [s1, s1 + 1.4], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

      return (
        <div
          style={{
            position: "relative",
            width: 840,
            height: 750,
            borderRadius: 28,
            overflow: "hidden",
            border: "1.5px solid rgba(245,158,11,0.4)",
            boxShadow: "0 24px 60px rgba(0,0,0,0.8)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "26px 28px",
            boxSizing: "border-box",
          }}
        >
          <NightAtmosphere lt={lt} accent="#F59E0B" />

          {/* Header Pill */}
          <div style={{ position: "relative", zIndex: 3, width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ font: `900 28px ${T.font}`, color: "#FFFFFF" }}>ORIGIN SHIELD · MUTEX LOCK</span>
            <span style={{ padding: "6px 16px", borderRadius: 999, border: "2px solid #F59E0B", background: "rgba(245,158,11,0.18)", font: `800 16px ${T.mono}`, color: "#FACC15", whiteSpace: "nowrap" }}>
              ILLUSTRATIVE · CLOUDFRONT
            </span>
          </div>

          {/* Visual Collapsing Funnel */}
          <div
            style={{
              position: "relative",
              zIndex: 3,
              width: 780,
              padding: "30px 28px",
              borderRadius: 24,
              background: "rgba(10,16,30,0.92)",
              border: "2.5px solid rgba(245,158,11,0.45)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            {/* Left: 10 Lakh Concurrent Misses */}
            <div style={{ textAlign: "center", width: 240 }}>
              <div style={{ font: `900 44px ${T.mono}`, color: "#EF4444" }}>10,00,000</div>
              <div style={{ font: `700 16px ${T.mono}`, color: "#FCA5A5", marginTop: 4 }}>CONCURRENT PHONES</div>
              <div style={{ font: `600 14px ${T.mono}`, color: "#94A3B8", marginTop: 4 }}>asking seg1950.ts</div>
            </div>

            {/* Center: Edge In-Flight Lock */}
            <div
              style={{
                padding: "16px 20px",
                borderRadius: 18,
                background: lockActive ? "rgba(245,158,11,0.22)" : "rgba(255,255,255,0.06)",
                border: `2.5px solid ${lockActive ? "#F59E0B" : "rgba(255,255,255,0.2)"}`,
                textAlign: "center",
                transform: `scale(${lockActive ? 1 + 0.04 * pulse : 1})`,
              }}
            >
              <div style={{ font: `900 26px ${T.mono}`, color: "#FACC15" }}>🔒 COLLAPSE</div>
              <div style={{ font: `700 14px ${T.mono}`, color: "#FDE68A", marginTop: 4 }}>HOLD IN-FLIGHT</div>
            </div>

            {/* Right: 1 Origin Request */}
            <div style={{ textAlign: "center", width: 220 }}>
              <div style={{ font: `900 54px ${T.mono}`, color: "#10B981" }}>1 REQ</div>
              <div style={{ font: `700 16px ${T.mono}`, color: "#6EE7B7", marginTop: 4 }}>SENT TO ORIGIN</div>
              <div style={{ font: `600 14px ${T.mono}`, color: "#94A3B8", marginTop: 4 }}>broadcasts to all</div>
            </div>
          </div>

          {/* Evidence Highlighter Card */}
          <div
            style={{
              position: "relative",
              zIndex: 3,
              width: 780,
              padding: "22px 28px",
              borderRadius: 22,
              background: "rgba(11, 19, 43, 0.92)",
              border: "2px solid rgba(16,185,129,0.45)",
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div style={{ font: `800 22px ${T.font}`, color: "#FFFFFF" }}>
              Mechanism:{" "}
              <VoxHighlight progress={wipeProg} color="#FACC15" textColor="#020617">
                REQUEST COLLAPSING
              </VoxHighlight>
            </div>
            <div style={{ font: `600 19px ${T.mono}`, color: "#CBD5E1", lineHeight: 1.45 }}>
              Instead of hammering Origin {countDownProg > 0.5 ? "1,000,000×" : "..."}, the Edge waits for the 1st fetch and fans out copies to all 9,99,999 queued sockets!
            </div>
          </div>
        </div>
      );
    }

    // =====================================================================
    // STAGE 6: ADAPTIVE BITRATE — Split-Screen Evidence Verdict (1080p vs 360p)
    // =====================================================================
    case "abr": {
      const s1 = starts[1] ?? at + 2.4;
      const badProgress = interpolate(lt, [0.2, 4.0], [8, 22], clamp);
      const goodProgress = interpolate(t, [s1, s1 + 1.6], [10, 100], clamp);

      return (
        <div
          style={{
            position: "relative",
            width: 840,
            height: 750,
            borderRadius: 28,
            overflow: "hidden",
            border: "1.5px solid rgba(255,255,255,0.16)",
            boxShadow: "0 24px 60px rgba(0,0,0,0.8)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "24px 26px",
            boxSizing: "border-box",
          }}
        >
          <NightAtmosphere lt={lt} accent="#10B981" />

          {/* Telemetry Network HUD */}
          <div style={{ position: "relative", zIndex: 3, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ font: `900 26px ${T.font}`, color: "#FFFFFF" }}>SPLIT-SCREEN REALITY TEST</span>
            <div
              style={{
                padding: "6px 16px",
                borderRadius: 999,
                background: "rgba(239,68,68,0.2)",
                border: "2px solid #EF4444",
                font: `800 17px ${T.mono}`,
                color: "#FCA5A5",
              }}
            >
              📶 WEAK VILLAGE 4G · 1 Mbps
            </div>
          </div>

          {/* Split-Screen Columns */}
          <div style={{ position: "relative", zIndex: 3, display: "flex", gap: 18, flex: 1, margin: "18px 0" }}>
            {/* LEFT: 1080p Trap */}
            <div
              style={{
                flex: 1,
                borderRadius: 22,
                background: "rgba(30, 10, 18, 0.88)",
                border: "2.5px solid #EF4444",
                padding: "22px 20px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div style={{ font: `800 16px ${T.mono}`, color: "#FCA5A5" }}>STATIC HIGH QUALITY</div>
                <div style={{ font: `900 40px ${T.font}`, color: "#FFFFFF", marginTop: 4 }}>1080p HD</div>
                <div style={{ font: `700 18px ${T.mono}`, color: "#94A3B8", marginTop: 6 }}>
                  6,000 kbps · 4.5 MB chunk
                </div>
              </div>

              <div>
                <div style={{ font: `900 42px ${T.mono}`, color: "#EF4444" }}>36s LOAD</div>
                <div style={{ font: `700 16px ${T.mono}`, color: "#FCA5A5", marginBottom: 8 }}>for a 6s video!</div>
                <div style={{ width: "100%", height: 14, borderRadius: 999, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
                  <div style={{ width: `${badProgress}%`, height: "100%", background: "#EF4444" }} />
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "center" }}>
                <VerdictStamp text="BUFFER HELL ❌" tone="danger" triggerAt={at + 0.9} t={t} fps={fps} rotate={-4} />
              </div>
            </div>

            {/* RIGHT: 360p Adaptive Switch */}
            <div
              style={{
                flex: 1,
                borderRadius: 22,
                background: "rgba(6, 28, 22, 0.9)",
                border: "2.5px solid #10B981",
                padding: "22px 20px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                boxShadow: "0 0 40px rgba(16,185,129,0.22)",
              }}
            >
              <div>
                <div style={{ font: `800 16px ${T.mono}`, color: "#6EE7B7" }}>ADAPTIVE BITRATE (ABR)</div>
                <div style={{ font: `900 40px ${T.font}`, color: "#34D399", marginTop: 4 }}>360p AUTO</div>
                <div style={{ font: `700 18px ${T.mono}`, color: "#94A3B8", marginTop: 6 }}>
                  365 kbps · 0.27 MB chunk
                </div>
              </div>

              <div>
                <div style={{ font: `900 42px ${T.mono}`, color: "#10B981" }}>2.2s LOAD</div>
                <div style={{ font: `700 16px ${T.mono}`, color: "#A7F3D0", marginBottom: 8 }}>instant smooth play!</div>
                <div style={{ width: "100%", height: 14, borderRadius: 999, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
                  <div style={{ width: `${goodProgress}%`, height: "100%", background: "#10B981" }} />
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "center" }}>
                <VerdictStamp text="ZERO BUFFER ✅" tone="ok" triggerAt={s1 + 0.5} t={t} fps={fps} rotate={3} />
              </div>
            </div>
          </div>

          {/* Bottom Source Attribution */}
          <div style={{ position: "relative", zIndex: 3, textAlign: "center", font: `600 15px ${T.mono}`, color: "#94A3B8" }}>
            ILLUSTRATIVE LADDER (APPLE HLS AUTHORING SPEC) · 36 Mb vs 2.19 Mb OVER 1 Mbps 4G
          </div>
        </div>
      );
    }

    // =====================================================================
    // STAGE 7: PRE-WARMING & PANIC MODE — Telemetry Spike Chart + Evidence Quote
    // =====================================================================
    case "preWarm": {
      const s1 = starts[1] ?? at + 2.8;
      const spikeProg = interpolate(lt, [0.2, 2.5], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
      const quoteWipe = interpolate(t, [s1 + 0.2, s1 + 1.1], [0, 1], clamp);

      const pts = [
        [20, 155],
        [130, 145],
        [230, 130],
        [330, 75],
        [440, 48],
        [560, 26],
        [680, 14],
      ];
      const maxPts = Math.max(2, Math.round(spikeProg * pts.length));
      const pathD = pts
        .slice(0, maxPts)
        .map(([x, y], i) => `${i === 0 ? "M" : "L"} ${x} ${y}`)
        .join(" ");

      return (
        <div
          style={{
            position: "relative",
            width: 840,
            height: 750,
            borderRadius: 28,
            overflow: "hidden",
            border: "1.5px solid rgba(16,185,129,0.35)",
            boxShadow: "0 24px 60px rgba(0,0,0,0.8)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "24px 28px",
            boxSizing: "border-box",
          }}
        >
          <NightAtmosphere lt={lt} accent="#10B981" />

          {/* Telemetry Spike Chart */}
          <div
            style={{
              position: "relative",
              zIndex: 3,
              width: 780,
              padding: "20px 24px",
              borderRadius: 22,
              background: "rgba(10,16,30,0.92)",
              border: "2px solid rgba(56,189,248,0.35)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <span style={{ font: `800 18px ${T.mono}`, color: "#38BDF8" }}>CONCURRENCY TELEMETRY · PRE-WARMING</span>
              <span style={{ padding: "4px 12px", borderRadius: 8, background: "rgba(16,185,129,0.2)", font: `800 15px ${T.mono}`, color: "#34D399" }}>
                +1M+ / MIN GROWTH
              </span>
            </div>

            <svg width="730" height="175" viewBox="0 0 730 175">
              {/* Pre-Toss Warm Threshold */}
              <line x1="20" y1="80" x2="710" y2="80" stroke="rgba(250,204,21,0.35)" strokeDasharray="6 6" strokeWidth="2" />
              <text x="360" y="108" fill="#FACC15" fontSize="14" fontFamily={T.mono} fontWeight="700">
                PRE-WARM THRESHOLD READY BEFORE TOSS ✓
              </text>
              <path d={pathD} fill="none" stroke="#10B981" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          {/* 4 Edge Server Racks Sliding Into Green State */}
          <div style={{ position: "relative", zIndex: 3, display: "flex", gap: 12, width: 780 }}>
            {["EDGE CLUSTER 1", "EDGE CLUSTER 2", "EDGE CLUSTER 3", "EDGE CLUSTER 4"].map((lbl, idx) => (
              <div
                key={idx}
                style={{
                  flex: 1,
                  padding: "14px 10px",
                  borderRadius: 14,
                  background: "rgba(11,19,43,0.92)",
                  border: "2px solid #10B981",
                  textAlign: "center",
                }}
              >
                <div style={{ font: `800 14px ${T.font}`, color: "#FFFFFF" }}>{lbl}</div>
                <div style={{ font: `700 13px ${T.mono}`, color: "#34D399", marginTop: 4 }}>WARM ✓</div>
              </div>
            ))}
          </div>

          {/* Evidence Blog Quote with Highlighter Sweep */}
          <div
            style={{
              position: "relative",
              zIndex: 3,
              width: 780,
              padding: "20px 26px",
              borderRadius: 22,
              background: "rgba(15,23,42,0.94)",
              border: "2.5px solid #F59E0B",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <div style={{ font: `900 28px ${T.font}` }}>
                <VoxHighlight progress={quoteWipe} color="#FACC15" textColor="#020617">
                  "THE VIDEO MUST PLAY!"
                </VoxHighlight>
              </div>
              <div style={{ font: `600 16px ${T.mono}`, color: "#CBD5E1", marginTop: 8 }}>
                JioHotstar Engineering Blog (2024) · AWS re:Invent CMY302
              </div>
            </div>

            <div
              style={{
                padding: "10px 16px",
                borderRadius: 12,
                background: "rgba(239,68,68,0.18)",
                border: "1.5px solid #EF4444",
                textAlign: "center",
              }}
            >
              <div style={{ font: `800 14px ${T.mono}`, color: "#FCA5A5" }}>RECS & COMMENTS</div>
              <div style={{ font: `900 18px ${T.mono}`, color: "#FFFFFF" }}>SWITCHED OFF</div>
            </div>
          </div>
        </div>
      );
    }

    // =====================================================================
    // STAGE 8: LOOP-BACK VERDICT — Winning Six + 4-Step Takeaway
    // =====================================================================
    case "takeaway": {
      const s1 = starts[1] ?? at + 2.2;
      const winStamp = spring({ frame: Math.max(0, frame - Math.round(at * fps)), fps, config: { damping: 12, stiffness: 180 } });
      const formulaEnter = spring({ frame: Math.max(0, frame - Math.round(s1 * fps)), fps, config: { damping: 14 } });

      return (
        <div
          style={{
            position: "relative",
            width: 840,
            height: 750,
            borderRadius: 28,
            overflow: "hidden",
            border: "2px solid #10B981",
            boxShadow: "0 24px 64px rgba(0,0,0,0.85), 0 0 48px rgba(16,185,129,0.28)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "24px 28px",
            boxSizing: "border-box",
          }}
        >
          <NightAtmosphere lt={lt} accent="#10B981" />

          {/* Loop-back Winning Scoreboard Payoff */}
          <div
            style={{
              position: "relative",
              zIndex: 3,
              width: 780,
              padding: "18px 26px",
              borderRadius: 20,
              background: "rgba(6, 78, 59, 0.55)",
              border: "2.5px solid #34D399",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              transform: `scale(${0.92 + 0.08 * winStamp})`,
            }}
          >
            <div>
              <div style={{ font: `700 16px ${T.mono}`, color: "#A7F3D0" }}>LAST BALL PAYOFF (PUNE & VILLAGE)</div>
              <div style={{ font: `900 34px ${T.font}`, color: "#FFFFFF", marginTop: 2 }}>SIX! MATCH WON 🏆</div>
            </div>
            <VerdictStamp text="IT DIDN'T BUFFER ✓" tone="ok" triggerAt={at + 0.3} t={t} fps={fps} rotate={-2} />
          </div>

          {/* 4-Step Engineering Formula */}
          <div
            style={{
              position: "relative",
              zIndex: 3,
              width: 780,
              padding: "24px 26px",
              borderRadius: 24,
              background: "rgba(10, 16, 30, 0.92)",
              border: "2px solid rgba(255,255,255,0.14)",
              display: "flex",
              flexDirection: "column",
              gap: 12,
              opacity: formulaEnter,
              transform: `translateY(${(1 - formulaEnter) * 14}px)`,
            }}
          >
            <div style={{ font: `900 26px ${T.font}`, color: "#34D399", letterSpacing: 1 }}>
              HOW 7.25 CRORE STREAM AT ONCE:
            </div>
            {[
              { k: "1. CUT IT", v: "6-second static HLS chunks (.ts files)" },
              { k: "2. COPY NEAR", v: "City CDN edge servers inside local ISPs" },
              { k: "3. COLLAPSE", v: "10 Lakh simultaneous misses → 1 Origin req" },
              { k: "4. ADAPT", v: "Auto bitrate drop (1080p → 360p) beats buffering" },
            ].map((item, idx) => (
              <div
                key={idx}
                style={{
                  padding: "10px 16px",
                  borderRadius: 12,
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(16,185,129,0.25)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ font: `800 19px ${T.mono}`, color: "#FACC15" }}>{item.k}</span>
                <span style={{ font: `600 18px ${T.font}`, color: "#E2E8F0" }}>{item.v}</span>
              </div>
            ))}
          </div>

          {/* Persistent Rule Attribution */}
          <div style={{ position: "relative", zIndex: 3, font: `700 15px ${T.mono}`, color: "#94A3B8" }}>
            HOW LIVE STREAMING GENERALLY WORKS · FOLLOW {STUDIO.handle}
          </div>
        </div>
      );
    }

    default:
      return null;
  }
};
