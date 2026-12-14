import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type ValuationTwistEl = Extract<El, { kind: "valuationTwist" }>;

/**
 * Scene 3: Capital Raised vs Company Valuation Twist
 * Elite financial data journalism.
 * Visualizing the structural paradox: Anthropic raises record cash ($64.4B),
 * but Saudi Aramco listing valuation was higher ($1.7T vs ~$1.0T) due to equity float difference.
 */
export const ValuationTwist: React.FC<{
  el: ValuationTwistEl;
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

  const h = el.height ?? 620;

  // Speech triggers
  const tMetric1 = starts[0] ?? at;
  const tMetric2 = starts[1] ?? at + 1.4;
  const tInsight = starts[2] ?? at + 2.8;

  const revealM2 = interpolate(t, [tMetric2, tMetric2 + 0.4], [0, 1], clamp);
  const revealInsight = interpolate(t, [tInsight, tInsight + 0.4], [0, 1], clamp);
  const cashBarProgress = interpolate(t, [tMetric1, tMetric1 + 0.65], [0, 1], clamp);
  const valuationBarProgress = interpolate(t, [tMetric2, tMetric2 + 0.65], [0, 1], clamp);

  return (
    <div
      style={{
        width: 800,
        height: h,
        margin: "0 auto",
        position: "relative",
        borderRadius: 24,
        background: "linear-gradient(180deg, #0A0F1D 0%, #060913 100%)",
        border: "1px solid rgba(255, 255, 255, 0.1)",
        boxShadow: "0 20px 50px rgba(0, 0, 0, 0.6)",
        padding: "26px 24px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
        boxSizing: "border-box",
        opacity: entrance,
        transform: `translateY(${(1 - entrance) * 20}px)`,
      }}
    >
      {/* Editorial Meta Subheader */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
          paddingBottom: 14,
        }}
      >
        <span
          style={{
            font: `700 24px ${T.label}`,
            color: "#CBD5E1",
            letterSpacing: 2,
          }}
        >
          THE STRUCTURAL PARADOX
        </span>

        <span
          style={{
            font: `700 22px ${T.mono}`,
            color: "#64748B",
            letterSpacing: 1,
          }}
        >
          VALUES AT DIFFERENT STAGES
        </span>
      </div>

      {/* METRIC 1: Cash Raised at IPO */}
      <div
        style={{
          borderRadius: 16,
          background: "rgba(255, 255, 255, 0.03)",
          border: "1px solid rgba(255, 255, 255, 0.08)",
          padding: "18px 20px",
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ font: `700 22px ${T.mono}`, color: "#94A3B8" }}>
            IPO CASH · TARGET vs RECORD
          </span>
          <span
            style={{
              font: `700 20px ${T.mono}`,
              color: "#10B981",
              background: "rgba(16, 185, 129, 0.14)",
              padding: "2px 10px",
              borderRadius: 6,
            }}
          >
            ANTHROPIC WINS (+119%)
          </span>
        </div>

        {/* Anthropic Bar */}
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ font: `800 22px ${T.font}`, color: "#10B981", width: 180, whiteSpace: "nowrap" }}>
            Anthropic
          </span>
          <div style={{ flex: 1, height: 26, background: "rgba(255, 255, 255, 0.04)", borderRadius: 6, overflow: "hidden" }}>
            <div style={{ width: `${cashBarProgress * 100}%`, height: "100%", background: "#10B981", borderRadius: 6 }} />
          </div>
          <span style={{ font: `900 22px ${T.mono}`, color: "#10B981", width: 170, textAlign: "right", whiteSpace: "nowrap" }}>
            $64.4B TARGET
          </span>
        </div>

        {/* Aramco Bar */}
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ font: `700 22px ${T.font}`, color: "#94A3B8", width: 180, whiteSpace: "nowrap" }}>
            Saudi Aramco
          </span>
          <div style={{ flex: 1, height: 26, background: "rgba(255, 255, 255, 0.04)", borderRadius: 6, overflow: "hidden" }}>
            <div style={{ width: `${(29.4 / 64.4) * cashBarProgress * 100}%`, height: "100%", background: "#475569", borderRadius: 6 }} />
          </div>
          <span style={{ font: `700 22px ${T.mono}`, color: "#94A3B8", width: 170, textAlign: "right", whiteSpace: "nowrap" }}>
            $29.4B
          </span>
        </div>
      </div>

      {/* METRIC 2: Listing Company Valuation */}
      <div
        style={{
          borderRadius: 16,
          background: "rgba(255, 255, 255, 0.03)",
          border: "1px solid rgba(255, 255, 255, 0.08)",
          padding: "18px 20px",
          display: "flex",
          flexDirection: "column",
          gap: 12,
          opacity: revealM2,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ font: `700 22px ${T.mono}`, color: "#94A3B8", whiteSpace: "nowrap" }}>
            COMPANY VALUE · DIFFERENT DATES
          </span>
          <span
            style={{
              font: `700 20px ${T.mono}`,
              color: "#FBBF24",
              background: "rgba(251, 191, 36, 0.14)",
              padding: "2px 10px",
              borderRadius: 6,
              whiteSpace: "nowrap",
            }}
          >
            ARAMCO WINS (+67%)
          </span>
        </div>

        {/* Aramco Valuation Bar */}
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ font: `800 22px ${T.font}`, color: "#FBBF24", width: 180, whiteSpace: "nowrap" }}>
            Saudi Aramco
          </span>
          <div style={{ flex: 1, height: 26, background: "rgba(255, 255, 255, 0.04)", borderRadius: 6, overflow: "hidden" }}>
            <div style={{ width: `${valuationBarProgress * 100}%`, height: "100%", background: "#F59E0B", borderRadius: 6 }} />
          </div>
          <span style={{ font: `900 22px ${T.mono}`, color: "#FBBF24", width: 170, textAlign: "right", whiteSpace: "nowrap" }}>
            $1.70T
          </span>
        </div>

        {/* Anthropic Valuation Bar */}
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ font: `700 22px ${T.font}`, color: "#94A3B8", width: 180, whiteSpace: "nowrap" }}>
            Anthropic
          </span>
          <div style={{ flex: 1, height: 26, background: "rgba(255, 255, 255, 0.04)", borderRadius: 6, overflow: "hidden" }}>
            <div style={{ width: `${(1.02 / 1.7) * valuationBarProgress * 100}%`, height: "100%", background: "#475569", borderRadius: 6 }} />
          </div>
          <span style={{ font: `700 22px ${T.mono}`, color: "#94A3B8", width: 170, textAlign: "right", whiteSpace: "nowrap" }}>
            ~ $1.02T
          </span>
        </div>
      </div>

      {/* Structural Reason Chips (The Float Discrepancy) */}
      <div
        style={{
          display: "flex",
          gap: 14,
          opacity: revealInsight,
        }}
      >
        <div
          style={{
            flex: 1,
            borderRadius: 12,
            background: "rgba(251, 191, 36, 0.08)",
            border: "1px solid rgba(251, 191, 36, 0.25)",
            padding: "12px 16px",
          }}
        >
          <div style={{ font: `800 22px ${T.mono}`, color: "#FBBF24" }}>
            ARAMCO FLOAT: ONLY 1.5%
          </div>
          <div style={{ font: `600 20px ${T.font}`, color: "#CBD5E1", marginTop: 4 }}>
            Sold tiny equity slice; profitable oil giant.
          </div>
        </div>

        <div
          style={{
            flex: 1,
            borderRadius: 12,
            background: "rgba(16, 185, 129, 0.08)",
            border: "1px solid rgba(16, 185, 129, 0.25)",
            padding: "12px 16px",
          }}
        >
          <div style={{ font: `800 22px ${T.mono}`, color: "#10B981" }}>
            ANTHROPIC FLOAT: ~6.5%
          </div>
          <div style={{ font: `600 20px ${T.font}`, color: "#CBD5E1", marginTop: 4 }}>
            Selling larger equity to fund AI datacenter capex.
          </div>
        </div>
      </div>
    </div>
  );
};
