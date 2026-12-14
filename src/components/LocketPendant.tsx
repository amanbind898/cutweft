import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

export const LocketPendant: React.FC<{ el: El & { kind: "locketPendant" }; at: number; starts: number[] }> = ({
  el,
  at,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const localT = Math.max(0, t - at);

  const introScale = interpolate(localT, [0, 0.4], [0.8, 1], clamp);
  const introOpacity = interpolate(localT, [0, 0.25], [0, 1], clamp);

  const H = el.height ?? 380;
  const W = 820;

  // Pulsating glow and wave phases
  const pulse = 0.5 + 0.5 * Math.sin(localT * 5);
  const ring1Phase = (localT * 0.8) % 1;
  const ring2Phase = (localT * 0.8 + 0.33) % 1;
  const ring3Phase = (localT * 0.8 + 0.66) % 1;

  const renderWaveRing = (phase: number, key: number) => {
    const r = interpolate(phase, [0, 1], [40, 220]);
    const alpha = interpolate(phase, [0, 0.2, 0.8, 1], [0, 0.7, 0.3, 0]);
    return (
      <div
        key={key}
        style={{
          position: "absolute",
          top: "42%",
          left: "50%",
          width: r * 2,
          height: r * 2,
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          border: `2px dashed rgba(34, 211, 238, ${alpha})`,
          boxShadow: `0 0 15px rgba(34, 211, 238, ${alpha * 0.5})`,
          pointerEvents: "none",
        }}
      />
    );
  };

  return (
    <div
      style={{
        position: "relative",
        width: W,
        height: H,
        margin: "0 auto",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: introOpacity,
        transform: `scale(${introScale})`,
        overflow: "hidden",
      }}
    >
      {/* Expanding Concentric Wave Halos */}
      {renderWaveRing(ring1Phase, 1)}
      {renderWaveRing(ring2Phase, 2)}
      {renderWaveRing(ring3Phase, 3)}

      {/* Flanking Spec Badge Left */}
      <div
        style={{
          position: "absolute",
          left: 36,
          top: "50%",
          transform: "translateY(-50%)",
          background: "rgba(15, 23, 42, 0.78)",
          border: `1.5px solid rgba(${T.accentRgb}, 0.35)`,
          borderRadius: 16,
          padding: "16px 20px",
          textAlign: "left",
          backdropFilter: "blur(8px)",
          boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
        }}
      >
        <div style={{ font: `700 18px ${T.mono}`, color: T.accent, letterSpacing: 2 }}>TECH SPEC</div>
        <div style={{ font: `800 24px ${T.font}`, color: T.text, marginTop: 4 }}>Carbon Brush</div>
        <div style={{ font: `600 18px ${T.font}`, color: T.sub, marginTop: 2 }}>Corona Discharge</div>
      </div>

      {/* Flanking Spec Badge Right */}
      <div
        style={{
          position: "absolute",
          right: 36,
          top: "50%",
          transform: "translateY(-50%)",
          background: "rgba(15, 23, 42, 0.78)",
          border: `1.5px solid rgba(74, 222, 128, 0.35)`,
          borderRadius: 16,
          padding: "16px 20px",
          textAlign: "right",
          backdropFilter: "blur(8px)",
          boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
        }}
      >
        <div style={{ font: `700 18px ${T.mono}`, color: "#4ADE80", letterSpacing: 2 }}>EMISSION</div>
        <div style={{ font: `800 24px ${T.font}`, color: T.text, marginTop: 4 }}>20M Ions/sec</div>
        <div style={{ font: `600 18px ${T.font}`, color: T.sub, marginTop: 2 }}>Active Anions O₂⁻</div>
      </div>

      {/* Center Locket Graphic */}
      <div
        style={{
          position: "relative",
          width: 200,
          height: 290,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-start",
        }}
      >
        {/* Necklace Lanyard / Cord */}
        <div
          style={{
            position: "absolute",
            top: -50,
            width: 140,
            height: 60,
            borderBottom: "3px solid #64748B",
            borderRadius: "50%",
            opacity: 0.6,
          }}
        />

        {/* Lanyard Metal Connector Loop */}
        <div
          style={{
            width: 24,
            height: 16,
            borderRadius: 6,
            background: "linear-gradient(180deg, #94A3B8, #475569)",
            border: "1.5px solid #CBD5E1",
            boxShadow: "0 2px 8px rgba(0,0,0,0.5)",
            zIndex: 2,
          }}
        />

        {/* Main Titanium Locket Body */}
        <div
          style={{
            position: "relative",
            width: 180,
            height: 250,
            borderRadius: 70,
            marginTop: 4,
            background: "linear-gradient(155deg, #1E293B 0%, #0F172A 60%, #020617 100%)",
            border: `2px solid rgba(34, 211, 238, ${0.4 + 0.3 * pulse})`,
            boxShadow: `0 20px 45px rgba(0,0,0,0.85), 0 0 ${20 + 20 * pulse}px rgba(34,211,238,${0.25 + 0.25 * pulse})`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            paddingTop: 18,
            overflow: "hidden",
            zIndex: 3,
          }}
        >
          {/* Top Carbon Fiber Emitter Vent / Needle */}
          <div
            style={{
              position: "relative",
              width: 52,
              height: 22,
              borderRadius: 11,
              background: "#090D16",
              border: `1.5px solid rgba(34, 211, 238, 0.7)`,
              boxShadow: `0 0 12px rgba(34,211,238,${0.6 + 0.4 * pulse})`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 4,
            }}
          >
            {/* 3 Micro Emitter Bristles */}
            <div style={{ width: 2, height: 10, background: "#22D3EE", borderRadius: 1 }} />
            <div style={{ width: 2, height: 14, background: "#FFFFFF", borderRadius: 1, boxShadow: "0 0 6px #22D3EE" }} />
            <div style={{ width: 2, height: 10, background: "#22D3EE", borderRadius: 1 }} />
          </div>

          {/* Micro OLED Screen */}
          <div
            style={{
              marginTop: 18,
              width: 136,
              height: 58,
              borderRadius: 12,
              background: "#030712",
              border: "1px solid rgba(34, 211, 238, 0.35)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "inset 0 2px 6px rgba(0,0,0,0.9)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: "#22D3EE",
                  boxShadow: `0 0 8px #22D3EE`,
                  opacity: 0.6 + 0.4 * pulse,
                }}
              />
              <span style={{ font: `800 15px ${T.mono}`, color: "#22D3EE", letterSpacing: 1 }}>
                ION EMITTER
              </span>
            </div>
            <div style={{ font: `700 13px ${T.mono}`, color: "#94A3B8", marginTop: 2 }}>
              3.2kV · ACTIVE
            </div>
          </div>

          {/* Center Pulsing Energy Core Ring */}
          <div
            style={{
              marginTop: 20,
              width: 48,
              height: 48,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(34,211,238,0.25) 0%, rgba(15,23,42,0.8) 70%)",
              border: `2px solid rgba(34, 211, 238, ${0.5 + 0.5 * pulse})`,
              boxShadow: `0 0 ${16 + 16 * pulse}px rgba(34, 211, 238, ${0.4 + 0.5 * pulse})`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: 16,
                height: 16,
                borderRadius: "50%",
                background: "#22D3EE",
                boxShadow: `0 0 12px #22D3EE`,
                opacity: 0.7 + 0.3 * pulse,
              }}
            />
          </div>

          {/* Locket Brand Model Engraving */}
          <div
            style={{
              marginTop: 18,
              font: `700 11px ${T.mono}`,
              color: "#64748B",
              letterSpacing: 2,
            }}
          >
            AERO-SHIELD · V2
          </div>
        </div>
      </div>
    </div>
  );
};
