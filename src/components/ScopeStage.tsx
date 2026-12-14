import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme as T } from "../theme";
import type { ScopeStageEl } from "../types";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/**
 * Clean, high-visibility Lydia Hallie Scope Chain visualizer.
 * Follows DESIGN.md strictly:
 * - Minimum 24px+ typography for effortless mobile readability
 * - Neutral dark slate hierarchy (no multi-color neon glow clutter)
 * - State colors (OK green / ERR red / ACCENT cyan) used strictly for active lookup state
 */
export const ScopeStage: React.FC<{ el: ScopeStageEl; at: number; starts: number[] }> = ({
  el,
  at,
  starts,
}) => {
  const SLATE_0 = T.slate0;
  const SLATE_1 = T.slate1;
  const SLATE_2 = T.slate2;
  const BORDER_DIM = T.borderDim;
  const TEXT_BRIGHT = "#F8FAFC";
  const TEXT_SOFT = T.sub;
  const ACCENT = T.accent;
  const OK = T.ok;
  const ERR = T.danger;
  const WARN = T.warn;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const lt = Math.max(0, t - at);

  const sp = (t0: number, damping = 14) =>
    spring({ frame: Math.max(0, Math.round((t - t0) * fps)), fps, config: { damping, stiffness: 170 } });

  switch (el.stage) {
    // =========================================================================
    // 1. HOOK — Scope Boundary (Clean High-Contrast Nesting)
    // =========================================================================
    case "hook": {
      const s1 = starts[1] ?? at + 2.8;
      const enter = sp(at);
      const boundaryOn = t >= s1;
      const pop = sp(s1);

      return (
        <div
          style={{
            width: 840,
            height: 460,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            opacity: enter,
          }}
        >
          {/* Outside Box */}
          <div
            style={{
              width: 800,
              padding: "24px 28px 28px",
              borderRadius: 22,
              background: SLATE_0,
              border: `2px dashed ${boundaryOn ? ERR : BORDER_DIM}`,
              display: "flex",
              flexDirection: "column",
              gap: 18,
              boxSizing: "border-box",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ font: `800 24px ${T.mono}`, color: TEXT_SOFT }}>OUTSIDE SCOPE</span>
              {boundaryOn && (
                <span
                  style={{
                    padding: "6px 16px",
                    borderRadius: 10,
                    background: "rgba(244,63,94,0.16)",
                    border: `2px solid ${ERR}`,
                    font: `800 22px ${T.mono}`,
                    color: "#FDA4AF",
                    transform: `scale(${0.9 + 0.1 * pop})`,
                  }}
                >
                  🔒 BLOCKED
                </span>
              )}
            </div>

            {/* Inside Scope Box */}
            <div
              style={{
                width: "100%",
                padding: "24px 26px",
                borderRadius: 18,
                background: SLATE_2,
                border: `3px solid ${boundaryOn ? ACCENT : BORDER_DIM}`,
                display: "flex",
                flexDirection: "column",
                gap: 16,
                boxSizing: "border-box",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ font: `900 26px ${T.mono}`, color: ACCENT }}>SCOPE BOUNDARY</span>
                <span
                  style={{
                    padding: "4px 14px",
                    borderRadius: 8,
                    background: "rgba(74,222,128,0.15)",
                    border: `2px solid ${OK}`,
                    font: `800 20px ${T.mono}`,
                    color: OK,
                  }}
                >
                  ✓ ACCESSIBLE
                </span>
              </div>

              <div
                style={{
                  padding: "14px 20px",
                  borderRadius: 12,
                  background: SLATE_0,
                  font: `700 30px ${T.mono}`,
                  color: TEXT_BRIGHT,
                }}
              >
                const city = <span style={{ color: ACCENT }}>"Delhi"</span>;
              </div>
            </div>
          </div>
        </div>
      );
    }

    // =========================================================================
    // 2. DEFINITION — Concentric Scope Chain Boxes (26px+ labels)
    // =========================================================================
    case "chain": {
      const s1 = starts[1] ?? at + 3.2;
      const step1 = lt >= 0.4;
      const step2 = lt >= 1.8;
      const step3 = t >= s1;

      return (
        <div
          style={{
            width: 840,
            height: 660,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 22,
          }}
        >
          {/* 3. Global */}
          <div
            style={{
              width: 800,
              padding: "22px 24px 24px",
              borderRadius: 22,
              background: SLATE_0,
              border: `2.5px solid ${step3 ? ACCENT : BORDER_DIM}`,
              display: "flex",
              flexDirection: "column",
              gap: 16,
              boxSizing: "border-box",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ font: `900 26px ${T.mono}`, color: step3 ? TEXT_BRIGHT : TEXT_SOFT }}>
                3 · GLOBAL SCOPE
              </span>
              {step3 && (
                <span
                  style={{
                    padding: "4px 14px",
                    borderRadius: 10,
                    background: "rgba(244,63,94,0.16)",
                    border: `2px solid ${ERR}`,
                    font: `800 22px ${T.mono}`,
                    color: "#FDA4AF",
                  }}
                >
                  MISSING? → Error ✗
                </span>
              )}
            </div>

            {/* 2. Outer */}
            <div
              style={{
                width: "100%",
                padding: "20px 22px 22px",
                borderRadius: 18,
                background: SLATE_1,
                border: `2.5px solid ${step2 && !step3 ? ACCENT : BORDER_DIM}`,
                display: "flex",
                flexDirection: "column",
                gap: 16,
                boxSizing: "border-box",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ font: `900 26px ${T.mono}`, color: step2 ? TEXT_BRIGHT : TEXT_SOFT }}>
                  2 · OUTER SCOPE
                </span>
                {step2 && (
                  <span style={{ font: `800 22px ${T.mono}`, color: step3 ? TEXT_SOFT : ACCENT }}>
                    {step3 ? "NOT FOUND ↑" : "CHECKING ↑"}
                  </span>
                )}
              </div>

              {/* 1. Current */}
              <div
                style={{
                  width: "100%",
                  padding: "22px 24px",
                  borderRadius: 16,
                  background: SLATE_2,
                  border: `3px solid ${step1 && !step2 ? ACCENT : BORDER_DIM}`,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  boxSizing: "border-box",
                }}
              >
                <span style={{ font: `900 26px ${T.mono}`, color: TEXT_BRIGHT }}>
                  1 · CURRENT SCOPE
                </span>
                <span
                  style={{
                    padding: "6px 16px",
                    borderRadius: 10,
                    background: "rgba(244,63,94,0.16)",
                    border: `2px solid ${ERR}`,
                    font: `800 22px ${T.mono}`,
                    color: "#FDA4AF",
                  }}
                >
                  NOT FOUND ↑
                </span>
              </div>
            </div>
          </div>

          {step3 && (
            <div
              style={{
                padding: "12px 28px",
                borderRadius: 999,
                background: SLATE_1,
                border: `2px solid ${ACCENT}`,
                font: `800 24px ${T.mono}`,
                color: TEXT_BRIGHT,
              }}
            >
              FIRST MATCH WINS · SCOPE CHAIN
            </div>
          )}
        </div>
      );
    }

    // =========================================================================
    // 3. NESTED EXAMPLE (room -> home -> GLOBAL, ultra crisp 26px+ typography)
    // =========================================================================
    case "nested": {
      const s0 = starts[0] ?? at;
      const s1 = starts[1] ?? at + 4.4;
      const s2 = starts[2] ?? at + 7.2;

      const roomMiss = t >= s0 + 0.3;
      const homeMiss = t >= s0 + 2.2;
      const globalHit = t >= s1 + 0.2;
      const reverseRule = t >= s2 + 0.2;

      const probeY = interpolate(
        t,
        [s0, s0 + 0.35, s0 + 2.0, s0 + 2.35],
        [270, 260, 260, 148],
        clamp
      );

      return (
        <div
          style={{
            width: 840,
            height: 790,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 20,
          }}
        >
          {/* Crisp High-Contrast Code Card */}
          <div
            style={{
              width: 800,
              padding: "18px 26px",
              borderRadius: 18,
              background: SLATE_0,
              border: `2px solid ${BORDER_DIM}`,
              font: `700 27px/1.45 ${T.mono}`,
              color: TEXT_BRIGHT,
              boxSizing: "border-box",
            }}
          >
            <div>
              const city = <span style={{ color: globalHit ? OK : ACCENT }}>"Delhi"</span>;
            </div>
            <div style={{ paddingLeft: 20 }}>function home() {"{"}</div>
            <div style={{ paddingLeft: 40 }}>
              function room() {"{"} <span style={{ color: ACCENT }}>console.log(city)</span> {"}"}
            </div>
            <div style={{ paddingLeft: 20 }}>{"}"}</div>
          </div>

          {/* Nested Scope Boxes (Zero Neon Blur, High Contrast) */}
          <div
            style={{
              width: 800,
              padding: "20px 24px 24px",
              borderRadius: 22,
              background: SLATE_0,
              border: `3px solid ${globalHit ? OK : BORDER_DIM}`,
              display: "flex",
              flexDirection: "column",
              gap: 16,
              position: "relative",
              boxSizing: "border-box",
            }}
          >
            {/* GLOBAL Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <span style={{ font: `900 24px ${T.mono}`, color: globalHit ? OK : TEXT_SOFT }}>
                  GLOBAL
                </span>
                <span
                  style={{
                    padding: "4px 16px",
                    borderRadius: 10,
                    background: SLATE_2,
                    border: `2px solid ${globalHit ? OK : BORDER_DIM}`,
                    font: `800 24px ${T.mono}`,
                    color: TEXT_BRIGHT,
                  }}
                >
                  city = "Delhi"
                </span>
              </div>

              {globalHit && (
                <span
                  style={{
                    padding: "6px 16px",
                    borderRadius: 10,
                    background: "rgba(74,222,128,0.16)",
                    border: `2px solid ${OK}`,
                    font: `900 22px ${T.mono}`,
                    color: OK,
                    whiteSpace: "nowrap",
                  }}
                >
                  ✓ FOUND HERE
                </span>
              )}
            </div>

            {/* home() Box */}
            <div
              style={{
                width: "100%",
                padding: "18px 22px 20px",
                borderRadius: 18,
                background: SLATE_1,
                border: `2.5px solid ${homeMiss && !globalHit ? ERR : BORDER_DIM}`,
                display: "flex",
                flexDirection: "column",
                gap: 14,
                boxSizing: "border-box",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ font: `900 24px ${T.mono}`, color: TEXT_BRIGHT }}>home() SCOPE</span>
                {homeMiss && (
                  <span
                    style={{
                      padding: "4px 14px",
                      borderRadius: 8,
                      background: "rgba(244,63,94,0.16)",
                      border: `2px solid ${ERR}`,
                      font: `800 21px ${T.mono}`,
                      color: "#FDA4AF",
                      whiteSpace: "nowrap",
                    }}
                  >
                    city? ✗ ↑
                  </span>
                )}
              </div>

              {/* room() Box */}
              <div
                style={{
                  width: "100%",
                  padding: "18px 22px",
                  borderRadius: 14,
                  background: SLATE_2,
                  border: `2.5px solid ${roomMiss && !homeMiss ? ERR : ACCENT}`,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  boxSizing: "border-box",
                }}
              >
                <div>
                  <div style={{ font: `900 24px ${T.mono}`, color: ACCENT }}>room() SCOPE</div>
                  <div style={{ font: `700 22px ${T.mono}`, color: TEXT_SOFT, marginTop: 2 }}>
                    needs: city
                  </div>
                </div>
                {roomMiss && (
                  <span
                    style={{
                      padding: "6px 14px",
                      borderRadius: 10,
                      background: "rgba(244,63,94,0.16)",
                      border: `2px solid ${ERR}`,
                      font: `800 21px ${T.mono}`,
                      color: "#FDA4AF",
                      whiteSpace: "nowrap",
                    }}
                  >
                    city? ✗ ↑
                  </span>
                )}
              </div>
            </div>

            {/* Clean Lookup Indicator while searching */}
            {!globalHit && (
              <div
                style={{
                  position: "absolute",
                  right: 16,
                  top: Number.isFinite(probeY) ? probeY : 260,
                  padding: "6px 16px",
                  borderRadius: 999,
                  background: SLATE_0,
                  border: `2.5px solid ${ACCENT}`,
                  font: `900 20px ${T.mono}`,
                  color: ACCENT,
                  whiteSpace: "nowrap",
                  zIndex: 5,
                }}
              >
                🔍 FIND city ↑
              </div>
            )}
          </div>

          {/* Direction Bar */}
          <div
            style={{
              width: 800,
              padding: "14px 24px",
              borderRadius: 16,
              background: SLATE_1,
              border: `2px solid ${reverseRule ? ACCENT : BORDER_DIM}`,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              boxSizing: "border-box",
            }}
          >
            <span style={{ font: `800 22px ${T.mono}`, color: OK }}>✓ INNER → OUTER</span>
            <span style={{ font: `800 22px ${T.mono}`, color: reverseRule ? ERR : TEXT_SOFT }}>
              🔒 OUTER ✗ INNER
            </span>
          </div>
        </div>
      );
    }

    // =========================================================================
    // 4. LEXICAL PUZZLE — Sibling Scopes (show() vs trip())
    // =========================================================================
    case "lexical": {
      const s1 = starts[1] ?? at + 3.5;
      const s2 = starts[2] ?? at + 8.5;
      const isPause = t >= s1 && t < s2;
      const solved = t >= s2;
      const solvePop = sp(s2);

      return (
        <div
          style={{
            width: 840,
            height: 790,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 20,
          }}
        >
          {/* Code Card */}
          <div
            style={{
              width: 800,
              padding: "18px 26px",
              borderRadius: 18,
              background: SLATE_0,
              border: `2px solid ${BORDER_DIM}`,
              font: `700 26px/1.42 ${T.mono}`,
              color: TEXT_BRIGHT,
              boxSizing: "border-box",
            }}
          >
            <div>
              const city = <span style={{ color: solved ? OK : ACCENT }}>"Delhi"</span>;
            </div>
            <div>
              function show() {"{"} <span style={{ color: ACCENT }}>return city</span> {"}"}
            </div>
            <div>function trip() {"{"}</div>
            <div style={{ paddingLeft: 24 }}>
              const city = <span style={{ color: TEXT_SOFT }}>"Goa"</span>; return show();
            </div>
            <div>{"}"}</div>
          </div>

          {/* Sibling Scopes inside GLOBAL */}
          <div
            style={{
              width: 800,
              padding: "20px 24px 24px",
              borderRadius: 22,
              background: SLATE_0,
              border: `3px solid ${solved ? OK : BORDER_DIM}`,
              display: "flex",
              flexDirection: "column",
              gap: 18,
              boxSizing: "border-box",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ font: `900 25px ${T.mono}`, color: solved ? OK : TEXT_BRIGHT }}>
                GLOBAL SCOPE
              </span>
              <span
                style={{
                  padding: "6px 16px",
                  borderRadius: 10,
                  background: SLATE_2,
                  border: `2px solid ${solved ? OK : BORDER_DIM}`,
                  font: `800 24px ${T.mono}`,
                  color: TEXT_BRIGHT,
                }}
              >
                city = "Delhi" {solved ? "✓" : ""}
              </span>
            </div>

            <div style={{ display: "flex", gap: 16 }}>
              {/* show() */}
              <div
                style={{
                  flex: 1,
                  padding: "18px 20px",
                  borderRadius: 16,
                  background: SLATE_2,
                  border: `2.5px solid ${solved ? OK : ACCENT}`,
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                <div style={{ font: `900 24px ${T.mono}`, color: ACCENT }}>show() SCOPE</div>
                <div style={{ font: `700 20px ${T.mono}`, color: TEXT_SOFT }}>Written in GLOBAL</div>
                <div style={{ font: `800 21px ${T.mono}`, color: solved ? OK : TEXT_BRIGHT }}>
                  {solved ? "↑ Uses GLOBAL" : "Needs: city"}
                </div>
              </div>

              {/* Separator */}
              <div style={{ display: "flex", alignItems: "center" }}>
                <span
                  style={{
                    padding: "6px 12px",
                    borderRadius: 8,
                    background: SLATE_1,
                    border: `2px solid ${solved ? ERR : BORDER_DIM}`,
                    font: `900 22px ${T.mono}`,
                    color: solved ? ERR : TEXT_SOFT,
                  }}
                >
                  {solved ? "✗" : "vs"}
                </span>
              </div>

              {/* trip() */}
              <div
                style={{
                  flex: 1,
                  padding: "18px 20px",
                  borderRadius: 16,
                  background: SLATE_1,
                  border: `2px solid ${BORDER_DIM}`,
                  opacity: solved ? 0.55 : 1,
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                <div style={{ font: `900 24px ${T.mono}`, color: TEXT_BRIGHT }}>trip() SCOPE</div>
                <div style={{ font: `800 22px ${T.mono}`, color: TEXT_SOFT }}>city = "Goa"</div>
                <div style={{ font: `700 20px ${T.mono}`, color: TEXT_SOFT }}>calls show()</div>
              </div>
            </div>
          </div>

          {/* Pause / Result Bar */}
          {!solved ? (
            <div
              style={{
                width: 800,
                padding: "18px 24px",
                borderRadius: 16,
                background: SLATE_1,
                border: `2.5px solid ${isPause ? WARN : ACCENT}`,
                textAlign: "center",
                font: `900 26px ${T.mono}`,
                color: isPause ? WARN : TEXT_BRIGHT,
                boxSizing: "border-box",
              }}
            >
              {isPause ? "⏸️ PAUSE: GOA OR DELHI?" : "OUTPUT OF trip()?"}
            </div>
          ) : (
            <div
              style={{
                width: 800,
                padding: "18px 26px",
                borderRadius: 16,
                background: SLATE_2,
                border: `3px solid ${OK}`,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                boxSizing: "border-box",
                transform: `scale(${0.95 + 0.05 * solvePop})`,
              }}
            >
              <span style={{ font: `900 28px ${T.mono}`, color: TEXT_BRIGHT }}>
                trip() → <span style={{ color: OK }}>"Delhi"</span>
              </span>
              <span style={{ font: `800 22px ${T.mono}`, color: OK }}>WHERE WRITTEN ✓</span>
            </div>
          )}
        </div>
      );
    }

    // =========================================================================
    // 5. VAR vs LET TRAP — Block Boundary Leak
    // =========================================================================
    case "varLet": {
      const s1 = starts[1] ?? at + 4.0;
      const showLet = t >= s1;

      return (
        <div
          style={{
            width: 840,
            height: 760,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 22,
          }}
        >
          {/* Code Card */}
          <div
            style={{
              width: 800,
              padding: "18px 26px",
              borderRadius: 18,
              background: SLATE_0,
              border: `2px solid ${BORDER_DIM}`,
              font: `700 28px/1.45 ${T.mono}`,
              color: TEXT_BRIGHT,
              boxSizing: "border-box",
            }}
          >
            <div>if (true) {"{"}</div>
            <div style={{ paddingLeft: 26, color: OK }}>var a = 1;</div>
            <div style={{ paddingLeft: 26, color: showLet ? ERR : ACCENT }}>let b = 2;</div>
            <div>{"}"}</div>
          </div>

          {/* Outer + Inner Block */}
          <div
            style={{
              width: 800,
              padding: "22px 24px 24px",
              borderRadius: 22,
              background: SLATE_0,
              border: `3px solid ${OK}`,
              display: "flex",
              flexDirection: "column",
              gap: 18,
              boxSizing: "border-box",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ font: `900 24px ${T.mono}`, color: TEXT_BRIGHT }}>OUTER SCOPE</span>
              <span
                style={{
                  padding: "6px 16px",
                  borderRadius: 10,
                  background: "rgba(74,222,128,0.15)",
                  border: `2px solid ${OK}`,
                  font: `800 24px ${T.mono}`,
                  color: OK,
                }}
              >
                var a = 1 ✓
              </span>
            </div>

            <div
              style={{
                width: "100%",
                padding: "20px 22px",
                borderRadius: 16,
                background: SLATE_2,
                border: `2.5px dashed ${showLet ? ERR : ACCENT}`,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                boxSizing: "border-box",
              }}
            >
              <div>
                <div style={{ font: `900 24px ${T.mono}`, color: ACCENT }}>if BLOCK SCOPE</div>
                <div style={{ font: `800 26px ${T.mono}`, color: TEXT_BRIGHT, marginTop: 4 }}>
                  let b = 2 🔒
                </div>
              </div>

              {showLet && (
                <span
                  style={{
                    padding: "6px 16px",
                    borderRadius: 10,
                    background: "rgba(244,63,94,0.16)",
                    border: `2px solid ${ERR}`,
                    font: `800 22px ${T.mono}`,
                    color: "#FDA4AF",
                    whiteSpace: "nowrap",
                  }}
                >
                  OUTSIDE → ERROR ✗
                </span>
              )}
            </div>
          </div>

          {/* Verdict Strip */}
          <div
            style={{
              width: 800,
              padding: "16px 24px",
              borderRadius: 16,
              background: SLATE_1,
              border: `2.5px solid ${showLet ? ERR : OK}`,
              textAlign: "center",
              font: `800 24px ${T.mono}`,
              color: showLet ? "#FDA4AF" : OK,
              boxSizing: "border-box",
            }}
          >
            {showLet ? "console.log(b) → ReferenceError" : "console.log(a) → 1"}
          </div>
        </div>
      );
    }

    // =========================================================================
    // 6. CLOSURE PAYOFF — Call Stack Pops, Scope Stays Alive (High Contrast)
    // =========================================================================
    case "closure": {
      const s1 = starts[1] ?? at + 4.0;
      const popped = lt >= 1.2;
      const incCalls = t >= s1 + 1.4 ? 2 : t >= s1 + 0.5 ? 1 : 0;

      return (
        <div
          style={{
            width: 840,
            height: 760,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 22,
          }}
        >
          {/* Code Card */}
          <div
            style={{
              width: 800,
              padding: "18px 26px",
              borderRadius: 18,
              background: SLATE_0,
              border: `2px solid ${BORDER_DIM}`,
              font: `700 26px/1.45 ${T.mono}`,
              color: TEXT_BRIGHT,
              boxSizing: "border-box",
            }}
          >
            <div>function counter() {"{"}</div>
            <div style={{ paddingLeft: 24 }}>
              let count = <span style={{ color: ACCENT }}>{incCalls}</span>; return () =&gt; ++count;
            </div>
            <div>{"}"}</div>
            <div>
              const inc = counter();{" "}
              <span style={{ color: OK }}>inc(); // {incCalls === 0 ? "ready" : incCalls}</span>
            </div>
          </div>

          {/* Stack vs Kept Scope */}
          <div style={{ width: 800, display: "flex", gap: 18 }}>
            {/* Call Stack */}
            <div
              style={{
                width: 280,
                padding: "20px 18px",
                borderRadius: 20,
                background: SLATE_0,
                border: `2px solid ${BORDER_DIM}`,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 14,
              }}
            >
              <div style={{ font: `900 22px ${T.mono}`, color: TEXT_SOFT, textAlign: "center" }}>
                CALL STACK
              </div>
              <div
                style={{
                  padding: "18px 14px",
                  borderRadius: 14,
                  background: SLATE_2,
                  border: `2px dashed ${popped ? OK : ACCENT}`,
                  textAlign: "center",
                  font: `800 22px ${T.mono}`,
                  color: popped ? OK : TEXT_BRIGHT,
                }}
              >
                {popped ? "POPPED ✓" : "counter()"}
              </div>
            </div>

            {/* Scope Locker */}
            <div
              style={{
                flex: 1,
                padding: "22px 24px",
                borderRadius: 20,
                background: SLATE_1,
                border: `3px solid ${ACCENT}`,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 16,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ font: `900 24px ${T.mono}`, color: TEXT_BRIGHT }}>
                  counter() SCOPE
                </span>
                <span
                  style={{
                    padding: "4px 14px",
                    borderRadius: 8,
                    background: SLATE_2,
                    border: `2px solid ${ACCENT}`,
                    font: `800 20px ${T.mono}`,
                    color: ACCENT,
                    whiteSpace: "nowrap",
                  }}
                >
                  🔑 KEY: inc()
                </span>
              </div>

              <div
                style={{
                  padding: "16px 20px",
                  borderRadius: 14,
                  background: SLATE_0,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ font: `900 30px ${T.mono}`, color: TEXT_BRIGHT }}>
                  count = <span style={{ color: OK }}>{incCalls}</span>
                </span>
                <span style={{ font: `800 22px ${T.mono}`, color: OK }}>
                  {incCalls > 0 ? `inc() → ${incCalls}` : "ALIVE ✓"}
                </span>
              </div>
            </div>
          </div>

          <div
            style={{
              width: 800,
              padding: "16px 24px",
              borderRadius: 16,
              background: SLATE_1,
              border: `2.5px solid ${ACCENT}`,
              textAlign: "center",
              font: `900 24px ${T.mono}`,
              color: TEXT_BRIGHT,
              boxSizing: "border-box",
            }}
          >
            CLOSURE = FUNCTION + SCOPE CHAIN KEY
          </div>
        </div>
      );
    }

    default:
      return null;
  }
};
