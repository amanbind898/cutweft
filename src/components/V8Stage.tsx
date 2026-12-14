import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme as T } from "../theme";
import type { V8StageEl } from "../types";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Engineering Digest–inspired minimal matte palette:
// Quiet dark obsidian cards, 1px hairline borders, zero neon glow, single crisp cobalt blue accent
const CARD_BG = "#121216";
const ROW_BG = "#19191F";
const HAIRLINE = "rgba(255, 255, 255, 0.09)";
const TEXT_WHITE = "#F4F4F5";
const TEXT_MUTED = "#71717A";
const TEXT_MID = "#A1A1AA";
const BLUE = "#3B82F6";
const RED = "#EF4444";

export const V8Stage: React.FC<{ el: V8StageEl; at: number; starts: number[] }> = ({
  el,
  at,
  starts,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const lt = Math.max(0, t - at);

  const sp = (t0: number, damping = 14) =>
    spring({ frame: Math.max(0, Math.round((t - t0) * fps)), fps, config: { damping, stiffness: 165 } });

  switch (el.stage) {
    // =========================================================================
    // 1. HOOK — Minimal Interview Question Card (Engineering Digest signature)
    // =========================================================================
    case "hook": {
      const s1 = starts[1] ?? at + 2.8;
      const enter = sp(at);
      const jitOn = t >= s1;

      return (
        <div
          style={{
            width: 840,
            height: 460,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: enter,
          }}
        >
          <div
            style={{
              width: 720,
              padding: "32px 34px",
              borderRadius: 24,
              background: CARD_BG,
              border: `1px solid ${HAIRLINE}`,
              boxShadow: "0 24px 60px rgba(0,0,0,0.55)",
              display: "flex",
              flexDirection: "column",
              gap: 26,
              boxSizing: "border-box",
            }}
          >
            {/* Top row */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ font: `600 20px ${T.mono}`, color: TEXT_MUTED }}>
                interview · v8 engine
              </span>
              <span
                style={{
                  padding: "6px 14px",
                  borderRadius: 999,
                  background: ROW_BG,
                  border: `1px solid ${HAIRLINE}`,
                  font: `600 18px ${T.mono}`,
                  color: TEXT_MID,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: BLUE }} />
                live
              </span>
            </div>

            {/* Statement + Big Underlined Question */}
            <div>
              <div style={{ font: `600 26px ${T.font}`, color: TEXT_MID }}>
                JavaScript runs <span style={{ color: BLUE }}>fast.</span>
              </div>
              <div
                style={{
                  font: `800 44px/1.15 ${T.font}`,
                  color: TEXT_WHITE,
                  marginTop: 8,
                  textDecoration: "underline",
                  textUnderlineOffset: "10px",
                  textDecorationThickness: "3px",
                }}
              >
                Interpreted or compiled?
              </div>
            </div>

            {/* Interviewer ........ Candidate */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 6 }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                <div
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: "50%",
                    background: ROW_BG,
                    border: `1px solid ${HAIRLINE}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    font: `700 22px ${T.mono}`,
                    color: TEXT_MID,
                  }}
                >
                  Q
                </div>
                <span style={{ font: `500 16px ${T.mono}`, color: TEXT_MUTED }}>interviewer</span>
              </div>

              <div
                style={{
                  flex: 1,
                  margin: "0 18px 22px",
                  borderBottom: `2px dotted rgba(255,255,255,0.22)`,
                  textAlign: "center",
                  paddingBottom: 10,
                }}
              >
                {jitOn && (
                  <span
                    style={{
                      padding: "6px 18px",
                      borderRadius: 999,
                      background: BLUE,
                      font: `700 20px ${T.mono}`,
                      color: "#FFFFFF",
                    }}
                  >
                    JIT = both
                  </span>
                )}
              </div>

              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                <div
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: "50%",
                    background: ROW_BG,
                    border: `1px solid ${HAIRLINE}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    font: `700 22px ${T.mono}`,
                    color: TEXT_MID,
                  }}
                >
                  A
                </div>
                <span style={{ font: `500 16px ${T.mono}`, color: TEXT_MUTED }}>candidate</span>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // =========================================================================
    // 2. BYTES -> TOKENS — Minimal Book-Index Card with Left Blue Bar & Dotted Leaders
    // =========================================================================
    case "tokens": {
      const s1 = starts[1] ?? at + 2.8;
      const showTokens = t >= s1;

      const rows = [
        ["function", "keyword"],
        ["sum", "identifier"],
        ["(a, b)", "params"],
        ["return", "keyword"],
        ["a + b", "binary expr"],
      ];

      return (
        <div
          style={{
            width: 840,
            height: 750,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 24,
          }}
        >
          {/* Minimal Source Header Strip */}
          <div
            style={{
              width: 720,
              padding: "18px 26px",
              borderRadius: 18,
              background: CARD_BG,
              border: `1px solid ${HAIRLINE}`,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              boxSizing: "border-box",
            }}
          >
            <span style={{ font: `600 24px ${T.mono}`, color: TEXT_WHITE }}>
              function sum(a, b)
            </span>
            <span style={{ font: `500 20px ${T.mono}`, color: BLUE }}>66 75 6E …</span>
          </div>

          {/* Minimal Index-Style Token Card (Left 3px Blue Accent Bar) */}
          <div
            style={{
              width: 720,
              padding: "28px 32px",
              borderRadius: 24,
              background: CARD_BG,
              border: `1px solid ${HAIRLINE}`,
              boxShadow: "0 24px 60px rgba(0,0,0,0.5)",
              display: "flex",
              flexDirection: "column",
              gap: 20,
              boxSizing: "border-box",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ font: `500 18px ${T.mono}`, color: TEXT_MUTED }}>scanner stream</div>
                <div style={{ font: `800 34px ${T.font}`, color: TEXT_WHITE, marginTop: 2 }}>
                  Tokens
                </div>
              </div>
              <span
                style={{
                  padding: "8px 16px",
                  borderRadius: 999,
                  background: ROW_BG,
                  border: `1px solid ${HAIRLINE}`,
                  font: `600 18px ${T.mono}`,
                  color: TEXT_MID,
                }}
              >
                bytes → tokens
              </span>
            </div>

            <div
              style={{
                borderLeft: `3px solid ${BLUE}`,
                paddingLeft: 22,
                display: "flex",
                flexDirection: "column",
                gap: 16,
              }}
            >
              {rows.map(([tok, type], i) => {
                const pop = showTokens ? sp(s1 + i * 0.14) : 0.35;
                return (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 14,
                      opacity: showTokens ? Math.min(1, pop * 1.3) : 0.4,
                    }}
                  >
                    <span style={{ font: `700 26px ${T.mono}`, color: TEXT_WHITE }}>{tok}</span>
                    <div style={{ flex: 1, borderBottom: "2px dotted rgba(255,255,255,0.16)" }} />
                    <span style={{ font: `600 22px ${T.mono}`, color: TEXT_MUTED }}>{type}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    // =========================================================================
    // 3. PARSER -> AST — Minimal Dotted Node Tree + Clean Lazy Toggle
    // =========================================================================
    case "ast": {
      const s1 = starts[1] ?? at + 3.0;
      const lazyOn = t >= s1;

      return (
        <div
          style={{
            width: 840,
            height: 750,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 24,
          }}
        >
          {/* Minimal Frameless Dotted AST Topology */}
          <div style={{ position: "relative", width: 720, height: 390 }}>
            <svg width="720" height="390" viewBox="0 0 720 390" style={{ position: "absolute", inset: 0 }}>
              <path d="M 360 76 L 175 182" stroke="rgba(255,255,255,0.28)" strokeWidth="2.5" strokeDasharray="4 8" fill="none" />
              <path d="M 360 76 L 545 182" stroke="rgba(255,255,255,0.28)" strokeWidth="2.5" strokeDasharray="4 8" fill="none" />
              <path d="M 545 248 L 545 312" stroke={BLUE} strokeWidth="2.5" strokeDasharray="4 8" fill="none" />
            </svg>

            {/* Root */}
            <div
              style={{
                position: "absolute",
                left: 190,
                top: 12,
                width: 340,
                padding: "16px 20px",
                borderRadius: 16,
                background: CARD_BG,
                border: `1px solid ${HAIRLINE}`,
                textAlign: "center",
                font: `700 24px ${T.mono}`,
                color: TEXT_WHITE,
              }}
            >
              Function · sum
            </div>

            {/* Params */}
            <div
              style={{
                position: "absolute",
                left: 20,
                top: 180,
                width: 280,
                padding: "16px 20px",
                borderRadius: 16,
                background: CARD_BG,
                border: `1px solid ${HAIRLINE}`,
                textAlign: "center",
                font: `600 22px ${T.mono}`,
                color: TEXT_MID,
              }}
            >
              Params (a, b)
            </div>

            {/* Return */}
            <div
              style={{
                position: "absolute",
                right: 20,
                top: 180,
                width: 280,
                padding: "16px 20px",
                borderRadius: 16,
                background: CARD_BG,
                border: `1px solid ${HAIRLINE}`,
                textAlign: "center",
                font: `600 22px ${T.mono}`,
                color: TEXT_WHITE,
              }}
            >
              ReturnStatement
            </div>

            {/* BinaryExpr */}
            <div
              style={{
                position: "absolute",
                right: 20,
                top: 312,
                width: 280,
                padding: "14px 20px",
                borderRadius: 14,
                background: BLUE,
                textAlign: "center",
                font: `700 22px ${T.mono}`,
                color: "#FFFFFF",
              }}
            >
              BinaryExpr · a + b
            </div>
          </div>

          {/* Minimal Deferred Badge: Lazy Parsing */}
          <div
            style={{
              width: 720,
              padding: "20px 28px",
              borderRadius: 20,
              background: CARD_BG,
              border: `1px solid ${HAIRLINE}`,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              boxSizing: "border-box",
            }}
          >
            <div>
              <div style={{ font: `700 24px ${T.mono}`, color: TEXT_WHITE }}>unusedFn()</div>
              <div style={{ font: `500 18px ${T.mono}`, color: TEXT_MUTED, marginTop: 2 }}>
                {lazyOn ? "skipped until called (lazy parsing)" : "parsed on demand"}
              </div>
            </div>
            <span
              style={{
                padding: "8px 18px",
                borderRadius: 999,
                background: ROW_BG,
                border: `1px solid ${HAIRLINE}`,
                font: `600 18px ${T.mono}`,
                color: lazyOn ? BLUE : TEXT_MUTED,
              }}
            >
              {lazyOn ? "deferred" : "queued"}
            </span>
          </div>
        </div>
      );
    }

    // =========================================================================
    // 4. IGNITION — Clean Bytecode Stepping List + Status Pill
    // =========================================================================
    case "ignition": {
      const s1 = starts[1] ?? at + 3.2;
      const trackOn = t >= s1;
      const callsProg = trackOn
        ? interpolate(t, [s1, s1 + 1.8], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) })
        : 0;
      const calls = Math.max(1, Math.round(callsProg * 10000));
      const activeLine = Math.floor(lt * 2.2) % 3;

      return (
        <div
          style={{
            width: 840,
            height: 750,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 24,
          }}
        >
          <div
            style={{
              width: 720,
              padding: "28px 32px",
              borderRadius: 24,
              background: CARD_BG,
              border: `1px solid ${HAIRLINE}`,
              boxShadow: "0 24px 60px rgba(0,0,0,0.5)",
              display: "flex",
              flexDirection: "column",
              gap: 14,
              boxSizing: "border-box",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <span style={{ font: `800 30px ${T.font}`, color: TEXT_WHITE }}>Ignition</span>
              <span
                style={{
                  padding: "6px 14px",
                  borderRadius: 999,
                  background: ROW_BG,
                  border: `1px solid ${HAIRLINE}`,
                  font: `600 18px ${T.mono}`,
                  color: TEXT_MID,
                }}
              >
                bytecode interpreter
              </span>
            </div>

            {["Ldar a1", "Add a0, [0]", "Return"].map((op, i) => {
              const isCur = i === activeLine;
              return (
                <div
                  key={i}
                  style={{
                    padding: "16px 20px",
                    borderRadius: 14,
                    background: isCur ? ROW_BG : "transparent",
                    border: `1px solid ${isCur ? HAIRLINE : "transparent"}`,
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                  }}
                >
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      background: isCur ? BLUE : "#3F3F46",
                    }}
                  />
                  <span style={{ font: `700 26px ${T.mono}`, color: isCur ? TEXT_WHITE : TEXT_MUTED }}>
                    {op}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Minimal Balance-Style Telemetry Pill (like Screenshot 5) */}
          <div
            style={{
              width: 720,
              padding: "20px 28px",
              borderRadius: 20,
              background: CARD_BG,
              border: `1px solid ${HAIRLINE}`,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              boxSizing: "border-box",
            }}
          >
            <div>
              <div style={{ font: `500 18px ${T.mono}`, color: TEXT_MUTED }}>calls to sum()</div>
              <div style={{ font: `800 34px ${T.mono}`, color: TEXT_WHITE, marginTop: 2 }}>
                {calls.toLocaleString("en-IN")}×
              </div>
            </div>

            <span
              style={{
                padding: "10px 20px",
                borderRadius: 999,
                background: trackOn ? BLUE : ROW_BG,
                font: `700 20px ${T.mono}`,
                color: trackOn ? "#FFFFFF" : TEXT_MUTED,
              }}
            >
              {trackOn ? "✓ number, number" : "collecting types"}
            </span>
          </div>
        </div>
      );
    }

    // =========================================================================
    // 5. TURBOFAN — Minimal Tier Toggle Card (Engineering Digest Screenshot 6 style)
    // =========================================================================
    case "turbofan": {
      const s1 = starts[1] ?? at + 3.2;
      const tiers = [
        { badge: "I", name: "Ignition", sub: "interpreter", onAt: 0 },
        { badge: "S", name: "Sparkplug", sub: "baseline", onAt: 0.45 },
        { badge: "M", name: "Maglev", sub: "mid-tier", onAt: 0.9 },
        { badge: "T", name: "TurboFan", sub: "machine code", onAt: 1.35, blue: true },
      ];
      const machineOn = t >= s1;

      return (
        <div
          style={{
            width: 840,
            height: 750,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 24,
          }}
        >
          <div
            style={{
              width: 720,
              padding: "26px 30px",
              borderRadius: 24,
              background: CARD_BG,
              border: `1px solid ${HAIRLINE}`,
              boxShadow: "0 24px 60px rgba(0,0,0,0.5)",
              display: "flex",
              flexDirection: "column",
              gap: 16,
              boxSizing: "border-box",
            }}
          >
            {tiers.map((tier, i) => {
              const active = lt >= tier.onAt;
              return (
                <div
                  key={i}
                  style={{
                    padding: "12px 10px",
                    borderBottom: i < 3 ? `1px solid ${HAIRLINE}` : "none",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 12,
                        background: ROW_BG,
                        border: `1px solid ${HAIRLINE}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        font: `800 22px ${T.mono}`,
                        color: tier.blue && active ? BLUE : TEXT_WHITE,
                      }}
                    >
                      {tier.badge}
                    </div>
                    <div>
                      <div style={{ font: `700 26px ${T.font}`, color: TEXT_WHITE }}>{tier.name}</div>
                      <div style={{ font: `500 18px ${T.mono}`, color: TEXT_MUTED }}>{tier.sub}</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ display: "flex", gap: 5 }}>
                      {[0, 1, 2, 3].map((dot) => (
                        <span
                          key={dot}
                          style={{
                            width: 10,
                            height: 10,
                            borderRadius: "50%",
                            background: dot <= i && active ? (tier.blue ? BLUE : TEXT_WHITE) : "#27272A",
                          }}
                        />
                      ))}
                    </div>
                    <span
                      style={{
                        padding: "6px 14px",
                        borderRadius: 999,
                        background: tier.blue && active ? BLUE : ROW_BG,
                        font: `600 18px ${T.mono}`,
                        color: tier.blue && active ? "#FFFFFF" : TEXT_MID,
                        minWidth: 74,
                        textAlign: "center",
                      }}
                    >
                      {tier.blue ? "fastest" : `tier ${i + 1}`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {machineOn && (
            <div
              style={{
                padding: "12px 28px",
                borderRadius: 999,
                background: BLUE,
                font: `700 22px ${T.mono}`,
                color: "#FFFFFF",
              }}
            >
              sum(num, num) → fast machine code ✓
            </div>
          )}
        </div>
      );
    }

    // =========================================================================
    // 6. DEOPTIMIZATION — Minimal Dotted Bailout Diagram
    // =========================================================================
    case "deopt": {
      const s1 = starts[1] ?? at + 3.0;
      const deopt = t >= s1;

      return (
        <div
          style={{
            width: 840,
            height: 750,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 24,
          }}
        >
          {/* Minimal Code Card */}
          <div
            style={{
              width: 720,
              padding: "24px 30px",
              borderRadius: 22,
              background: CARD_BG,
              border: `1px solid ${HAIRLINE}`,
              display: "flex",
              flexDirection: "column",
              gap: 14,
              boxSizing: "border-box",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ font: `700 26px ${T.mono}`, color: TEXT_WHITE }}>sum(1, 2)</span>
              <span style={{ padding: "4px 14px", borderRadius: 999, background: BLUE, font: `700 18px ${T.mono}`, color: "#FFFFFF" }}>
                number ✓
              </span>
            </div>
            <div style={{ height: 1, background: HAIRLINE }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ font: `700 26px ${T.mono}`, color: deopt ? RED : TEXT_MID }}>sum(1, "2")</span>
              <span
                style={{
                  padding: "4px 14px",
                  borderRadius: 999,
                  background: deopt ? RED : ROW_BG,
                  font: `700 18px ${T.mono}`,
                  color: deopt ? "#FFFFFF" : TEXT_MUTED,
                }}
              >
                {deopt ? "string ✗" : "type check"}
              </span>
            </div>
          </div>

          {/* Minimal Dotted Bailout Connection */}
          <div
            style={{
              width: 720,
              padding: "28px 32px",
              borderRadius: 24,
              background: CARD_BG,
              border: `1px solid ${HAIRLINE}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              boxSizing: "border-box",
            }}
          >
            <div style={{ textAlign: "center", opacity: deopt ? 0.45 : 1 }}>
              <div style={{ font: `700 26px ${T.font}`, color: TEXT_WHITE }}>TurboFan</div>
              <div style={{ font: `500 18px ${T.mono}`, color: TEXT_MUTED }}>machine code</div>
            </div>

            <div style={{ flex: 1, margin: "0 20px", textAlign: "center" }}>
              <div style={{ font: `700 20px ${T.mono}`, color: deopt ? RED : TEXT_MUTED, marginBottom: 8 }}>
                {deopt ? "← deoptimize" : "→ optimized"}
              </div>
              <div style={{ borderBottom: `2.5px dotted ${deopt ? RED : "rgba(255,255,255,0.22)"}` }} />
            </div>

            <div style={{ textAlign: "center" }}>
              <div style={{ font: `700 26px ${T.font}`, color: deopt ? RED : TEXT_WHITE }}>Ignition</div>
              <div style={{ font: `500 18px ${T.mono}`, color: TEXT_MUTED }}>bytecode</div>
            </div>
          </div>
        </div>
      );
    }

    default:
      return null;
  }
};
