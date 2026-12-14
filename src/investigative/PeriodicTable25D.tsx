import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CLAMP, COLORS, MONO_FONT, TITLE_FONT } from "./theme";

export type PeriodicTableMode = "overview" | "hydrogen" | "neon" | "carbon" | "noble" | "bonding";

export type PeriodicTable25DProps = {
  mode: PeriodicTableMode;
  at?: number;
  highlightAt?: number;
  sweepAt?: number;
};

// Simplified Periodic Grid Elements (Periods 1-3 + Group 18)
const PERIODIC_GRID = [
  // Period 1
  { symbol: "H", z: 1, mass: "1.008", group: 1, period: 1, special: "h" },
  { symbol: "He", z: 2, mass: "4.003", group: 8, period: 1, special: "noble" },
  // Period 2
  { symbol: "Li", z: 3, mass: "6.94", group: 1, period: 2 },
  { symbol: "Be", z: 4, mass: "9.01", group: 2, period: 2 },
  { symbol: "B", z: 5, mass: "10.81", group: 3, period: 2 },
  { symbol: "C", z: 6, mass: "12.01", group: 4, period: 2, special: "c" },
  { symbol: "N", z: 7, mass: "14.01", group: 5, period: 2 },
  { symbol: "O", z: 8, mass: "16.00", group: 6, period: 2 },
  { symbol: "F", z: 9, mass: "19.00", group: 7, period: 2 },
  { symbol: "Ne", z: 10, mass: "20.18", group: 8, period: 2, special: "ne" },
  // Period 3
  { symbol: "Na", z: 11, mass: "22.99", group: 1, period: 3 },
  { symbol: "Mg", z: 12, mass: "24.31", group: 2, period: 3 },
  { symbol: "Al", z: 13, mass: "26.98", group: 3, period: 3 },
  { symbol: "Si", z: 14, mass: "28.09", group: 4, period: 3 },
  { symbol: "P", z: 15, mass: "30.97", group: 5, period: 3 },
  { symbol: "S", z: 16, mass: "32.06", group: 6, period: 3 },
  { symbol: "Cl", z: 17, mass: "35.45", group: 7, period: 3 },
  { symbol: "Ar", z: 18, mass: "39.95", group: 8, period: 3, special: "ar" },
];

export const PeriodicTable25D: React.FC<PeriodicTable25DProps> = ({
  mode,
  at = 0,
  highlightAt = 10,
  sweepAt = 20,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Base entry spring for the entire scene element
  const sp = spring({
    frame: frame - at,
    fps,
    config: { damping: 14, stiffness: 100 },
  });

  // Secondary spring for the bottom telemetry cards (pops in slightly after the main hero)
  const cardSp = spring({
    frame: frame - at - 10,
    fps,
    config: { damping: 13, stiffness: 120 },
  });

  const floatY = Math.sin(t * 1.8) * 8;
  const floatRotX = 14 + Math.cos(t * 1.4) * 2;
  const floatRotY = -6 + Math.sin(t * 1.2) * 2;

  // -------------------------------------------------------------
  // MODE 1: OVERVIEW 2.5D GRID
  // -------------------------------------------------------------
  if (mode === "overview") {
    const isHighlight = frame >= highlightAt;
    const highlightProgress = interpolate(frame, [highlightAt, highlightAt + 15], [0, 1], CLAMP);

    return (
      <div
        style={{
          position: "absolute",
          left: 120,
          top: 300,
          width: 840,
          height: 720,
          transform: `perspective(1100px) rotateX(${floatRotX}deg) rotateY(${floatRotY}deg) translateY(${floatY}px) scale(${sp})`,
          transformStyle: "preserve-3d",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 20,
        }}
      >
        {/* Glow halo behind table */}
        <div
          style={{
            position: "absolute",
            width: 760,
            height: 440,
            borderRadius: "50%",
            background: "radial-gradient(ellipse at center, rgba(6,182,212,0.2) 0%, transparent 70%)",
            filter: "blur(40px)",
            zIndex: 0,
          }}
        />

        {/* 2.5D Periodic Grid Plate */}
        <div
          style={{
            position: "relative",
            zIndex: 5,
            display: "grid",
            gridTemplateColumns: "repeat(8, 88px)",
            gridAutoRows: "90px",
            gap: 10,
            padding: 20,
            borderRadius: 26,
            background: "rgba(15, 23, 42, 0.96)",
            border: "2px solid rgba(34, 211, 238, 0.42)",
            boxShadow: "0 25px 50px rgba(0,0,0,0.8), inset 0 0 30px rgba(34,211,238,0.10)",
            backdropFilter: "blur(12px)",
          }}
        >
          {PERIODIC_GRID.map((el, i) => {
            const isH = el.special === "h";
            const isNe = el.special === "ne";
            const isC = el.special === "c";
            const isAr = el.special === "ar";
            const isTarget = isH || isNe || isC || isAr;

            // Highlight tones
            let tileBg = "rgba(51, 65, 85, 0.78)";
            let tileBorder = "rgba(148, 163, 184, 0.72)";
            let textColor = "#E2E8F0";
            let glow = "none";
            let zOffset = 0;

            if (isTarget && isHighlight) {
              if (isH) {
                tileBg = "rgba(6, 182, 212, 0.25)";
                tileBorder = "#06B6D4";
                textColor = "#22D3EE";
                glow = "0 0 25px rgba(6, 182, 212, 0.6)";
                zOffset = 30 * highlightProgress;
              } else if (isNe) {
                tileBg = "rgba(236, 72, 153, 0.25)";
                tileBorder = "#EC4899";
                textColor = "#F472B6";
                glow = "0 0 25px rgba(236, 72, 153, 0.6)";
                zOffset = 30 * highlightProgress;
              } else if (isC) {
                tileBg = "rgba(245, 158, 11, 0.25)";
                tileBorder = "#F59E0B";
                textColor = "#FBBF24";
                glow = "0 0 25px rgba(245, 158, 11, 0.6)";
                zOffset = 30 * highlightProgress;
              } else if (isAr) {
                tileBg = "rgba(16, 185, 129, 0.25)";
                tileBorder = "#10B981";
                textColor = "#34D399";
                glow = "0 0 25px rgba(16, 185, 129, 0.6)";
                zOffset = 30 * highlightProgress;
              }
            }

            const colStart = el.period === 1 && el.group === 8 ? 8 : el.group;

            return (
              <div
                key={i}
                style={{
                  gridColumnStart: colStart,
                  borderRadius: 16,
                  background: tileBg,
                  border: `2px solid ${tileBorder}`,
                  boxShadow: glow,
                  transform: `translateZ(${zOffset}px)`,
                  transition: "all 0.2s ease",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "8px 6px",
                  cursor: "default",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", width: "100%", padding: "0 4px" }}>
                  <span style={{ fontFamily: MONO_FONT, fontSize: 13, fontWeight: 700, color: textColor }}>{el.z}</span>
                  <span style={{ fontFamily: MONO_FONT, fontSize: 11, color: "rgba(148,163,184,0.6)" }}>{el.mass}</span>
                </div>
                <div style={{ fontFamily: TITLE_FONT, fontSize: 36, fontWeight: 900, color: textColor, lineHeight: 1 }}>
                  {el.symbol}
                </div>
                <div style={{ fontFamily: MONO_FONT, fontSize: 10, letterSpacing: 1, color: isTarget && isHighlight ? textColor : "rgba(148,163,184,0.5)", textTransform: "uppercase" }}>
                  {isH ? "FAST" : isNe ? "MID" : isC ? "REASON" : isAr ? "CLOUD" : ""}
                </div>
              </div>
            );
          })}
        </div>

        {/* Big Bold Banner Callout (Animated Spring) */}
        <div
          style={{
            marginTop: 36,
            padding: "18px 36px",
            borderRadius: 24,
            background: "rgba(15, 23, 42, 0.98)",
            border: "3px solid #06B6D4",
            boxShadow: "0 15px 40px rgba(0,0,0,0.85), 0 0 35px rgba(6, 182, 212, 0.45)",
            display: "flex",
            alignItems: "center",
            gap: 18,
            transform: `scale(${cardSp})`,
            opacity: cardSp,
          }}
        >
          <span style={{ fontSize: 36 }}>🧪</span>
          <div>
            <div style={{ fontFamily: MONO_FONT, fontSize: 14, color: "#22D3EE", letterSpacing: 2, textTransform: "uppercase" }}>
              NOT A LINEAR LADDER · IT IS A PARETO MAP
            </div>
            <div style={{ fontFamily: TITLE_FONT, fontSize: 32, fontWeight: 900, letterSpacing: 1, color: "#FFFFFF", textTransform: "uppercase" }}>
              RIGHT ELEMENT FOR THE RIGHT TASK
            </div>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // MODE 2: HYDROGEN (Z=1) — LIGHTWEIGHT SPEED
  // -------------------------------------------------------------
  if (mode === "hydrogen") {
    const angle = (t * 4) % (Math.PI * 2);
    const orbitR = 190;
    const electronX = Math.cos(angle) * orbitR;
    const electronY = Math.sin(angle) * (orbitR * 0.45);

    return (
      <div
        style={{
          position: "absolute",
          left: 120,
          top: 270,
          width: 840,
          height: 750,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-start",
          transform: `scale(${sp})`,
          zIndex: 20,
        }}
      >
        {/* Orbital Center Visual */}
        <div style={{ position: "relative", width: 440, height: 400, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {/* Orbital path ellipse */}
          <svg style={{ position: "absolute", width: "100%", height: "100%", overflow: "visible" }}>
            <ellipse
              cx={220}
              cy={200}
              rx={orbitR}
              ry={orbitR * 0.45}
              fill="none"
              stroke="rgba(6, 182, 212, 0.5)"
              strokeWidth={3}
              strokeDasharray="8 6"
            />
            <ellipse
              cx={220}
              cy={200}
              rx={orbitR}
              ry={orbitR * 0.45}
              fill="none"
              stroke="rgba(6, 182, 212, 0.2)"
              strokeWidth={14}
            />
          </svg>

          {/* Central Nucleus / Hero Element Tile */}
          <div
            style={{
              position: "relative",
              zIndex: 10,
              width: 180,
              height: 210,
              borderRadius: 26,
              background: "rgba(15, 23, 42, 0.96)",
              border: "4px solid #06B6D4",
              boxShadow: "0 20px 50px rgba(0,0,0,0.9), 0 0 45px rgba(6, 182, 212, 0.7)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "16px 14px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
              <span style={{ fontFamily: MONO_FONT, fontSize: 24, fontWeight: 900, color: "#22D3EE" }}>1</span>
              <span style={{ fontFamily: MONO_FONT, fontSize: 16, color: "#94A3B8" }}>1.008</span>
            </div>
            <div style={{ fontFamily: TITLE_FONT, fontSize: 92, fontWeight: 900, color: "#FFFFFF", lineHeight: 1 }}>
              H
            </div>
            <div style={{ fontFamily: MONO_FONT, fontSize: 16, fontWeight: 800, letterSpacing: 2, color: "#22D3EE" }}>
              HYDROGEN
            </div>
          </div>

          {/* Orbiting Quantum Electron */}
          <div
            style={{
              position: "absolute",
              left: 220 + electronX - 14,
              top: 200 + electronY - 14,
              width: 28,
              height: 28,
              borderRadius: "50%",
              background: "#00F0FF",
              boxShadow: "0 0 25px #00F0FF, 0 0 50px #00F0FF",
              zIndex: 15,
            }}
          />
        </div>

        {/* HIGH IMPACT TELEMETRY DUAL STAT CARDS (Large & Eye-Catching) */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 20,
            marginTop: 24,
            width: "100%",
            transform: `scale(${cardSp}) translateY(${interpolate(cardSp, [0, 1], [30, 0])}px)`,
            opacity: cardSp,
          }}
        >
          {/* Card 1: Latency */}
          <div
            style={{
              padding: "20px 24px",
              borderRadius: 22,
              background: "rgba(15, 23, 42, 0.96)",
              border: "3.5px solid #06B6D4",
              boxShadow: "0 18px 45px rgba(0,0,0,0.85), 0 0 30px rgba(6, 182, 212, 0.4)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              height: 160,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontFamily: MONO_FONT, fontSize: 16, color: "#94A3B8", letterSpacing: 1.5 }}>
                ⚡ INFERENCE SPEED
              </span>
              <span style={{ fontSize: 24 }}>⚡</span>
            </div>
            <div style={{ fontFamily: TITLE_FONT, fontSize: 52, fontWeight: 900, color: "#22D3EE", lineHeight: 1 }}>
              &lt;50ms
            </div>
            <div style={{ fontFamily: MONO_FONT, fontSize: 15, fontWeight: 700, color: "#E2E8F0" }}>
              Ultra-fast local response loop
            </div>
          </div>

          {/* Card 2: Execution Role */}
          <div
            style={{
              padding: "20px 24px",
              borderRadius: 22,
              background: "rgba(15, 23, 42, 0.96)",
              border: "3.5px solid #10B981",
              boxShadow: "0 18px 45px rgba(0,0,0,0.85), 0 0 30px rgba(16, 185, 129, 0.4)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              height: 160,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontFamily: MONO_FONT, fontSize: 16, color: "#94A3B8", letterSpacing: 1.5 }}>
                📱 DEPLOY TARGET
              </span>
              <span style={{ fontSize: 24 }}>📱</span>
            </div>
            <div style={{ fontFamily: TITLE_FONT, fontSize: 44, fontWeight: 900, color: "#34D399", lineHeight: 1 }}>
              AGENT RUNNER
            </div>
            <div style={{ fontFamily: MONO_FONT, fontSize: 15, fontWeight: 700, color: "#E2E8F0" }}>
              High-frequency tool calling workhorse
            </div>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // MODE 3: NEON (Z=10) — BALANCED POWERHOUSE WITH ADJUSTABLE THINKING
  // -------------------------------------------------------------
  if (mode === "neon") {
    const neonPulse = 1 + Math.sin(t * 3) * 0.04;

    return (
      <div
        style={{
          position: "absolute",
          left: 120,
          top: 270,
          width: 840,
          height: 750,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-start",
          transform: `scale(${sp})`,
          zIndex: 20,
        }}
      >
        {/* Neon Hero Element Tile with Neon Magenta Glow */}
        <div style={{ position: "relative", width: 440, height: 350, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div
            style={{
              position: "absolute",
              width: 280,
              height: 280,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(236,72,153,0.35) 0%, transparent 70%)",
              filter: "blur(30px)",
            }}
          />

          <div
            style={{
              position: "relative",
              zIndex: 10,
              width: 190,
              height: 220,
              borderRadius: 26,
              background: "rgba(15, 23, 42, 0.96)",
              border: "4px solid #EC4899",
              boxShadow: "0 25px 60px rgba(0,0,0,0.95), 0 0 50px rgba(236, 72, 153, 0.7)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "16px 14px",
              transform: `scale(${neonPulse})`,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
              <span style={{ fontFamily: MONO_FONT, fontSize: 24, fontWeight: 900, color: "#F472B6" }}>10</span>
              <span style={{ fontFamily: MONO_FONT, fontSize: 16, color: "#94A3B8" }}>20.18</span>
            </div>
            <div style={{ fontFamily: TITLE_FONT, fontSize: 92, fontWeight: 900, color: "#FFFFFF", lineHeight: 1 }}>
              Ne
            </div>
            <div style={{ fontFamily: MONO_FONT, fontSize: 16, fontWeight: 800, letterSpacing: 2, color: "#F472B6" }}>
              NEON
            </div>
          </div>
        </div>

        {/* HIGH IMPACT DYNAMIC THINKING HERO CARD */}
        <div
          style={{
            marginTop: 20,
            width: "100%",
            borderRadius: 24,
            background: "rgba(15, 23, 42, 0.98)",
            border: "3.5px solid #EC4899",
            boxShadow: "0 20px 50px rgba(0,0,0,0.9), 0 0 45px rgba(236, 72, 153, 0.45)",
            padding: "22px 26px",
            display: "flex",
            flexDirection: "column",
            gap: 16,
            transform: `scale(${cardSp}) translateY(${interpolate(cardSp, [0, 1], [30, 0])}px)`,
            opacity: cardSp,
          }}
        >
          {/* Header Row */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontFamily: MONO_FONT, fontSize: 15, color: "#94A3B8", letterSpacing: 2, textTransform: "uppercase" }}>
                ⚡ SELECTABLE THINKING TIERS
              </div>
              <div style={{ fontFamily: TITLE_FONT, fontSize: 32, fontWeight: 900, color: "#FFFFFF" }}>
                CARBON BRAIN + HYDROGEN SPEED
              </div>
            </div>
            <div
              style={{
                padding: "10px 20px",
                borderRadius: 14,
                background: "rgba(236, 72, 153, 0.25)",
                border: "2px solid #EC4899",
                fontFamily: MONO_FONT,
                fontSize: 22,
                fontWeight: 900,
                color: "#F472B6",
                boxShadow: "0 0 20px rgba(236, 72, 153, 0.4)",
              }}
            >
              $3.00 / 1M
            </div>
          </div>

          {/* 4 Thinking Tier Large Interactive Badges */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
            {[
              { label: "LOW", sub: "Fast Triage", active: false },
              { label: "MED", sub: "General Dev", active: false },
              { label: "HIGH", sub: "Default Star", active: true },
              { label: "XHIGH", sub: "Rank #3 Bench", active: false },
            ].map((tier, idx) => (
              <div
                key={idx}
                style={{
                  padding: "12px 10px",
                  borderRadius: 16,
                  background: tier.active ? "rgba(236, 72, 153, 0.3)" : "rgba(30, 41, 59, 0.7)",
                  border: `2px solid ${tier.active ? "#EC4899" : "rgba(148, 163, 184, 0.3)"}`,
                  boxShadow: tier.active ? "0 0 20px rgba(236, 72, 153, 0.6)" : "none",
                  textAlign: "center",
                }}
              >
                <div style={{ fontFamily: MONO_FONT, fontSize: 18, fontWeight: 900, color: tier.active ? "#F472B6" : "#E2E8F0" }}>
                  {tier.label}
                </div>
                <div style={{ fontFamily: MONO_FONT, fontSize: 12, fontWeight: 600, color: tier.active ? "#FCE7F3" : "#94A3B8", marginTop: 4 }}>
                  {tier.sub}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // MODE 4: CARBON (Z=6) — HEAVY REASONING POWERHOUSE
  // -------------------------------------------------------------
  if (mode === "carbon") {
    const rotZ = Math.sin(t * 1.5) * 8;

    return (
      <div
        style={{
          position: "absolute",
          left: 120,
          top: 270,
          width: 840,
          height: 750,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-start",
          transform: `scale(${sp})`,
          zIndex: 20,
        }}
      >
        {/* Tetrahedral Covalent Bond Structure */}
        <div style={{ position: "relative", width: 440, height: 400, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {/* 4 Covalent Valence Arms */}
          <svg style={{ position: "absolute", width: "100%", height: "100%", overflow: "visible" }}>
            <line x1={220} y1={200} x2={220} y2={45} stroke="#F59E0B" strokeWidth={6} strokeDasharray="6 4" />
            <line x1={220} y1={200} x2={220} y2={355} stroke="#F59E0B" strokeWidth={6} strokeDasharray="6 4" />
            <line x1={220} y1={200} x2={45} y2={200} stroke="#F59E0B" strokeWidth={6} strokeDasharray="6 4" />
            <line x1={220} y1={200} x2={395} y2={200} stroke="#F59E0B" strokeWidth={6} strokeDasharray="6 4" />

            <circle cx={220} cy={45} r={18} fill="#F59E0B" filter="drop-shadow(0 0 15px #F59E0B)" />
            <circle cx={220} cy={355} r={18} fill="#F59E0B" filter="drop-shadow(0 0 15px #F59E0B)" />
            <circle cx={45} cy={200} r={18} fill="#F59E0B" filter="drop-shadow(0 0 15px #F59E0B)" />
            <circle cx={395} cy={200} r={18} fill="#F59E0B" filter="drop-shadow(0 0 15px #F59E0B)" />
          </svg>

          {/* Central Carbon Hero Element Tile */}
          <div
            style={{
              position: "relative",
              zIndex: 10,
              width: 180,
              height: 210,
              borderRadius: 26,
              background: "rgba(15, 23, 42, 0.96)",
              border: "4px solid #F59E0B",
              boxShadow: "0 20px 50px rgba(0,0,0,0.9), 0 0 45px rgba(245, 158, 11, 0.7)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "16px 14px",
              transform: `rotate(${rotZ}deg)`,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
              <span style={{ fontFamily: MONO_FONT, fontSize: 24, fontWeight: 900, color: "#FBBF24" }}>6</span>
              <span style={{ fontFamily: MONO_FONT, fontSize: 16, color: "#94A3B8" }}>12.011</span>
            </div>
            <div style={{ fontFamily: TITLE_FONT, fontSize: 92, fontWeight: 900, color: "#FFFFFF", lineHeight: 1 }}>
              C
            </div>
            <div style={{ fontFamily: MONO_FONT, fontSize: 16, fontWeight: 800, letterSpacing: 2, color: "#FBBF24" }}>
              CARBON
            </div>
          </div>
        </div>

        {/* BOLD HERO REASONING CARD (Overhauled to be impossible to miss!) */}
        <div
          style={{
            marginTop: 24,
            width: "100%",
            borderRadius: 24,
            background: "rgba(15, 23, 42, 0.98)",
            border: "3.5px solid #F59E0B",
            boxShadow: "0 20px 50px rgba(0,0,0,0.92), 0 0 45px rgba(245, 158, 11, 0.55)",
            padding: "20px 24px",
            display: "flex",
            alignItems: "center",
            gap: 24,
            transform: `scale(${cardSp}) translateY(${interpolate(cardSp, [0, 1], [30, 0])}px)`,
            opacity: cardSp,
          }}
        >
          {/* Big Eye-Catching Metric Block on Left */}
          <div
            style={{
              width: 170,
              height: 140,
              borderRadius: 18,
              background: "rgba(245, 158, 11, 0.15)",
              border: "2px solid #F59E0B",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <div style={{ fontFamily: TITLE_FONT, fontSize: 68, fontWeight: 900, color: "#FBBF24", lineHeight: 0.9 }}>
              4
            </div>
            <div style={{ fontFamily: MONO_FONT, fontSize: 16, fontWeight: 900, color: "#F59E0B", letterSpacing: 2, marginTop: 4 }}>
              BONDS
            </div>
            <div style={{ fontFamily: MONO_FONT, fontSize: 11, color: "#94A3B8" }}>
              TETRAVALENT
            </div>
          </div>

          {/* Right Information Section */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontFamily: MONO_FONT, fontSize: 15, fontWeight: 800, color: "#F59E0B", letterSpacing: 2, textTransform: "uppercase" }}>
                🧠 DEEP REASONING POWER
              </span>
              <span
                style={{
                  padding: "4px 12px",
                  borderRadius: 8,
                  background: "rgba(245, 158, 11, 0.2)",
                  border: "1px solid #F59E0B",
                  fontFamily: MONO_FONT,
                  fontSize: 14,
                  fontWeight: 800,
                  color: "#FBBF24",
                }}
              >
                FRONTIER CLASS
              </span>
            </div>

            <div style={{ fontFamily: TITLE_FONT, fontSize: 34, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.1 }}>
              COMPLEX SYSTEM ARCHITECTURE
            </div>

            <div style={{ fontFamily: MONO_FONT, fontSize: 16, fontWeight: 600, color: "#FDE68A" }}>
              Dense multi-token search for code refactoring & deep debug
            </div>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // MODE 5: NOBLE GASES (GROUP 18) — ARGON (Z=18)
  // -------------------------------------------------------------
  if (mode === "noble") {
    const electronCount = 8;
    const ringR = 190;

    return (
      <div
        style={{
          position: "absolute",
          left: 120,
          top: 270,
          width: 840,
          height: 750,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-start",
          transform: `scale(${sp})`,
          zIndex: 20,
        }}
      >
        <div style={{ position: "relative", width: 440, height: 400, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {/* Locked Valence Outer Ring SVG */}
          <svg style={{ position: "absolute", width: "100%", height: "100%", overflow: "visible" }}>
            <circle
              cx={220}
              cy={200}
              r={ringR}
              fill="rgba(16, 185, 129, 0.06)"
              stroke="#10B981"
              strokeWidth={4}
              filter="drop-shadow(0 0 20px rgba(16, 185, 129, 0.6))"
            />
            <circle
              cx={220}
              cy={200}
              r={ringR + Math.sin(t * 3) * 8}
              fill="none"
              stroke="rgba(16, 185, 129, 0.3)"
              strokeWidth={2}
            />
          </svg>

          {/* 8 Locked Valence Electrons */}
          {Array.from({ length: electronCount }).map((_, i) => {
            const electronAngle = (i / electronCount) * Math.PI * 2 + t * 0.4;
            const ex = 220 + Math.cos(electronAngle) * ringR;
            const ey = 200 + Math.sin(electronAngle) * ringR;

            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: ex - 12,
                  top: ey - 12,
                  width: 24,
                  height: 24,
                  borderRadius: "50%",
                  background: "#10B981",
                  boxShadow: "0 0 20px #10B981, 0 0 40px #10B981",
                  zIndex: 15,
                }}
              />
            );
          })}

          {/* Central Argon (Ar 18) Cloud Flagship Tile */}
          <div
            style={{
              position: "relative",
              zIndex: 10,
              width: 190,
              height: 220,
              borderRadius: 26,
              background: "rgba(15, 23, 42, 0.96)",
              border: "4px solid #10B981",
              boxShadow: "0 20px 50px rgba(0,0,0,0.9), 0 0 45px rgba(16, 185, 129, 0.7)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "16px 14px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
              <span style={{ fontFamily: MONO_FONT, fontSize: 24, fontWeight: 900, color: "#34D399" }}>18</span>
              <span style={{ fontFamily: MONO_FONT, fontSize: 16, color: "#94A3B8" }}>39.95</span>
            </div>
            <div style={{ fontFamily: TITLE_FONT, fontSize: 92, fontWeight: 900, color: "#FFFFFF", lineHeight: 1 }}>
              Ar
            </div>
            <div style={{ fontFamily: MONO_FONT, fontSize: 16, fontWeight: 800, letterSpacing: 2, color: "#34D399" }}>
              ARGON
            </div>
          </div>
        </div>

        {/* BOLD HERO CLOUD STABILITY CARD (Argon) */}
        <div
          style={{
            marginTop: 24,
            width: "100%",
            borderRadius: 24,
            background: "rgba(15, 23, 42, 0.98)",
            border: "3.5px solid #10B981",
            boxShadow: "0 20px 50px rgba(0,0,0,0.92), 0 0 45px rgba(16, 185, 129, 0.55)",
            padding: "20px 24px",
            display: "flex",
            alignItems: "center",
            gap: 24,
            transform: `scale(${cardSp}) translateY(${interpolate(cardSp, [0, 1], [30, 0])}px)`,
            opacity: cardSp,
          }}
        >
          {/* Big Eye-Catching Metric Block on Left */}
          <div
            style={{
              width: 170,
              height: 140,
              borderRadius: 18,
              background: "rgba(16, 185, 129, 0.15)",
              border: "2px solid #10B981",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <div style={{ fontFamily: TITLE_FONT, fontSize: 68, fontWeight: 900, color: "#34D399", lineHeight: 0.9 }}>
              8
            </div>
            <div style={{ fontFamily: MONO_FONT, fontSize: 16, fontWeight: 900, color: "#10B981", letterSpacing: 2, marginTop: 4 }}>
              VALENCE
            </div>
            <div style={{ fontFamily: MONO_FONT, fontSize: 11, color: "#94A3B8" }}>
              LOCKED SHELL
            </div>
          </div>

          {/* Right Information Section */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontFamily: MONO_FONT, fontSize: 15, fontWeight: 800, color: "#10B981", letterSpacing: 2, textTransform: "uppercase" }}>
                🛡️ GROUP 18 NOBLE GAS
              </span>
              <span
                style={{
                  padding: "4px 12px",
                  borderRadius: 8,
                  background: "rgba(16, 185, 129, 0.2)",
                  border: "1px solid #10B981",
                  fontFamily: MONO_FONT,
                  fontSize: 14,
                  fontWeight: 800,
                  color: "#34D399",
                }}
              >
                ENTERPRISE SLA
              </span>
            </div>

            <div style={{ fontFamily: TITLE_FONT, fontSize: 34, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.1 }}>
              ZERO BEHAVIOR DRIFT GUARANTEE
            </div>

            <div style={{ fontFamily: MONO_FONT, fontSize: 16, fontWeight: 600, color: "#A7F3D0" }}>
              100% deterministic inference for cloud backend pipelines
            </div>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // MODE 6: BONDING / LADDER VS MAP — PARETO ECOSYSTEM
  // -------------------------------------------------------------
  return (
    <div
      style={{
        position: "absolute",
        left: 120,
        top: 290,
        width: 840,
        height: 600,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        transform: `scale(${sp})`,
        zIndex: 20,
      }}
    >
      {/* 4 Elemental Models Side-by-Side Map */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, width: "100%" }}>
        {[
          { symbol: "H", z: 1, name: "HYDROGEN", role: "SPEED · EDGE", color: "#06B6D4", text: "#22D3EE" },
          { symbol: "Ne", z: 10, name: "NEON", role: "BALANCED $3", color: "#EC4899", text: "#F472B6" },
          { symbol: "C", z: 6, name: "CARBON", role: "DEEP REASON", color: "#F59E0B", text: "#FBBF24" },
          { symbol: "Ar", z: 18, name: "ARGON", role: "ZERO DRIFT", color: "#10B981", text: "#34D399" },
        ].map((item, idx) => (
          <div
            key={idx}
            style={{
              borderRadius: 20,
              background: "rgba(15, 23, 42, 0.95)",
              border: `3px solid ${item.color}`,
              boxShadow: `0 15px 35px rgba(0,0,0,0.8), 0 0 25px ${item.color}44`,
              padding: "16px 10px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
              height: 230,
            }}
          >
            <span style={{ fontFamily: MONO_FONT, fontSize: 18, fontWeight: 900, color: item.text }}>{item.z}</span>
            <div style={{ fontFamily: TITLE_FONT, fontSize: 62, fontWeight: 900, color: "#FFFFFF", lineHeight: 1 }}>
              {item.symbol}
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontFamily: MONO_FONT, fontSize: 13, fontWeight: 900, color: item.text, letterSpacing: 1 }}>
                {item.name}
              </div>
              <div style={{ fontFamily: MONO_FONT, fontSize: 10, color: "#94A3B8", marginTop: 4 }}>
                {item.role}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Community Poll Verdict Card */}
      <div
        style={{
          marginTop: 36,
          width: "100%",
          display: "flex",
          gap: 20,
        }}
      >
        <div
          style={{
            flex: 1,
            borderRadius: 18,
            background: "rgba(15, 23, 42, 0.95)",
            border: "2px solid #06B6D4",
            boxShadow: "0 10px 25px rgba(0,0,0,0.7), 0 0 20px rgba(6, 182, 212, 0.3)",
            padding: "16px 20px",
            textAlign: "center",
          }}
        >
          <div style={{ fontFamily: MONO_FONT, fontSize: 12, color: "#94A3B8" }}>[A] POLL VOTE</div>
          <div style={{ fontFamily: TITLE_FONT, fontSize: 26, fontWeight: 900, color: "#22D3EE" }}>
            GENIUS PARETO MAP 🧪
          </div>
        </div>

        <div
          style={{
            flex: 1,
            borderRadius: 18,
            background: "rgba(15, 23, 42, 0.95)",
            border: "2px solid #F59E0B",
            boxShadow: "0 10px 25px rgba(0,0,0,0.7), 0 0 20px rgba(245, 158, 11, 0.3)",
            padding: "16px 20px",
            textAlign: "center",
          }}
        >
          <div style={{ fontFamily: MONO_FONT, fontSize: 12, color: "#94A3B8" }}>[B] POLL VOTE</div>
          <div style={{ fontFamily: TITLE_FONT, fontSize: 26, fontWeight: 900, color: "#FBBF24" }}>
            MARKETING HYPE 📢
          </div>
        </div>
      </div>
    </div>
  );
};
