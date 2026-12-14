import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type IpoRaceEl = Extract<El, { kind: "ipoRace" }>;

/**
 * Scene 2: Biggest IPOs in History (The Monumental Scale)
 * Elite financial data journalism.
 * Animated horizontal comparison that distinguishes Anthropic's proposed target from completed IPO records.
 */
export const IpoRace: React.FC<{
  el: IpoRaceEl;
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

  const scaleMax = 72;
  const h = el.height ?? 620;

  // Speech timing triggers
  const tAramco = starts[0] ?? at;
  const tAnthropic = starts[1] ?? at + 1.6;
  const tBreakout = starts[2] ?? at + 3.2;

  const showBreakout = t >= tBreakout;
  const breakoutSpring = spring({
    frame: Math.max(0, frame - Math.round(tBreakout * fps)),
    fps,
    config: { damping: 12, stiffness: 160 },
  });

  const anthropicProgress = interpolate(
    t,
    [tAnthropic, tAnthropic + 1.2],
    [0, 64.4 / scaleMax],
    clamp
  );
  const alibabaProgress = interpolate(t, [tAramco, tAramco + 0.75], [0, 25 / scaleMax], clamp);
  const aramcoProgress = interpolate(t, [tAramco, tAramco + 0.85], [0, 29.4 / scaleMax], clamp);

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
          IPO FUNDRAISING · TARGET SCENARIO
        </span>

        <span
          style={{
            font: `700 22px ${T.mono}`,
            color: "#64748B",
            letterSpacing: 1,
          }}
        >
          ANTHROPIC TARGET · NOT FINAL
        </span>
      </div>

      {/* Main Chart Scale & Bars Area */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          position: "relative",
          margin: "8px 0",
        }}
      >
        {/* Dashed Gridlines & Ticks */}
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          {[0, 20, 40, 60].map((tick) => {
            const leftPct = (tick / scaleMax) * 100;
            return (
              <div
                key={tick}
                style={{
                  position: "absolute",
                  left: `${leftPct}%`,
                  top: 0,
                  bottom: 24,
                  borderLeft: "1px dashed rgba(255, 255, 255, 0.07)",
                }}
              >
                <span
                  style={{
                    position: "absolute",
                    bottom: -24,
                    left: -14,
                    font: `700 18px ${T.mono}`,
                    color: "#64748B",
                  }}
                >
                  ${tick}B
                </span>
              </div>
            );
          })}

          {/* Aramco Former Record Milestone Line ($29.4B) */}
          <div
            style={{
              position: "absolute",
              left: `${(29.4 / scaleMax) * 100}%`,
              top: 0,
              bottom: 24,
              borderLeft: "2px dashed #F59E0B",
              zIndex: 1,
            }}
          />
        </div>

        {/* The 3 Monumental Bars */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20, zIndex: 2, paddingBottom: 12 }}>
          {/* Row 1: Alibaba (2014) */}
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ font: `800 26px ${T.font}`, color: "#94A3B8", whiteSpace: "nowrap" }}>
                  Alibaba (2014)
                </span>
                <span style={{ font: `600 20px ${T.mono}`, color: "#64748B", whiteSpace: "nowrap" }}>
                  NYSE
                </span>
              </div>
              <span style={{ font: `800 30px ${T.mono}`, color: "#94A3B8", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
                $25.0B
              </span>
            </div>

            <div style={{ height: 26, background: "rgba(255, 255, 255, 0.04)", borderRadius: 8, overflow: "hidden" }}>
              <div
                style={{
                  height: "100%",
                  width: `${alibabaProgress * 100}%`,
                  background: "#64748B",
                  borderRadius: 8,
                }}
              />
            </div>
          </div>

          {/* Row 2: Saudi Aramco (2019) */}
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ font: `800 26px ${T.font}`, color: "#FBBF24", whiteSpace: "nowrap" }}>
                  Saudi Aramco (2019)
                </span>
                <span
                  style={{
                    font: `700 18px ${T.mono}`,
                    color: "#F59E0B",
                    background: "rgba(245, 158, 11, 0.14)",
                    padding: "2px 8px",
                    borderRadius: 6,
                    whiteSpace: "nowrap",
                  }}
                >
                  PREVIOUS RECORD
                </span>
              </div>
              <span style={{ font: `900 32px ${T.mono}`, color: "#FBBF24", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
                $29.4B
              </span>
            </div>

            <div style={{ height: 30, background: "rgba(255, 255, 255, 0.04)", borderRadius: 8, overflow: "hidden" }}>
              <div
                style={{
                  height: "100%",
                  width: `${aramcoProgress * 100}%`,
                  background: "linear-gradient(90deg, #D97706 0%, #FBBF24 100%)",
                  borderRadius: 8,
                }}
              />
            </div>
          </div>

          {/* Row 3: Anthropic (2026 - Record Breaker) */}
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Img src={staticFile("logos/claude.svg")} style={{ width: 30, height: 30 }} />
                <span style={{ font: `900 28px ${T.font}`, color: "#10B981", whiteSpace: "nowrap" }}>
                  Anthropic (2026)
                </span>
                <span style={{ font: `600 20px ${T.mono}`, color: "#34D399", whiteSpace: "nowrap" }}>
                  PROPOSED
                </span>
              </div>
              <span style={{ font: `900 36px ${T.mono}`, color: "#10B981", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
                $64.4B TARGET
              </span>
            </div>

            <div
              style={{
                height: 38,
                background: "rgba(255, 255, 255, 0.05)",
                borderRadius: 10,
                overflow: "hidden",
                border: "1.5px solid rgba(16, 185, 129, 0.4)",
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${anthropicProgress * 100}%`,
                  background: "linear-gradient(90deg, #059669 0%, #10B981 60%, #34D399 100%)",
                  borderRadius: 8,
                  position: "relative",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    right: -9,
                    top: "50%",
                    width: 18,
                    height: 18,
                    borderRadius: "50%",
                    background: "#ECFDF5",
                    boxShadow: "0 0 18px #34D399",
                    transform: "translateY(-50%)",
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Breakout Record Callout Banner */}
      <div
        style={{
          borderRadius: 14,
          background: showBreakout
            ? "linear-gradient(135deg, rgba(16, 185, 129, 0.12) 0%, rgba(10, 15, 29, 0.8) 100%)"
            : "rgba(255, 255, 255, 0.03)",
          border: `1.5px solid ${showBreakout ? "#10B981" : "rgba(255, 255, 255, 0.08)"}`,
          padding: "14px 20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          opacity: showBreakout ? Math.min(1, breakoutSpring * 1.5) : 0.4,
          transform: showBreakout ? `translateY(${(1 - breakoutSpring) * 10}px)` : "none",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              font: `800 17px ${T.mono}`,
              color: "#060913",
              background: "#10B981",
              padding: "6px 10px",
              borderRadius: 6,
              whiteSpace: "nowrap",
            }}
          >
            IF ACHIEVED
          </div>
          <span style={{ font: `700 20px ${T.font}`, color: T.text, whiteSpace: "nowrap" }}>
            <span style={{ color: "#10B981" }}>2.2×</span> Aramco&apos;s $29.4B record
          </span>
        </div>
      </div>
    </div>
  );
};
