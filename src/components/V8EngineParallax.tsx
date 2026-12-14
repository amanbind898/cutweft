import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme as T } from "../theme";
import { clamp } from "../anim";

/**
 * 2.5D Parallax Zoom & Deep Dive into Chrome's V8 Engine.
 * 16:9 Widescreen (1920x1080), 18 seconds (540 frames @ 30fps).
 *
 * Sequence:
 * 1. 0s - 3s (f0-f90): Browser Mock & Like Button (41 -> 42 click)
 * 2. 3s - 6s (f90-f180): Camera plunges into the button, window flies apart (2.5D push-in)
 * 3. 6s - 10.5s (f180-f315): Inside V8 — Lexer & AST (Abstract Syntax Tree) Graph
 * 4. 10.5s - 15s (f315-f450): Execution Chamber — Ignition (Bytecode) -> TurboFan (Machine Code)
 * 5. 15s - 18s (f450-f540): Full System Architecture Overview & CPU execution
 */

export const V8EngineParallax: React.FC<{ phase?: "all" | "ast" | "jit" }> = ({ phase = "all" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // ==========================================
  // CAMERA TIMELINE & 2.5D TRAVEL
  // ==========================================

  // Dive into button: f80 - f160
  const diveProgress =
    phase === "ast" || phase === "jit"
      ? 1
      : interpolate(frame, [80, 160], [0, 1], {
          ...clamp,
          easing: Easing.bezier(0.4, 0, 0.2, 1),
        });

  // Pan to AST: f150 - f210
  const astEnter =
    phase === "ast"
      ? 1
      : phase === "jit"
      ? 0
      : interpolate(frame, [150, 200], [0, 1], {
          ...clamp,
          easing: Easing.out(Easing.cubic),
        });

  // Pan from AST to JIT Engine: f300 - f360
  const panToJit =
    phase === "jit"
      ? 1
      : phase === "ast"
      ? 0
      : interpolate(frame, [300, 360], [0, 1], {
          ...clamp,
          easing: Easing.inOut(Easing.cubic),
        });

  // Zoom out to wide architecture view: f440 - f500
  const wideZoom =
    phase === "ast" || phase === "jit"
      ? 0
      : interpolate(frame, [440, 500], [0, 1], {
          ...clamp,
          easing: Easing.inOut(Easing.cubic),
        });

  // Stage visibility guards
  const showBrowser = phase === "all" ? frame < 160 : false;
  const showAst = phase === "ast" || (phase === "all" && frame >= 130 && panToJit < 1);
  const showJit = phase === "jit" || (phase === "all" && frame >= 290);

  // Global 3D camera pan & subtle parallax tilt
  const camRotX =
    phase === "ast"
      ? Math.sin(t * 0.4) * 2 - 2
      : phase === "jit"
      ? Math.sin(t * 0.4) * 2 + 1
      : Math.sin(t * 0.4) * 2.5 - diveProgress * 4 + panToJit * 3;

  const camRotY =
    phase === "ast"
      ? Math.cos(t * 0.3) * 2.5
      : phase === "jit"
      ? Math.cos(t * 0.3) * 2 - 4
      : Math.cos(t * 0.3) * 3 - panToJit * 6 + wideZoom * 4;

  // Like button click interaction at frame 45 (1.5s)
  const clickFrame = 45;
  const isClicked = frame >= clickFrame;
  const clickSince = (frame - clickFrame) / fps;
  const clickSquish = isClicked
    ? 1 - 0.12 * Math.exp(-clickSince * 10) * Math.cos(clickSince * 35)
    : 1;

  // Particle shockwave on click
  const shockRadius = isClicked
    ? interpolate(clickSince, [0, 0.8], [0, 280], {
        ...clamp,
        easing: Easing.out(Easing.cubic),
      })
    : 0;
  const shockOpacity = isClicked
    ? interpolate(clickSince, [0, 0.15, 0.8], [0, 0.7, 0], clamp)
    : 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#070B14",
        overflow: "hidden",
        perspective: 1200,
        fontFamily: T.font,
        color: T.text,
      }}
    >
      {/* ==================================================== */}
      {/* LAYER 0: CYBER BACKGROUND GRID & AMBIENT NEON GLOWS */}
      {/* ==================================================== */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(34,211,238,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.05) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
          transform: `translate(${(t * 12) % 60}px, ${(t * 18) % 60}px) scale(${
            1 + diveProgress * 0.4 - wideZoom * 0.2
          })`,
          opacity: 0.85,
        }}
      />

      {/* Ambient glowing orbs (using pure radial gradients for optimal rendering performance) */}
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 900,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(34,211,238,0.18) 0%, transparent 70%)",
          left: 100 + Math.sin(t * 0.5) * 120,
          top: 50 + Math.cos(t * 0.4) * 80,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 800,
          height: 800,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(236,72,153,0.15) 0%, transparent 70%)",
          right: -100 - panToJit * 200,
          bottom: -100,
          pointerEvents: "none",
        }}
      />

      {/* Cinematic Telemetry Overlay at corners */}
      <div
        style={{
          position: "absolute",
          top: 36,
          left: 48,
          font: `700 18px ${T.mono}`,
          color: T.muted,
          letterSpacing: 2,
          display: "flex",
          alignItems: "center",
          gap: 12,
          zIndex: 100,
        }}
      >
        <span
          style={{
            display: "inline-block",
            width: 10,
            height: 10,
            borderRadius: "50%",
            backgroundColor: T.ok,
            boxShadow: `0 0 10px ${T.ok}`,
          }}
        />
        <span>V8 EXECUTION ENGINE · 16:9 DEEP DIVE</span>
      </div>

      <div
        style={{
          position: "absolute",
          top: 36,
          right: 48,
          font: `700 18px ${T.mono}`,
          color: T.accent,
          letterSpacing: 2,
          zIndex: 100,
        }}
      >
        {diveProgress < 0.8
          ? "STAGE: BROWSER DOM"
          : panToJit < 0.6
          ? "STAGE: AST PARSER"
          : wideZoom < 0.7
          ? "STAGE: JIT COMPILATION (TURBOFAN)"
          : "STAGE: FULL V8 PIPELINE"}
      </div>

      {/* ==================================================== */}
      {/* 3D PARALLAX WORLD CONTAINER                          */}
      {/* ==================================================== */}
      <AbsoluteFill
        style={{
          transformStyle: "preserve-3d",
          transform: `rotateX(${camRotX}deg) rotateY(${camRotY}deg)`,
          transition: "transform 0.1s ease-out",
        }}
      >
        {/* ==================================================== */}
        {/* PHASE 1: BROWSER WINDOW & LIKE BUTTON (f0 - f180)    */}
        {/* ==================================================== */}
        {diveProgress < 1 && (
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: 1240,
              height: 720,
              marginLeft: -620,
              marginTop: -360,
              borderRadius: 24,
              overflow: "hidden",
              border: `2px solid rgba(56,189,248,0.25)`,
              boxShadow: "0 30px 100px rgba(0,0,0,0.85), 0 0 80px rgba(34,211,238,0.12)",
              backgroundColor: "#0F172A",
              transformStyle: "preserve-3d",
              transform: `scale(${1 + diveProgress * 5.2}) translateZ(${diveProgress * 800}px)`,
              opacity: 1 - diveProgress * 1.05,
            }}
          >
            {/* Browser Header / Tabs */}
            <div
              style={{
                height: 64,
                backgroundColor: "#1E293B",
                display: "flex",
                alignItems: "center",
                padding: "0 24px",
                gap: 16,
                borderBottom: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              {/* Window Controls */}
              <div style={{ display: "flex", gap: 10 }}>
                {["#EF4444", "#F59E0B", "#10B981"].map((c, i) => (
                  <div key={i} style={{ width: 14, height: 14, borderRadius: "50%", backgroundColor: c }} />
                ))}
              </div>

              {/* URL Bar */}
              <div
                style={{
                  flex: 1,
                  maxWidth: 580,
                  height: 38,
                  backgroundColor: "#0F172A",
                  borderRadius: 12,
                  display: "flex",
                  alignItems: "center",
                  padding: "0 16px",
                  gap: 10,
                  font: `600 16px ${T.mono}`,
                  color: T.sub,
                  border: "1px solid rgba(255,255,255,0.06)",
                }}
              >
                <span style={{ color: T.ok }}>🔒</span>
                <span>https://example.com/article</span>
              </div>
            </div>

            {/* Browser Page Body */}
            <div
              style={{
                height: "calc(100% - 64px)",
                backgroundColor: "#0B1120",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
              }}
            >
              <div style={{ font: `700 24px ${T.mono}`, color: T.muted, marginBottom: 28, letterSpacing: 2 }}>
                CLIENT-SIDE INTERACTION
              </div>

              {/* Shockwave Ring */}
              {isClicked && (
                <div
                  style={{
                    position: "absolute",
                    width: shockRadius * 2,
                    height: shockRadius * 2,
                    borderRadius: "50%",
                    border: `4px solid #F43F5E`,
                    opacity: shockOpacity,
                    boxShadow: "0 0 30px #F43F5E",
                    pointerEvents: "none",
                  }}
                />
              )}

              {/* THE LIKE BUTTON */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 20,
                  padding: "22px 52px",
                  borderRadius: 999,
                  background: "linear-gradient(135deg, #F43F5E 0%, #BE123C 100%)",
                  boxShadow: "0 20px 60px rgba(244,63,94,0.45), inset 0 2px 0 rgba(255,255,255,0.3)",
                  cursor: "pointer",
                  transform: `scale(${clickSquish})`,
                  position: "relative",
                  zIndex: 2,
                }}
              >
                {/* Heart Icon SVG */}
                <svg width="56" height="56" viewBox="0 0 24 24" fill="#FFFFFF">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>

                <span style={{ font: `900 60px ${T.font}`, color: "#FFFFFF", letterSpacing: -1 }}>
                  {isClicked ? "42" : "41"}
                </span>
              </div>

              {/* Source code banner */}
              <div
                style={{
                  marginTop: 40,
                  padding: "12px 28px",
                  borderRadius: 14,
                  backgroundColor: "rgba(15,23,42,0.8)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  font: `700 22px ${T.mono}`,
                  color: "#38BDF8",
                }}
              >
                button.onclick = () =&gt; likes++
              </div>
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* PHASE 2: PARSER & AST (ABSTRACT SYNTAX TREE) GRAPH   */}
        {/* Visible from f140 - f360                             */}
        {/* ==================================================== */}
        {showAst && (
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: 1500,
              height: 800,
              marginLeft: -750,
              marginTop: -400,
              transformStyle: "preserve-3d",
              transform: `translateX(${-panToJit * 1400}px) translateZ(${
                (1 - astEnter) * -400 + panToJit * 200
              }px) scale(${astEnter})`,
              opacity: astEnter * (1 - panToJit * 1.1),
            }}
          >
            {/* Header Tag */}
            <div style={{ textAlign: "center", marginBottom: 30 }}>
              <div style={{ font: `800 24px ${T.mono}`, color: T.accent, letterSpacing: 4 }}>
                CHROME V8 PIPELINE · STEP 1
              </div>
              <div style={{ font: `900 48px ${T.font}`, color: "#FFFFFF", marginTop: 6 }}>
                Lexical Analysis &amp; Abstract Syntax Tree (AST)
              </div>
            </div>

            {/* AST Diagram Grid */}
            <div
              style={{
                position: "relative",
                width: 1400,
                height: 580,
                margin: "0 auto",
                borderRadius: 28,
                backgroundColor: "rgba(17,28,51,0.92)",
                border: "2px solid rgba(34,211,238,0.3)",
                boxShadow: "0 25px 70px rgba(0,0,0,0.8)",
                padding: 40,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              {/* SVG Connecting Branches */}
              <svg
                width="1400"
                height="580"
                style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}
              >
                {/* Root -> ExpressionStatement */}
                <line x1="700" y1="120" x2="700" y2="210" stroke={T.accent} strokeWidth="3" strokeDasharray="6 6" />
                {/* ExpressionStatement -> UpdateExpression */}
                <line x1="700" y1="270" x2="700" y2="350" stroke={T.accent} strokeWidth="3" />
                {/* UpdateExpression -> Identifier & Operator */}
                <line x1="640" y1="410" x2="480" y2="480" stroke="#38BDF8" strokeWidth="3" />
                <line x1="760" y1="410" x2="920" y2="480" stroke="#F43F5E" strokeWidth="3" />
              </svg>

              {/* Node 1: Program Root */}
              <div
                style={{
                  padding: "14px 38px",
                  borderRadius: 16,
                  background: "linear-gradient(135deg, #1E293B, #0F172A)",
                  border: `2px solid ${T.accent}`,
                  boxShadow: `0 0 25px rgba(34,211,238,0.35)`,
                  font: `800 24px ${T.mono}`,
                  color: "#FFFFFF",
                  zIndex: 2,
                }}
              >
                Program (Root)
              </div>

              {/* Node 2: ExpressionStatement */}
              <div
                style={{
                  marginTop: 48,
                  padding: "12px 34px",
                  borderRadius: 14,
                  background: "rgba(30,41,59,0.9)",
                  border: "1px solid rgba(255,255,255,0.2)",
                  font: `700 22px ${T.mono}`,
                  color: T.sub,
                  zIndex: 2,
                }}
              >
                ExpressionStatement
              </div>

              {/* Node 3: UpdateExpression */}
              <div
                style={{
                  marginTop: 40,
                  padding: "14px 44px",
                  borderRadius: 16,
                  background: "rgba(15,23,42,0.95)",
                  border: `2px solid #38BDF8`,
                  boxShadow: "0 0 30px rgba(56,189,248,0.3)",
                  font: `800 26px ${T.mono}`,
                  color: "#38BDF8",
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  zIndex: 2,
                }}
              >
                <span>UpdateExpression</span>
                <span style={{ fontSize: 18, color: T.muted }}>[operator: "++", prefix: false]</span>
              </div>

              {/* Leaf Nodes Row */}
              <div
                style={{
                  marginTop: 40,
                  width: 900,
                  display: "flex",
                  justifyContent: "space-between",
                  zIndex: 2,
                }}
              >
                {/* Identifier Node */}
                <div
                  style={{
                    padding: "16px 36px",
                    borderRadius: 16,
                    background: "rgba(16,185,129,0.15)",
                    border: `2px solid ${T.ok}`,
                    boxShadow: "0 0 25px rgba(16,185,129,0.3)",
                    font: `800 24px ${T.mono}`,
                    color: T.ok,
                  }}
                >
                  <div>Identifier</div>
                  <div style={{ fontSize: 20, color: "#FFFFFF", marginTop: 4 }}>name: "likes"</div>
                </div>

                {/* Operator Node */}
                <div
                  style={{
                    padding: "16px 36px",
                    borderRadius: 16,
                    background: "rgba(244,63,94,0.15)",
                    border: `2px solid ${T.danger}`,
                    boxShadow: "0 0 25px rgba(244,63,94,0.3)",
                    font: `800 24px ${T.mono}`,
                    color: T.danger,
                  }}
                >
                  <div>Operator</div>
                  <div style={{ fontSize: 22, color: "#FFFFFF", marginTop: 4 }}>"++" (increment)</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* PHASE 3: EXECUTION CHAMBER — IGNITION & TURBOFAN     */}
        {/* Visible from f300+                                   */}
        {/* ==================================================== */}
        {showJit && (
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: 1600,
              height: 840,
              marginLeft: -800,
              marginTop: -420,
              transformStyle: "preserve-3d",
              transform: `translateX(${(1 - panToJit) * 1200 - wideZoom * 400}px) scale(${
                panToJit * (1 - wideZoom * 0.25)
              })`,
              opacity: panToJit,
            }}
          >
            {/* Stage Title */}
            <div style={{ textAlign: "center", marginBottom: 28 }}>
              <div style={{ font: `800 24px ${T.mono}`, color: T.warn, letterSpacing: 4 }}>
                CHROME V8 PIPELINE · STEP 2 &amp; 3
              </div>
              <div style={{ font: `900 50px ${T.font}`, color: "#FFFFFF", marginTop: 6 }}>
                Just-In-Time (JIT) Execution Engine
              </div>
            </div>

            {/* JIT Pipeline Dual-Chamber Layout */}
            <div style={{ display: "flex", gap: 40, justifyContent: "center" }}>
              {/* CHAMBER 1: IGNITION INTERPRETER */}
              <div
                style={{
                  width: 680,
                  borderRadius: 24,
                  backgroundColor: "rgba(15,23,42,0.95)",
                  border: "2px solid rgba(245,158,11,0.4)",
                  boxShadow: "0 20px 60px rgba(0,0,0,0.8), 0 0 40px rgba(245,158,11,0.15)",
                  padding: 32,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <span style={{ fontSize: 36 }}>⚡</span>
                    <div>
                      <div style={{ font: `800 28px ${T.font}`, color: "#FBBF24" }}>Ignition Interpreter</div>
                      <div style={{ font: `600 16px ${T.mono}`, color: T.muted }}>Instant Startup · Bytecode</div>
                    </div>
                  </div>
                  <span
                    style={{
                      background: "rgba(245,158,11,0.2)",
                      color: "#FBBF24",
                      font: `700 16px ${T.mono}`,
                      padding: "6px 14px",
                      borderRadius: 8,
                    }}
                  >
                    COLD PATH
                  </span>
                </div>

                {/* Bytecode Stream Mock */}
                <div
                  style={{
                    marginTop: 28,
                    backgroundColor: "#070B14",
                    borderRadius: 16,
                    padding: "20px 24px",
                    border: "1px solid rgba(255,255,255,0.08)",
                    font: `700 20px ${T.mono}`,
                    display: "flex",
                    flexDirection: "column",
                    gap: 14,
                  }}
                >
                  <div style={{ color: T.muted }}>// Generated V8 Bytecode</div>
                  <div style={{ color: "#FDE68A" }}>LdaNamedProperty a0, [0]</div>
                  <div style={{ color: "#67E8F9" }}>Inc</div>
                  <div style={{ color: "#FDE68A" }}>StaNamedProperty a0, [0]</div>
                  <div style={{ color: T.ok }}>Return</div>
                </div>

                <div style={{ marginTop: 20, font: `600 18px ${T.font}`, color: T.sub }}>
                  Runs immediately without waiting for compilation.
                </div>
              </div>

              {/* CONNECTOR / PROFILER */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 16,
                }}
              >
                <div
                  style={{
                    width: 70,
                    height: 70,
                    borderRadius: "50%",
                    backgroundColor: "#1E293B",
                    border: "2px solid #EC4899",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 32,
                    boxShadow: "0 0 30px rgba(236,72,153,0.5)",
                  }}
                >
                  🔥
                </div>
                <div style={{ font: `800 16px ${T.mono}`, color: "#EC4899", textAlign: "center", letterSpacing: 1 }}>
                  PROFILER<br />HOT PATH
                </div>
                <div style={{ width: 40, height: 4, backgroundColor: "#EC4899" }} />
              </div>

              {/* CHAMBER 2: TURBOFAN COMPILER */}
              <div
                style={{
                  width: 680,
                  borderRadius: 24,
                  backgroundColor: "rgba(15,23,42,0.95)",
                  border: "2px solid rgba(236,72,153,0.45)",
                  boxShadow: "0 20px 60px rgba(0,0,0,0.8), 0 0 50px rgba(236,72,153,0.2)",
                  padding: 32,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <span style={{ fontSize: 36 }}>🚀</span>
                    <div>
                      <div style={{ font: `800 28px ${T.font}`, color: "#F472B6" }}>TurboFan Compiler</div>
                      <div style={{ font: `600 16px ${T.mono}`, color: T.muted }}>Peak Performance · Machine Code</div>
                    </div>
                  </div>
                  <span
                    style={{
                      background: "rgba(236,72,153,0.2)",
                      color: "#F472B6",
                      font: `700 16px ${T.mono}`,
                      padding: "6px 14px",
                      borderRadius: 8,
                    }}
                  >
                    OPTIMIZED
                  </span>
                </div>

                {/* Machine Code Binary Stream Mock */}
                <div
                  style={{
                    marginTop: 28,
                    backgroundColor: "#070B14",
                    borderRadius: 16,
                    padding: "20px 24px",
                    border: "1px solid rgba(255,255,255,0.08)",
                    font: `700 20px ${T.mono}`,
                    display: "flex",
                    flexDirection: "column",
                    gap: 14,
                  }}
                >
                  <div style={{ color: T.muted }}>// x86-64 Machine Assembly</div>
                  <div style={{ color: "#4ADE80" }}>48 8b 47 18      mov rax, [rdi+0x18]</div>
                  <div style={{ color: "#38BDF8" }}>48 ff c0         inc rax</div>
                  <div style={{ color: "#4ADE80" }}>48 89 47 18      mov [rdi+0x18], rax</div>
                  <div style={{ color: "#A855F7" }}>c3               ret</div>
                </div>

                <div style={{ marginTop: 20, font: `600 18px ${T.font}`, color: T.sub }}>
                  Compiles hot functions directly to CPU native instructions!
                </div>
              </div>
            </div>
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
