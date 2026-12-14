import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type MarketSplitEl = Extract<El, { kind: "marketSplit" }>;

/**
 * Scene 1: The Global AI Capital Divergence (East vs West)
 * Elite financial journalism design (Bloomberg / FT / Vox).
 * Clean, monumental dual-pillar comparison contrasting US AI expansion vs China tech contraction.
 */
export const MarketSplit: React.FC<{
  el: MarketSplitEl;
  at: number;
  starts: number[];
}> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Spring entrance
  const entrance = spring({
    frame: Math.max(0, frame - Math.round(at * fps)),
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  // Reveal metrics on respective speech beats
  const tUS = starts[1] ?? at + 1.2;
  const tChina = starts[2] ?? at + 2.8;

  const revealUS = interpolate(t, [tUS, tUS + 0.4], [0, 1], clamp);
  const revealChina = interpolate(t, [tChina, tChina + 0.4], [0, 1], clamp);

  const h = el.height ?? 620;

  return (
    <div
      style={{
        width: 800,
        height: h,
        margin: "0 auto",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        borderRadius: 24,
        background: "linear-gradient(180deg, #0A0F1D 0%, #060913 100%)",
        border: "1px solid rgba(255, 255, 255, 0.1)",
        boxShadow: "0 20px 50px rgba(0, 0, 0, 0.6)",
        padding: "28px 24px",
        overflow: "hidden",
        boxSizing: "border-box",
        opacity: entrance,
        transform: `translateY(${(1 - entrance) * 20}px)`,
      }}
    >
      {/* Editorial Category Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
          paddingBottom: 16,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              background: "#10B981",
            }}
          />
          <span
            style={{
              font: `700 24px ${T.label}`,
              color: "#CBD5E1",
              letterSpacing: 3,
            }}
          >
            GLOBAL CAPITAL FLOWS · 2026
          </span>
        </div>

        <span
          style={{
            font: `700 22px ${T.mono}`,
            color: "#64748B",
            letterSpacing: 1,
          }}
        >
          EAST vs WEST
        </span>
      </div>

      {/* Main Dual Divergence Body */}
      <div
        style={{
          display: "flex",
          gap: 16,
          margin: "16px 0",
          flex: 1,
        }}
      >
        {/* LEFT COLUMN: UNITED STATES (AI SUPER-CYCLE) */}
        <div
          style={{
            flex: 1,
            borderRadius: 18,
            background: "rgba(16, 185, 129, 0.04)",
            border: "1.5px solid rgba(16, 185, 129, 0.25)",
            padding: "24px 20px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          {/* Market / Country Tag */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span
              style={{
                font: `700 22px ${T.label}`,
                color: "#10B981",
                background: "rgba(16, 185, 129, 0.12)",
                padding: "4px 12px",
                borderRadius: 8,
                letterSpacing: 1.5,
              }}
            >
              US · NASDAQ
            </span>

            <span style={{ font: `700 22px ${T.mono}`, color: "#10B981" }}>
              ▲ INFLOW
            </span>
          </div>

          {/* Company Identifier */}
          <div style={{ marginTop: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Img src={staticFile("logos/claude.svg")} style={{ width: 34, height: 34 }} />
              <div style={{ font: `800 32px ${T.font}`, color: T.text, letterSpacing: -0.5 }}>
                Anthropic
              </div>
            </div>
            <div style={{ font: `600 22px ${T.mono}`, color: "#94A3B8", marginTop: 4 }}>
              US SEC S-1 Filing
            </div>
          </div>

          {/* Monumental Stat */}
          <div style={{ margin: "12px 0", opacity: revealUS }}>
            <div
              style={{
                font: `900 70px ${T.font}`,
                color: "#10B981",
                letterSpacing: -2,
                lineHeight: 1,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              +$64.4B
            </div>
            <div style={{ font: `700 24px ${T.mono}`, color: "#E2E8F0", marginTop: 8 }}>
              Target Capital Raise
            </div>
          </div>

          {/* Institutional Context */}
          <div
            style={{
              borderRadius: 12,
              background: "rgba(255, 255, 255, 0.03)",
              border: "1px solid rgba(255, 255, 255, 0.06)",
              padding: "12px 14px",
            }}
          >
            <div style={{ font: `700 22px ${T.mono}`, color: "#94A3B8" }}>
              Driver: <span style={{ color: "#F8FAFC" }}>Compute Expansion</span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: CHINA (TECH REVALUATION) */}
        <div
          style={{
            flex: 1,
            borderRadius: 18,
            background: "rgba(239, 68, 68, 0.04)",
            border: "1.5px solid rgba(239, 68, 68, 0.25)",
            padding: "24px 20px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          {/* Market / Country Tag */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span
              style={{
                font: `700 22px ${T.label}`,
                color: "#EF4444",
                background: "rgba(239, 68, 68, 0.12)",
                padding: "4px 12px",
                borderRadius: 8,
                letterSpacing: 1.5,
              }}
            >
              CHINA · SSE
            </span>

            <span style={{ font: `700 22px ${T.mono}`, color: "#EF4444" }}>
              ▼ OUTFLOW
            </span>
          </div>

          {/* Index Identifier */}
          <div style={{ marginTop: 8 }}>
            <div style={{ font: `800 32px ${T.font}`, color: T.text, letterSpacing: -0.5 }}>
              STAR50 Index
            </div>
            <div style={{ font: `600 22px ${T.mono}`, color: "#94A3B8", marginTop: 4 }}>
              Shanghai Tech Basket
            </div>
          </div>

          {/* Monumental Stat */}
          <div style={{ margin: "12px 0", opacity: revealChina }}>
            <div
              style={{
                font: `900 70px ${T.font}`,
                color: "#EF4444",
                letterSpacing: -2,
                lineHeight: 1,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              −40.0%
            </div>
            <div style={{ font: `700 24px ${T.mono}`, color: "#E2E8F0", marginTop: 8 }}>
              4-Month Drawdown
            </div>
          </div>

          {/* Institutional Context */}
          <div
            style={{
              borderRadius: 12,
              background: "rgba(255, 255, 255, 0.03)",
              border: "1px solid rgba(255, 255, 255, 0.06)",
              padding: "12px 14px",
            }}
          >
            <div style={{ font: `700 22px ${T.mono}`, color: "#94A3B8" }}>
              Loss: <span style={{ color: "#EF4444" }}>$480B Wiped Out</span>
            </div>
          </div>
        </div>
      </div>

      {/* Editorial Bottom Takeaway Bar */}
      <div
        style={{
          borderRadius: 12,
          background: "rgba(255, 255, 255, 0.03)",
          border: "1px solid rgba(255, 255, 255, 0.07)",
          padding: "14px 20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span style={{ font: `700 24px ${T.font}`, color: "#E2E8F0" }}>
          THE DIVERGENCE: <span style={{ color: "#10B981" }}>Record US Capital</span> vs{" "}
          <span style={{ color: "#EF4444" }}>China Contraction</span>
        </span>
      </div>
    </div>
  );
};
