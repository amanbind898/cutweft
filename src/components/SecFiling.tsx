import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ArchTime, El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type SecFilingEl = Extract<El, { kind: "secFiling" }>;

export const SecFiling: React.FC<{
  el: SecFilingEl;
  at: number;
  starts: number[];
}> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const abs = (x?: ArchTime) => (x ? (x.s !== undefined ? starts[x.s] ?? at : at) + x.at : at);
  const stampT = el.stampAt ? abs(el.stampAt) : starts[2] ?? at + 3.0;

  // Stamp spring
  const stampSpring = spring({
    frame: Math.max(0, frame - Math.round(stampT * fps)),
    fps,
    config: { damping: 10, stiffness: 220, mass: 0.8 },
  });

  // Highlight step based on active sentence
  const s1 = starts[1] ?? at + 2;
  const s2 = starts[2] ?? at + 4;
  const highlightProceeds = t >= s1;
  const highlightValuation = t >= s2;

  // Live counter for proceeds ($64.4B)
  const proceedsCount = interpolate(t, [s1, s1 + 1.2], [0, 64.4], {
    ...clamp,
  });

  const h = el.height ?? 540;

  return (
    <div
      style={{
        width: 840,
        height: h,
        position: "relative",
        borderRadius: 28,
        background: "linear-gradient(180deg, #0F172A 0%, #090E1A 100%)",
        border: `3px solid ${T.accent}`,
        boxShadow: `0 25px 70px rgba(0,0,0,0.7), 0 0 40px rgba(${T.accentRgb},0.15)`,
        padding: "24px 28px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
      }}
    >
      {/* Official SEC Document Header */}
      <div
        style={{
          borderBottom: "2px solid rgba(255,255,255,0.12)",
          paddingBottom: 14,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          {/* US SEC Emblem Badge */}
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #1E3A8A, #0F172A)",
              border: "2px solid #60A5FA",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              font: `900 20px ${T.mono}`,
              color: "#93C5FD",
            }}
          >
            SEC
          </div>
          <div>
            <div style={{ font: `700 18px ${T.mono}`, color: "#94A3B8", letterSpacing: 1.5 }}>
              SECURITIES AND EXCHANGE COMMISSION · WASHINGTON, D.C.
            </div>
            <div style={{ font: `800 28px ${T.font}`, color: T.text, letterSpacing: -0.5 }}>
              FORM S-1 REGISTRATION STATEMENT
            </div>
          </div>
        </div>

        {/* Ticker Badge */}
        <div
          style={{
            font: `800 24px ${T.mono}`,
            color: T.accent,
            background: `rgba(${T.accentRgb},0.12)`,
            border: `1.5px solid ${T.accent}`,
            padding: "4px 16px",
            borderRadius: 8,
          }}
        >
          TICKER: {el.ticker ?? "ANTH"}
        </div>
      </div>

      {/* Registrant / Issuer Block */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          background: "rgba(255,255,255,0.03)",
          borderRadius: 16,
          padding: "12px 20px",
          border: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <Img src={staticFile("logos/claude.svg")} style={{ width: 42, height: 42 }} />
        <div>
          <div style={{ font: `800 30px ${T.font}`, color: "#FFFFFF", letterSpacing: -0.5 }}>
            ANTHROPIC, PBC
          </div>
          <div style={{ font: `600 18px ${T.mono}`, color: "#94A3B8" }}>
            Public Benefit Corporation · Creator of Claude AI
          </div>
        </div>
      </div>

      {/* Core Offering Terms Grid */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {/* Row 1: Price Band */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "8px 16px",
            borderRadius: 12,
            background: "rgba(255,255,255,0.02)",
            border: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <span style={{ font: `700 20px ${T.mono}`, color: "#94A3B8" }}>
            Proposed Price Band (Per Share)
          </span>
          <span style={{ font: `800 28px ${T.mono}`, color: T.text, whiteSpace: "nowrap" }}>
            {el.priceBand}
          </span>
        </div>

        {/* Row 2: Shares Offered */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "8px 16px",
            borderRadius: 12,
            background: "rgba(255,255,255,0.02)",
            border: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <span style={{ font: `700 20px ${T.mono}`, color: "#94A3B8" }}>
            Class A Shares Offered
          </span>
          <span style={{ font: `800 26px ${T.mono}`, color: "#CBD5E1", whiteSpace: "nowrap" }}>
            {el.shares}
          </span>
        </div>

        {/* Row 3: Max Capital Raised (Hero Highlight) */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "10px 16px",
            borderRadius: 14,
            background: highlightProceeds ? "rgba(74, 222, 128, 0.12)" : "rgba(255,255,255,0.02)",
            border: `2px solid ${highlightProceeds ? "#4ADE80" : "rgba(255,255,255,0.08)"}`,
            boxShadow: highlightProceeds ? "0 0 30px rgba(74, 222, 128, 0.25)" : "none",
            transition: "all 0.4s ease",
          }}
        >
          <span style={{ font: `800 22px ${T.font}`, color: highlightProceeds ? "#4ADE80" : "#CBD5E1" }}>
            Target Capital to Raise
          </span>
          <span
            style={{
              font: `900 40px ${T.font}`,
              color: highlightProceeds ? "#4ADE80" : T.text,
              fontVariantNumeric: "tabular-nums",
              whiteSpace: "nowrap",
            }}
          >
            {highlightProceeds ? `$${proceedsCount.toFixed(1)} BILLION` : el.proceeds}
          </span>
        </div>

        {/* Row 4: Valuation */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "10px 16px",
            borderRadius: 14,
            background: highlightValuation ? "rgba(251, 191, 36, 0.14)" : "rgba(255,255,255,0.02)",
            border: `2px solid ${highlightValuation ? "#FBBF24" : "rgba(255,255,255,0.08)"}`,
            boxShadow: highlightValuation ? "0 0 30px rgba(251, 191, 36, 0.3)" : "none",
            transition: "all 0.4s ease",
          }}
        >
          <span style={{ font: `800 22px ${T.font}`, color: highlightValuation ? "#FBBF24" : "#CBD5E1" }}>
            Estimated Valuation
          </span>
          <span
            style={{
              font: `900 40px ${T.font}`,
              color: highlightValuation ? "#FBBF24" : T.text,
              letterSpacing: -1,
              whiteSpace: "nowrap",
            }}
          >
            {el.valuation}
          </span>
        </div>
      </div>

      {/* Official Angled "SEC FILED" Stamp */}
      {t >= stampT && (
        <div
          style={{
            position: "absolute",
            right: 36,
            top: 88,
            transform: `rotate(-10deg) scale(${0.7 + stampSpring * 0.3})`,
            opacity: Math.min(1, stampSpring * 2),
            border: "4px solid #F43F5E",
            borderRadius: 12,
            padding: "6px 20px",
            font: `900 28px ${T.font}`,
            color: "#F43F5E",
            letterSpacing: 3,
            background: "rgba(244, 63, 94, 0.16)",
            boxShadow: "0 0 25px rgba(244, 63, 94, 0.4)",
            pointerEvents: "none",
            zIndex: 10,
          }}
        >
          OFFICIALLY FILED
        </div>
      )}
    </div>
  );
};
