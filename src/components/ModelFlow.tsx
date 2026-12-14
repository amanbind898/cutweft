import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type ModelFlowEl = Extract<El, { kind: "modelFlow" }>;

export const ModelFlow: React.FC<{ el: ModelFlowEl; at: number }> = ({ el, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps - at;
  const inferenceAt = el.inferenceAt ?? 6.0;

  const isTraining = t < inferenceAt;

  // --- Phase 1: Training Animation (0 to inferenceAt) ---
  const trainingSamples = [
    { text: "800 sqft → ₹40L", delay: 0.1 },
    { text: "1200 sqft → ₹60L", delay: 0.4 },
    { text: "1500 sqft → ₹75L", delay: 0.7 },
    { text: "2000 sqft → ₹1 Cr", delay: 1.0 },
    { text: "600 sqft → ₹30L", delay: 1.3 },
  ];

  // Model transformed after absorbing samples (around 1.8s)
  const modelFormed = t >= 1.8;
  const formSpring = spring({ frame: Math.round((t - 1.8) * fps), fps, config: { damping: 12, stiffness: 200 } });

  // --- Phase 2: Inference Animation (t >= inferenceAt) ---
  const inferT = Math.max(0, t - inferenceAt);
  const newInputSlide = spring({ frame: Math.round(inferT * fps), fps, config: { damping: 14, stiffness: 180 } });
  const modelHit = inferT >= 0.7;
  const outputSlide = spring({ frame: Math.round((inferT - 0.9) * fps), fps, config: { damping: 12, stiffness: 190 } });

  return (
    <div
      style={{
        width: 880,
        maxWidth: "100%",
        minHeight: 390,
        borderRadius: 36,
        padding: "26px 28px 24px",
        background: "linear-gradient(180deg, #111827 0%, #0B1220 100%)",
        border: `3px solid ${isTraining ? T.line : "rgba(74,222,128,0.5)"}`,
        boxShadow: `0 30px 80px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08)`,
        position: "relative",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      {/* Top Header Badge */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div
          style={{
            font: `700 24px ${T.label}`,
            color: isTraining ? T.accent : T.ok,
            background: isTraining ? "rgba(34,211,238,0.14)" : "rgba(74,222,128,0.14)",
            border: `2px solid ${isTraining ? T.accent : T.ok}`,
            padding: "4px 18px",
            borderRadius: 999,
            letterSpacing: 2,
            textTransform: "uppercase",
            boxShadow: isTraining ? "0 0 16px rgba(34,211,238,0.3)" : "0 0 16px rgba(74,222,128,0.3)",
          }}
        >
          {isTraining ? "PHASE 1: TRAINING (DATA → RULES)" : "PHASE 2: INFERENCE (PREDICTION)"}
        </div>
        <div style={{ font: `700 22px ${T.mono}`, color: T.muted }}>
          {isTraining ? "10,000 Old Samples" : "1 New Input"}
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div style={{ position: "relative", height: 260, display: "flex", alignItems: "center", justifyContent: "center" }}>
        
        {/* PHASE 1 VIEW */}
        {isTraining ? (
          <>
            {/* Sliding data pills entering from left into the center node */}
            <div style={{ position: "absolute", left: 0, width: 320, height: "100%", overflow: "hidden", pointerEvents: "none" }}>
              {trainingSamples.map((sample, idx) => {
                const sampleT = t - sample.delay;
                if (sampleT < 0 || sampleT > 1.1) return null;
                const progress = interpolate(sampleT, [0, 0.9], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
                const x = (1 - progress) * -240 + progress * 230;
                const opacity = interpolate(sampleT, [0, 0.2, 0.7, 0.9], [0, 1, 1, 0], clamp);
                const scale = interpolate(sampleT, [0.6, 0.9], [1, 0.65], clamp);
                return (
                  <div
                    key={idx}
                    style={{
                      position: "absolute",
                      top: 35 + (idx % 3) * 65,
                      transform: `translateX(${x}px) scale(${scale})`,
                      opacity,
                      font: `700 24px ${T.mono}`,
                      color: T.sub,
                      background: "rgba(30,58,95,0.85)",
                      border: `2px solid ${T.accent}`,
                      borderRadius: 16,
                      padding: "6px 14px",
                      whiteSpace: "nowrap",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
                    }}
                  >
                    {sample.text}
                  </div>
                );
              })}
            </div>

            {/* Central Node: Starts as Computer -> transforms to glowing Model */}
            <div
              style={{
                width: 320,
                borderRadius: 24,
                padding: "22px 20px",
                textAlign: "center",
                background: modelFormed
                  ? "linear-gradient(135deg, rgba(14,58,71,0.95), rgba(17,28,51,0.95))"
                  : "rgba(17,24,39,0.9)",
                border: `4px solid ${modelFormed ? T.accent : T.dim}`,
                boxShadow: modelFormed
                  ? `0 0 50px rgba(34,211,238,0.55), inset 0 0 20px rgba(34,211,238,0.3)`
                  : "0 10px 30px rgba(0,0,0,0.5)",
                transform: modelFormed ? `scale(${1 + 0.05 * (1 - formSpring)})` : "scale(1)",
                transition: "all 0.3s ease",
                zIndex: 2,
              }}
            >
              <div style={{ fontSize: 44, marginBottom: 4 }}>{modelFormed ? "🧠" : "💻"}</div>
              <div
                style={{
                  font: `800 36px ${T.font}`,
                  color: modelFormed ? T.accent : T.sub,
                  textShadow: modelFormed ? T.textGlow : "none",
                  letterSpacing: 1,
                }}
              >
                {modelFormed ? "MODEL" : "Algorithm"}
              </div>
              <div style={{ font: `700 22px ${T.mono}`, color: modelFormed ? T.ok : T.muted, marginTop: 4 }}>
                {modelFormed ? "✓ Learned Rulebook" : "Analyzing Patterns..."}
              </div>
            </div>
          </>
        ) : (
          /* PHASE 2 VIEW (INFERENCE) */
          <div style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 6px" }}>
            
            {/* Input Pill (Slides from left) */}
            <div
              style={{
                width: 220,
                borderRadius: 20,
                padding: "16px 10px",
                background: "rgba(30,58,95,0.9)",
                border: `3px solid ${T.accent}`,
                boxShadow: "0 8px 24px rgba(34,211,238,0.25)",
                transform: `translateX(${(1 - newInputSlide) * -40}px)`,
                opacity: Math.min(1, newInputSlide * 2),
                textAlign: "center",
              }}
            >
              <div style={{ font: `700 18px ${T.label}`, color: T.accent, textTransform: "uppercase", letterSpacing: 1 }}>
                New Input
              </div>
              <div style={{ font: `800 28px ${T.font}`, color: T.text, marginTop: 4 }}>
                1000 sqft
              </div>
            </div>

            {/* Arrow into Model */}
            <div style={{ fontSize: 32, color: T.accent, opacity: Math.min(1, newInputSlide * 1.5) }}>➔</div>

            {/* Center MODEL (Glowing Cyan, Flashes Green on hit) */}
            <div
              style={{
                width: 240,
                borderRadius: 24,
                padding: "18px 12px",
                textAlign: "center",
                background: modelHit
                  ? "linear-gradient(135deg, rgba(20,83,45,0.95), rgba(17,28,51,0.95))"
                  : "linear-gradient(135deg, rgba(14,58,71,0.95), rgba(17,28,51,0.95))",
                border: `4px solid ${modelHit ? T.ok : T.accent}`,
                boxShadow: modelHit
                  ? "0 0 60px rgba(74,222,128,0.7), inset 0 0 20px rgba(74,222,128,0.4)"
                  : "0 0 40px rgba(34,211,238,0.5)",
                transform: modelHit ? "scale(1.05)" : "scale(1)",
                transition: "all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)",
              }}
            >
              <div style={{ fontSize: 34 }}>🧠</div>
              <div style={{ font: `800 30px ${T.font}`, color: modelHit ? T.ok : T.accent }}>
                MODEL
              </div>
              <div style={{ font: `700 17px ${T.mono}`, color: modelHit ? "#86EFAC" : T.sub }}>
                {modelHit ? "Evaluating..." : "Rulebook Ready"}
              </div>
            </div>

            {/* Arrow to Output */}
            <div style={{ fontSize: 32, color: modelHit ? T.ok : T.muted, opacity: Math.min(1, outputSlide * 1.5) }}>➔</div>

            {/* Prediction Output Pill (Shoots out to right) */}
            <div
              style={{
                width: 220,
                borderRadius: 20,
                padding: "16px 10px",
                background: "rgba(20,83,45,0.9)",
                border: `3px solid ${T.ok}`,
                boxShadow: "0 0 35px rgba(74,222,128,0.45)",
                transform: `translateX(${(1 - outputSlide) * 40}px)`,
                opacity: Math.min(1, outputSlide * 2),
                textAlign: "center",
              }}
            >
              <div style={{ font: `700 18px ${T.label}`, color: T.ok, textTransform: "uppercase", letterSpacing: 1 }}>
                Prediction
              </div>
              <div style={{ font: `800 28px ${T.font}`, color: "#FFFFFF", marginTop: 4, textShadow: "0 2px 10px rgba(0,0,0,0.5)" }}>
                ₹50 Lakhs
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
