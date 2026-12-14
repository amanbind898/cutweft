import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type FundamentalRuleEl = Extract<El, { kind: "fundamentalRule" }>;

/**
 * Scene 6: The Fundamental Rule (Price vs Value)
 * Elite investment philosophy layout inspired by Benjamin Graham.
 * Two monumental typographic pedestals: PRICE (What you pay) vs VALUE (What you get),
 * with Graham's timeless voting/weighing machine wisdom.
 */
export const FundamentalRule: React.FC<{
  el: FundamentalRuleEl;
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

  const tPrice = starts[0] ?? at;
  const tValue = starts[1] ?? at + 1.4;
  const tShare = starts[2] ?? at + 2.8;

  const revealPrice = interpolate(t, [tPrice, tPrice + 0.4], [0, 1], clamp);
  const revealValue = interpolate(t, [tValue, tValue + 0.4], [0, 1], clamp);
  const revealShare = interpolate(t, [tShare, tShare + 0.4], [0, 1], clamp);

  const h = el.height ?? 620;

  return (
    <div
      style={{
        width: 800,
        height: h,
        margin: "0 auto",
        borderRadius: 24,
        background: "linear-gradient(180deg, #0A0F1D 0%, #060913 100%)",
        border: "1px solid rgba(255, 255, 255, 0.1)",
        boxShadow: "0 20px 50px rgba(0, 0, 0, 0.6)",
        padding: "26px 24px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        position: "relative",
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
          THE CORE DISCIPLINE
        </span>

        <span
          style={{
            font: `700 22px ${T.mono}`,
            color: "#FBBF24",
            background: "rgba(251, 191, 36, 0.12)",
            border: "1px solid rgba(251, 191, 36, 0.3)",
            padding: "3px 12px",
            borderRadius: 8,
          }}
        >
          BENJAMIN GRAHAM LAW
        </span>
      </div>

      {/* Dual Architectural Pillars (Price vs Value) */}
      <div style={{ display: "flex", gap: 16, margin: "10px 0", flex: 1 }}>
        {/* Left Pillar: PRICE */}
        <div
          style={{
            flex: 1,
            borderRadius: 18,
            background: "rgba(239, 68, 68, 0.04)",
            border: "1.5px solid rgba(239, 68, 68, 0.25)",
            padding: "22px 18px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            opacity: revealPrice,
          }}
        >
          <div>
            <span
              style={{
                font: `700 20px ${T.label}`,
                color: "#EF4444",
                background: "rgba(239, 68, 68, 0.12)",
                padding: "3px 10px",
                borderRadius: 6,
                letterSpacing: 1.5,
              }}
            >
              SHORT-TERM FOCUS
            </span>

            <div style={{ font: `900 48px ${T.font}`, color: "#EF4444", marginTop: 10, lineHeight: 1 }}>
              PRICE
            </div>
            <div style={{ font: `700 22px ${T.mono}`, color: "#FDA4AF", marginTop: 4 }}>
              What you pay
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8, margin: "12px 0" }}>
            <div style={{ font: `700 22px ${T.font}`, color: "#F8FAFC" }}>
              • Media hype & euphoria
            </div>
            <div style={{ font: `700 22px ${T.font}`, color: "#CBD5E1" }}>
              • Speculative multiples
            </div>
          </div>

          <div
            style={{
              borderRadius: 10,
              background: "rgba(239, 68, 68, 0.1)",
              border: "1px solid rgba(239, 68, 68, 0.25)",
              padding: "10px 12px",
              textAlign: "center",
              font: `800 20px ${T.mono}`,
              color: "#EF4444",
            }}
          >
            THE VOTING MACHINE
          </div>
        </div>

        {/* Right Pillar: VALUE */}
        <div
          style={{
            flex: 1,
            borderRadius: 18,
            background: "rgba(16, 185, 129, 0.04)",
            border: "1.5px solid rgba(16, 185, 129, 0.25)",
            padding: "22px 18px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            opacity: revealValue,
          }}
        >
          <div>
            <span
              style={{
                font: `700 20px ${T.label}`,
                color: "#10B981",
                background: "rgba(16, 185, 129, 0.12)",
                padding: "3px 10px",
                borderRadius: 6,
                letterSpacing: 1.5,
              }}
            >
              LONG-TERM REALITY
            </span>

            <div style={{ font: `900 48px ${T.font}`, color: "#10B981", marginTop: 10, lineHeight: 1 }}>
              VALUE
            </div>
            <div style={{ font: `700 22px ${T.mono}`, color: "#A7F3D0", marginTop: 4 }}>
              What you get
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8, margin: "12px 0" }}>
            <div style={{ font: `700 22px ${T.font}`, color: "#F8FAFC" }}>
              • Real earnings & revenue
            </div>
            <div style={{ font: `700 22px ${T.font}`, color: "#CBD5E1" }}>
              • Free cash flow durable
            </div>
          </div>

          <div
            style={{
              borderRadius: 10,
              background: "rgba(16, 185, 129, 0.1)",
              border: "1px solid rgba(16, 185, 129, 0.25)",
              padding: "10px 12px",
              textAlign: "center",
              font: `800 20px ${T.mono}`,
              color: "#10B981",
            }}
          >
            THE WEIGHING MACHINE
          </div>
        </div>
      </div>

      {/* Benjamin Graham Wisdom Banner */}
      <div
        style={{
          borderRadius: 12,
          background: "rgba(255, 255, 255, 0.03)",
          border: "1px solid rgba(255, 255, 255, 0.07)",
          padding: "12px 18px",
          textAlign: "center",
        }}
      >
        <div style={{ font: `600 22px ${T.font}`, color: "#CBD5E1", fontStyle: "italic" }}>
          &ldquo;In the short run, a voting machine; in the long run, a weighing machine.&rdquo;
        </div>
      </div>

      {/* Footer Share & Disclaimer */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderTop: "1px solid rgba(255, 255, 255, 0.08)",
          paddingTop: 12,
          opacity: revealShare,
        }}
      >
        <span style={{ font: `700 20px ${T.font}`, color: "#22D3EE", whiteSpace: "nowrap" }}>
          {el.sharePrompt ?? "Share with an investor friend ↗"}
        </span>

        <span
          style={{
            font: `600 18px ${T.mono}`,
            color: "#64748B",
            letterSpacing: 0.5,
            whiteSpace: "nowrap",
          }}
        >
          {el.disclaimer ?? "EDUCATIONAL ONLY · NOT FINANCIAL ADVICE"}
        </span>
      </div>
    </div>
  );
};
