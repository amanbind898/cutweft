import { STUDIO } from "../studio.config";
import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from "remotion";
import { theme as T } from "../theme";
import type { EventStageEl, ArchTime } from "../types";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const EventStage: React.FC<{ el: EventStageEl; at: number; starts: number[] }> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const abs = (x: ArchTime) => (x.s !== undefined ? starts[x.s] ?? at : at) + x.at;
  const steps = (el.steps ?? []).map((x: ArchTime & { [key: string]: any }) => ({ ...x, t0: abs(x) }));
  let k = 0;
  steps.forEach((st: { t0: number; [key: string]: any }, i: number) => { if (t >= st.t0) k = i; });
  const cur: ArchTime & { t0: number; stack?: string[]; pop?: boolean; [key: string]: any } = steps[k] || { t0: at, at: 0 };
  const since = Math.max(0, t - cur.t0);
  const pulse = 0.5 + 0.5 * Math.sin(t * 8);

  switch (el.stage) {
    // ----------------------------------------------------
    // STAGE 1: HOOK (Browser card with Like + Loading)
    // ----------------------------------------------------
    case "hook": {
      const enter = spring({ frame: Math.round((t - at) * fps), fps, config: { damping: 14 } });
      const likes = t >= at + 1.2 ? 42 : 41;
      const clicked = t >= at + 1.2;
      return (
        <div style={{ width: 840, height: 680, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: enter, transform: `scale(${0.9 + 0.1 * enter})` }}>
          <div style={{ width: 720, borderRadius: 28, ...T.glass, border: `3px solid rgba(${T.accentRgb},.35)`, boxShadow: "0 25px 60px rgba(0,0,0,.6)", overflow: "hidden" }}>
            {/* Window bar */}
            <div style={{ height: 52, background: "rgba(15,23,42,.9)", display: "flex", alignItems: "center", padding: "0 22px", gap: 10, borderBottom: `1px solid ${T.line}` }}>
              <div style={{ width: 14, height: 14, borderRadius: "50%", background: "#F43F5E" }} />
              <div style={{ width: 14, height: 14, borderRadius: "50%", background: "#FBBF24" }} />
              <div style={{ width: 14, height: 14, borderRadius: "50%", background: "#4ADE80" }} />
              <div style={{ flex: 1, textAlign: "center", font: `700 20px ${T.mono}`, color: T.muted }}>localhost:3000/feed</div>
            </div>

            {/* Window content */}
            <div style={{ padding: "40px 36px", display: "flex", flexDirection: "column", gap: 24 }}>
              {/* Like button */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 28px", borderRadius: 20, background: "rgba(15,23,42,.7)", border: `2px solid ${clicked ? T.accent : T.line}` }}>
                <div>
                  <div style={{ font: `800 32px ${T.font}`, color: T.text }}>Snake Game in JS</div>
                  <div style={{ font: `600 20px ${T.mono}`, color: T.muted, marginTop: 4 }}>{STUDIO.handle}</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 28px", borderRadius: 999, background: clicked ? T.accentFill : "rgba(255,255,255,.08)", color: clicked ? "#000" : "#FFF", font: `800 28px ${T.font}`, transform: clicked && since < 0.3 ? "scale(1.18)" : "scale(1)", transition: "all 0.2s" }}>
                  <span>❤️</span>
                  <span>{likes}</span>
                </div>
              </div>

              {/* Background tasks */}
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 22px", borderRadius: 16, background: "rgba(56,189,248,.1)", border: "2px solid #38BDF8" }}>
                  <span style={{ font: `700 24px ${T.mono}`, color: "#38BDF8" }}>fetch("/comments")</span>
                  <span style={{ font: `700 20px ${T.mono}`, color: T.sub, display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ display: "inline-block", transform: `rotate(${t * 360}deg)` }}>⏳</span> Loading...
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 22px", borderRadius: 16, background: "rgba(167,139,250,.1)", border: "2px solid #A78BFA" }}>
                  <span style={{ font: `700 24px ${T.mono}`, color: "#A78BFA" }}>setTimeout(ad, 2000)</span>
                  <span style={{ font: `700 20px ${T.mono}`, color: T.sub }}>⏱️ Running in background</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom badge */}
          <div style={{ marginTop: 32, padding: "14px 34px", borderRadius: 999, background: "rgba(245,158,11,.15)", border: "3px solid #F59E0B", font: `800 28px ${T.font}`, color: "#FACC15", letterSpacing: 1, boxShadow: "0 0 35px rgba(245,158,11,.35)" }}>
            1 THREAD... PHIR BHI NO HANG?! 🤔
          </div>
        </div>
      );
    }

    // ----------------------------------------------------
    // STAGE 2: CALL STACK (LIFO Pillar)
    // ----------------------------------------------------
    case "callStack": {
      const items: string[] = cur.stack ?? [];
      const isPop = cur.pop;
      return (
        <div style={{ width: 840, height: 720, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          {/* Main Tower */}
          <div style={{ width: 560, height: 600, borderRadius: 28, ...T.glass, border: `3.5px solid ${T.accent}`, boxShadow: `0 24px 60px rgba(0,0,0,.6), 0 0 40px rgba(${T.accentRgb},.25)`, position: "relative", padding: "30px 28px", display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 18 }}>
            {/* Header */}
            <div style={{ position: "absolute", left: 0, right: 0, top: 24, display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ font: `900 36px ${T.font}`, color: T.text, letterSpacing: 2 }}>CALL STACK</div>
              <div style={{ font: `800 20px ${T.mono}`, color: T.accent, letterSpacing: 3, marginTop: 4 }}>1 THREAD · LIFO</div>
            </div>

            {/* Stack Frames (Bottom to Top) */}
            {items.map((fn, i) => {
              const isTop = i === items.length - 1;
              const enter = isTop && !isPop ? spring({ frame: Math.round(since * fps), fps, config: { damping: 14 } }) : 1;
              const exit = isTop && isPop ? interpolate(since, [0, 0.4], [1, 0], clamp) : 1;
              const exitY = isTop && isPop ? interpolate(since, [0, 0.4], [0, -60], clamp) : 0;
              return (
                <div
                  key={fn}
                  style={{
                    height: 94,
                    borderRadius: 20,
                    background: isTop ? `linear-gradient(135deg, rgba(${T.accentRgb},.35), rgba(15,23,42,.95))` : "rgba(15,23,42,.85)",
                    border: `3px solid ${isTop ? T.accent : T.line}`,
                    boxShadow: isTop ? `0 10px 30px rgba(0,0,0,.5), 0 0 25px rgba(${T.accentRgb},.4)` : "none",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "0 28px",
                    font: `800 34px ${T.mono}`,
                    color: isTop ? "#FFFFFF" : T.sub,
                    opacity: enter * exit,
                    transform: `translateY(${exitY}px) scale(${0.9 + 0.1 * enter})`,
                  }}
                >
                  <span>{fn}</span>
                  <span style={{ font: `700 20px ${T.label}`, color: isTop ? T.accent : T.muted, background: "rgba(0,0,0,.4)", padding: "4px 14px", borderRadius: 999 }}>
                    {isTop ? "EXECUTING" : "WAITING"}
                  </span>
                </div>
              );
            })}

            {/* Empty State */}
            {!items.length && (
              <div style={{ height: 120, borderRadius: 20, border: `3px dashed ${T.ok}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, background: "rgba(74,222,128,.08)", boxShadow: "0 0 30px rgba(74,222,128,.2)" }}>
                <div style={{ font: `900 36px ${T.font}`, color: T.ok, letterSpacing: 2 }}>STACK EMPTY ✓</div>
                <div style={{ font: `700 20px ${T.mono}`, color: T.sub }}>READY FOR WORK</div>
              </div>
            )}
          </div>

          {/* Bottom tag */}
          <div style={{ marginTop: 24, font: `800 24px ${T.mono}`, color: T.muted, letterSpacing: 2 }}>
            LAST IN, FIRST OUT (LIFO)
          </div>
        </div>
      );
    }

    // ----------------------------------------------------
    // STAGE 3: THE FREEZE (Heavy loop locks stack)
    // ----------------------------------------------------
    case "freeze": {
      const alertEnter = spring({ frame: Math.round((since - 0.4) * fps), fps, config: { damping: 13 } });
      return (
        <div style={{ width: 840, height: 720, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "relative" }}>
          {/* Call Stack Tower (Danger Red) */}
          <div style={{ width: 560, height: 600, borderRadius: 28, ...T.glass, border: "4px solid #F43F5E", boxShadow: `0 24px 60px rgba(0,0,0,.8), 0 0 ${35 + 25 * pulse}px rgba(244,63,94,.6)`, position: "relative", padding: "30px 28px", display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 24, display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ font: `900 36px ${T.font}`, color: "#F43F5E", letterSpacing: 2 }}>CALL STACK</div>
              <div style={{ font: `800 20px ${T.mono}`, color: "#FFA1AD", letterSpacing: 3, marginTop: 4 }}>⚠️ THREAD BLOCKED</div>
            </div>

            {/* Heavy Task Block */}
            <div style={{ height: 160, borderRadius: 22, background: "linear-gradient(135deg, rgba(244,63,94,.45), rgba(15,23,42,.95))", border: "3.5px solid #F43F5E", boxShadow: `0 0 ${25 + 20 * pulse}px rgba(244,63,94,.7)`, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 28px", gap: 8 }}>
              <div style={{ font: `900 38px ${T.mono}`, color: "#FFFFFF" }}>heavyLoop()</div>
              <div style={{ font: `700 22px ${T.mono}`, color: "#FFA1AD" }}>while (i &lt; 5,000,000,000) i++;</div>
              <div style={{ font: `800 18px ${T.label}`, color: "#F43F5E", letterSpacing: 2 }}>TAKES 10+ SECONDS</div>
            </div>
          </div>

          {/* Chrome "Page Unresponsive" Modal Dialog Overlay */}
          {since >= 0.4 && (
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(11,18,32,.75)", backdropFilter: "blur(8px)", opacity: alertEnter, transform: `scale(${0.85 + 0.15 * alertEnter})`, zIndex: 20 }}>
              <div style={{ width: 620, borderRadius: 26, background: "rgba(15,23,42,.98)", border: "3.5px solid #F43F5E", boxShadow: "0 30px 70px rgba(0,0,0,.9), 0 0 50px rgba(244,63,94,.65)", padding: "34px 38px", display: "flex", flexDirection: "column", gap: 20 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <span style={{ fontSize: 44 }}>⚠️</span>
                  <div style={{ font: `900 36px ${T.font}`, color: "#FFFFFF" }}>Page Unresponsive</div>
                </div>
                <div style={{ font: `600 24px/1.4 ${T.font}`, color: T.sub }}>
                  The page isn't responding. You can wait for it to become responsive or exit the page.
                </div>
                <div style={{ display: "flex", justifyContent: "flex-end", gap: 16, marginTop: 10 }}>
                  <div style={{ padding: "12px 28px", borderRadius: 14, background: "rgba(255,255,255,.1)", font: `700 22px ${T.font}`, color: T.text }}>Wait</div>
                  <div style={{ padding: "12px 32px", borderRadius: 14, background: "#F43F5E", font: `800 22px ${T.font}`, color: "#FFFFFF", boxShadow: "0 0 25px rgba(244,63,94,.6)" }}>Exit Page</div>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }

    // ----------------------------------------------------
    // STAGE 4: WEB APIs (The Handoff)
    // ----------------------------------------------------
    case "webApis": {
      const handedOff = t >= at + 0.8;
      const moveK = interpolate(t, [at + 0.3, at + 0.8], [0, 1], clamp);
      return (
        <div style={{ width: 840, height: 720, display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative" }}>
          {/* Left Chamber: JS Call Stack */}
          <div style={{ width: 380, height: 600, borderRadius: 28, ...T.glass, border: `3px solid ${T.accent}`, display: "flex", flexDirection: "column", padding: "26px 20px", position: "relative" }}>
            <div style={{ textAlign: "center", marginBottom: 24 }}>
              <div style={{ font: `900 32px ${T.font}`, color: T.text }}>CALL STACK</div>
              <div style={{ font: `700 18px ${T.mono}`, color: T.accent, marginTop: 2 }}>JS ENGINE (1 THREAD)</div>
            </div>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
              {handedOff ? (
                <div style={{ padding: "20px 24px", borderRadius: 18, border: `2.5px dashed ${T.ok}`, background: "rgba(74,222,128,.1)", textAlign: "center" }}>
                  <div style={{ font: `900 30px ${T.font}`, color: T.ok }}>FREE & EMPTY ✓</div>
                  <div style={{ font: `700 18px ${T.mono}`, color: T.sub, marginTop: 4 }}>CONTINUES EXECUTION</div>
                </div>
              ) : (
                <div style={{ width: "90%", height: 86, borderRadius: 18, background: "rgba(56,189,248,.25)", border: "3px solid #38BDF8", display: "flex", alignItems: "center", justifyContent: "center", font: `800 26px ${T.mono}`, color: "#FFF" }}>
                  setTimeout(..., 2s)
                </div>
              )}
            </div>
          </div>

          {/* Transfer Arrow (Animated) */}
          <div style={{ position: "absolute", left: 380, width: 80, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", zIndex: 10 }}>
            <div style={{ font: `900 48px ${T.font}`, color: "#38BDF8", transform: `translateX(${(moveK - 0.5) * 40}px)`, filter: "drop-shadow(0 0 16px #38BDF8)" }}>
              ➔
            </div>
            <div style={{ font: `800 16px ${T.mono}`, color: "#38BDF8", letterSpacing: 1, whiteSpace: "nowrap" }}>HANDOFF</div>
          </div>

          {/* Right Chamber: Browser Web APIs */}
          <div style={{ width: 380, height: 600, borderRadius: 28, ...T.glass, border: "3px solid #38BDF8", display: "flex", flexDirection: "column", padding: "26px 20px", boxShadow: "0 0 35px rgba(56,189,248,.25)" }}>
            <div style={{ textAlign: "center", marginBottom: 24 }}>
              <div style={{ font: `900 32px ${T.font}`, color: "#38BDF8" }}>WEB APIs</div>
              <div style={{ font: `700 18px ${T.mono}`, color: T.sub, marginTop: 2 }}>BROWSER (MULTI-THREAD)</div>
            </div>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 16 }}>
              {/* Active Timer Box */}
              <div style={{ padding: "20px 20px", borderRadius: 18, background: handedOff ? "rgba(56,189,248,.2)" : "rgba(15,23,42,.6)", border: `2.5px solid ${handedOff ? "#38BDF8" : T.line}`, display: "flex", alignItems: "center", gap: 14 }}>
                <span style={{ fontSize: 36, display: "inline-block", transform: handedOff ? `rotate(${t * 180}deg)` : "none" }}>⏱️</span>
                <div>
                  <div style={{ font: `800 26px ${T.mono}`, color: "#FFF" }}>Timer 2000ms</div>
                  <div style={{ font: `700 18px ${T.mono}`, color: "#38BDF8", marginTop: 2 }}>{handedOff ? "COUNTING DOWN..." : "WAITING"}</div>
                </div>
              </div>
              {/* Other Web APIs list */}
              <div style={{ padding: "14px 18px", borderRadius: 14, background: "rgba(15,23,42,.6)", border: `1px solid ${T.line}`, font: `700 20px ${T.mono}`, color: T.muted }}>
                🌐 fetch() / Network
              </div>
              <div style={{ padding: "14px 18px", borderRadius: 14, background: "rgba(15,23,42,.6)", border: `1px solid ${T.line}`, font: `700 20px ${T.mono}`, color: T.muted }}>
                🖱️ DOM Event Listeners
              </div>
            </div>
          </div>
        </div>
      );
    }

    // ----------------------------------------------------
    // STAGE 5: THE QUEUE (Callback line)
    // ----------------------------------------------------
    case "queue": {
      const inQueue = t >= at + 0.6;
      return (
        <div style={{ width: 840, height: 720, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", padding: "20px 0" }}>
          {/* Top: Browser Web API Timer Done */}
          <div style={{ width: 720, padding: "24px 30px", borderRadius: 24, ...T.glass, border: "3px solid #38BDF8", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <span style={{ fontSize: 40 }}>⏱️</span>
              <div>
                <div style={{ font: `900 32px ${T.font}`, color: "#FFFFFF" }}>Browser Web API</div>
                <div style={{ font: `700 20px ${T.mono}`, color: "#38BDF8" }}>Timer 2000ms Finished!</div>
              </div>
            </div>
            <div style={{ padding: "10px 22px", borderRadius: 999, background: "#4ADE80", font: `900 22px ${T.font}`, color: "#000" }}>DONE ✓</div>
          </div>

          {/* Falling Action Indicator */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
            <span style={{ font: `900 38px ${T.font}`, color: "#A78BFA", filter: "drop-shadow(0 0 12px #A78BFA)" }}>⬇</span>
            <span style={{ font: `800 18px ${T.mono}`, color: "#A78BFA", letterSpacing: 2 }}>CALLBACK ENTERS QUEUE</span>
          </div>

          {/* Bottom: Callback Queue Track */}
          <div style={{ width: 760, padding: "30px 28px", borderRadius: 28, ...T.glass, border: "3.5px solid #A78BFA", boxShadow: "0 20px 50px rgba(0,0,0,.6), 0 0 35px rgba(167,139,250,.35)", display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ font: `900 32px ${T.font}`, color: "#A78BFA" }}>CALLBACK QUEUE</div>
              <div style={{ font: `800 18px ${T.mono}`, color: T.sub, letterSpacing: 1.5 }}>FIRST IN, FIRST OUT (FIFO)</div>
            </div>

            <div style={{ display: "flex", gap: 16 }}>
              {inQueue && (
                <div style={{ flex: 1, height: 80, borderRadius: 16, background: "linear-gradient(135deg, rgba(167,139,250,.35), rgba(15,23,42,.95))", border: "2.5px solid #A78BFA", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 22px", font: `800 26px ${T.mono}`, color: "#FFF", boxShadow: "0 0 25px rgba(167,139,250,.5)" }}>
                  <span>() =&gt; console.log("B")</span>
                  <span style={{ font: `700 16px ${T.label}`, color: "#A78BFA", background: "rgba(0,0,0,.4)", padding: "4px 12px", borderRadius: 999 }}>SLOT #1</span>
                </div>
              )}
              <div style={{ width: 140, height: 80, borderRadius: 16, border: `2px dashed ${T.line}`, display: "flex", alignItems: "center", justifyContent: "center", font: `700 20px ${T.mono}`, color: T.muted }}>
                SLOT #2
              </div>
            </div>
          </div>

          {/* Bottom tag */}
          <div style={{ font: `800 22px ${T.mono}`, color: "#FACC15", letterSpacing: 1 }}>
            CANNOT JUMP DIRECTLY TO STACK — MUST WAIT!
          </div>
        </div>
      );
    }

    // ----------------------------------------------------
    // STAGE 6: THE EVENT LOOP (Bridge & Conductor)
    // ----------------------------------------------------
    case "loopBridge": {
      const moved = t >= at + 1.0;
      return (
        <div style={{ width: 840, height: 720, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", position: "relative" }}>
          {/* Top: Call Stack */}
          <div style={{ width: 720, padding: "20px 28px", borderRadius: 22, ...T.glass, border: `3px solid ${moved ? T.accent : T.ok}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <div style={{ font: `900 28px ${T.font}`, color: T.text }}>CALL STACK</div>
              <div style={{ font: `700 18px ${T.mono}`, color: moved ? T.accent : T.ok }}>{moved ? "EXECUTING CALLBACK!" : "EMPTY ✓"}</div>
            </div>
            {moved ? (
              <div style={{ padding: "10px 24px", borderRadius: 14, background: T.accentFill, font: `800 22px ${T.mono}`, color: "#000" }}>
                () =&gt; console.log("B")
              </div>
            ) : (
              <div style={{ padding: "8px 20px", borderRadius: 999, background: "#4ADE80", font: `900 20px ${T.font}`, color: "#000" }}>
                FREE ✓
              </div>
            )}
          </div>

          {/* Center: The Event Loop Glowing Ring */}
          <div style={{ position: "relative", width: 260, height: 260, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="260" height="260" viewBox="0 0 200 200" style={{ position: "absolute", inset: 0, transform: `rotate(${t * 300}deg)` }}>
              <circle cx="100" cy="100" r="80" fill="none" stroke="rgba(245,158,11,.2)" strokeWidth="16" />
              <circle cx="100" cy="100" r="80" fill="none" stroke="#F59E0B" strokeWidth="6" strokeDasharray="16 20" style={{ filter: "drop-shadow(0 0 16px #F59E0B)" }} />
              <path d="M100 20 L115 35 L85 35 Z" fill="#F59E0B" />
            </svg>
            <div style={{ textAlign: "center", zIndex: 5 }}>
              <div style={{ font: `900 32px ${T.font}`, color: "#FFFFFF" }}>EVENT</div>
              <div style={{ font: `900 32px ${T.font}`, color: "#FACC15", marginTop: -6 }}>LOOP</div>
              <div style={{ font: `800 14px ${T.mono}`, color: "#38BDF8", marginTop: 2, letterSpacing: 1.5 }}>THE BRIDGE</div>
            </div>
          </div>

          {/* Bottom: Callback Queue */}
          <div style={{ width: 720, padding: "20px 28px", borderRadius: 22, ...T.glass, border: "3px solid #A78BFA", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <div style={{ font: `900 28px ${T.font}`, color: "#A78BFA" }}>CALLBACK QUEUE</div>
              <div style={{ font: `700 18px ${T.mono}`, color: T.sub }}>{moved ? "Queue drained" : "1 Item waiting"}</div>
            </div>
            {!moved && (
              <div style={{ padding: "10px 24px", borderRadius: 14, background: "rgba(167,139,250,.25)", border: "2px solid #A78BFA", font: `800 22px ${T.mono}`, color: "#FFF" }}>
                () =&gt; console.log("B")
              </div>
            )}
          </div>
        </div>
      );
    }

    // ----------------------------------------------------
    // STAGE 7: 3-LINE CODE PROOF (1, 3, 2 Output)
    // ----------------------------------------------------
    case "codeProof": {
      const step1 = t >= at + 0.4;
      const step2 = t >= at + 1.2;
      const step3 = t >= at + 2.0;
      return (
        <div style={{ width: 840, height: 720, display: "flex", flexDirection: "column", gap: 20 }}>
          {/* Code Card */}
          <div style={{ borderRadius: 22, ...T.glass, border: `2.5px solid ${T.line}`, overflow: "hidden" }}>
            <div style={{ height: 46, background: "rgba(15,23,42,.9)", display: "flex", alignItems: "center", padding: "0 20px", font: `700 18px ${T.mono}`, color: T.muted }}>
              puzzle.js
            </div>
            <div style={{ padding: "22px 24px", display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ font: `700 30px ${T.mono}`, color: step1 ? T.accent : T.text, background: step1 && !step2 ? "rgba(245,158,11,.15)" : undefined, padding: "4px 10px", borderRadius: 8 }}>
                <span style={{ color: T.muted, marginRight: 16 }}>1</span>console.log("1");
              </div>
              <div style={{ font: `700 30px ${T.mono}`, color: "#A78BFA", background: step2 && !step3 ? "rgba(167,139,250,.15)" : undefined, padding: "4px 10px", borderRadius: 8 }}>
                <span style={{ color: T.muted, marginRight: 16 }}>2</span>setTimeout(() =&gt; console.log("2"), 0);
              </div>
              <div style={{ font: `700 30px ${T.mono}`, color: step2 ? T.accent : T.text, background: step2 && !step3 ? "rgba(245,158,11,.15)" : undefined, padding: "4px 10px", borderRadius: 8 }}>
                <span style={{ color: T.muted, marginRight: 16 }}>3</span>console.log("3");
              </div>
            </div>
          </div>

          {/* Live Terminal Output */}
          <div style={{ borderRadius: 22, background: "rgba(11,18,32,.95)", border: `2.5px solid ${T.accent}`, padding: "24px 28px", boxShadow: "0 0 35px rgba(245,158,11,.25)" }}>
            <div style={{ font: `800 20px ${T.mono}`, color: T.muted, marginBottom: 12 }}>CONSOLE OUTPUT:</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {step1 && (
                <div style={{ font: `800 36px ${T.mono}`, color: "#4ADE80", display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ color: T.muted }}>›</span> 1 <span style={{ font: `700 18px ${T.label}`, color: T.muted }}>(Sync · Instant)</span>
                </div>
              )}
              {step2 && (
                <div style={{ font: `800 36px ${T.mono}`, color: "#4ADE80", display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ color: T.muted }}>›</span> 3 <span style={{ font: `700 18px ${T.label}`, color: T.muted }}>(Sync · Next)</span>
                </div>
              )}
              {step3 && (
                <div style={{ font: `800 36px ${T.mono}`, color: "#FACC15", display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ color: T.muted }}>›</span> 2 <span style={{ font: `700 18px ${T.label}`, color: "#FACC15", background: "rgba(245,158,11,.2)", padding: "2px 10px", borderRadius: 999 }}>0ms still waits in Queue!</span>
                </div>
              )}
            </div>
          </div>

          {/* Result Banner */}
          {step3 && (
            <div style={{ padding: "16px 28px", borderRadius: 16, background: "rgba(245,158,11,.15)", border: "2.5px solid #F59E0B", textAlign: "center", font: `900 32px ${T.font}`, color: "#FFFFFF" }}>
              RESULT: <span style={{ color: "#FACC15" }}>1 ➔ 3 ➔ 2</span>
            </div>
          )}
        </div>
      );
    }

    // ----------------------------------------------------
    // STAGE 8: TAKEAWAY (The Complete Formula)
    // ----------------------------------------------------
    case "takeaway": {
      return (
        <div style={{ width: 840, height: 720, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24 }}>
          {/* Formula Cards */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14, width: 720 }}>
            <div style={{ padding: "20px 28px", borderRadius: 20, ...T.glass, border: `2.5px solid ${T.accent}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ font: `900 30px ${T.font}`, color: "#FFF" }}>1. JS ENGINE</span>
              <span style={{ font: `800 20px ${T.mono}`, color: T.accent }}>1 Call Stack · Single Thread</span>
            </div>
            <div style={{ textAlign: "center", font: `900 28px ${T.font}`, color: T.muted }}>+</div>
            <div style={{ padding: "20px 28px", borderRadius: 20, ...T.glass, border: "2.5px solid #38BDF8", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ font: `900 30px ${T.font}`, color: "#FFF" }}>2. BROWSER APIs</span>
              <span style={{ font: `800 20px ${T.mono}`, color: "#38BDF8" }}>Timers · Network · Background</span>
            </div>
            <div style={{ textAlign: "center", font: `900 28px ${T.font}`, color: T.muted }}>+</div>
            <div style={{ padding: "20px 28px", borderRadius: 20, ...T.glass, border: "2.5px solid #A78BFA", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ font: `900 30px ${T.font}`, color: "#FFF" }}>3. EVENT LOOP</span>
              <span style={{ font: `800 20px ${T.mono}`, color: "#A78BFA" }}>The Bridge to Call Stack</span>
            </div>
          </div>

          {/* Golden Rule Pill */}
          <div style={{ padding: "18px 36px", borderRadius: 24, background: "rgba(244,63,94,.18)", border: "3.5px solid #F43F5E", font: `900 32px ${T.font}`, color: "#FFFFFF", boxShadow: "0 0 35px rgba(244,63,94,.4)", textAlign: "center" }}>
            RULE: NEVER BLOCK THE STACK! 🚫
          </div>
        </div>
      );
    }
  }
};
