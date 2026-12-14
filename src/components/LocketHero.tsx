import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme as T } from "../theme";
import { ArchTime } from "../types";
import { clamp } from "../anim";

export type LocketHeroProps = {
  el: {
    kind: "locketProductHero";
    claimAt?: ArchTime;
    height?: number;
  };
  at: number;
  starts: number[];
};

export const LocketHero: React.FC<LocketHeroProps> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const toAbs = (t?: ArchTime) => {
    if (!t) return at;
    const base = t.s !== undefined ? starts[t.s] ?? at : at;
    return base + t.at;
  };

  const t0 = at;
  const tClaim = toAbs(el.claimAt ?? { s: 2, at: 0.1 });
  const f0 = t0 * fps;
  const fClaim = tClaim * fps;

  // Spring animations
  const spIntro = spring({ frame: frame - f0, fps, config: { damping: 14, stiffness: 100 } });
  const spClaim = spring({ frame: frame - fClaim, fps, config: { damping: 11, stiffness: 150 } });

  const tSec = frame / fps;
  const localT = Math.max(0, tSec - t0);

  // Floating & breathing motion
  const floatY = Math.sin(localT * 2.4) * 8;
  const pulse = 0.5 + 0.5 * Math.sin(localT * 4.5);

  const locketImg = staticFile("pollution-locket-tech/art/locket-hero.png");
  const H = el.height ?? 1100;

  // Concentric corona wave rings emitting from top of locket
  const renderWave = (offset: number, key: number) => {
    const phase = ((localT + offset) * 0.7) % 1;
    const r = interpolate(phase, [0, 1], [30, 140], clamp);
    const alpha = interpolate(phase, [0, 0.25, 0.8, 1], [0, 0.75, 0.3, 0], clamp);
    return (
      <div
        key={key}
        style={{
          position: "absolute",
          top: 130 + floatY,
          left: "50%",
          width: r * 2,
          height: r * 2,
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          border: `2px dashed rgba(34, 211, 238, ${alpha})`,
          boxShadow: `0 0 20px rgba(34, 211, 238, ${alpha * 0.6})`,
          pointerEvents: "none",
        }}
      />
    );
  };

  return (
    <div
      style={{
        position: "relative",
        width: 820,
        height: H,
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        fontFamily: T.font,
      }}
    >
      {/* TOP: Hazardous AQI Alert Banner */}
      <div
        style={{
          width: "100%",
          background: "linear-gradient(135deg, rgba(239, 68, 68, 0.2) 0%, rgba(15, 23, 42, 0.85) 100%)",
          border: "2px solid #EF4444",
          borderRadius: 22,
          padding: "16px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          boxShadow: "0 12px 36px rgba(239, 68, 68, 0.25)",
          transform: `scale(${spIntro})`,
          opacity: spIntro,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              background: "#EF4444",
              boxShadow: `0 0 ${12 + 8 * pulse}px #EF4444`,
            }}
          />
          <div>
            <div style={{ font: `800 20px ${T.mono}`, color: "#EF4444", letterSpacing: 2 }}>DELHI-NCR · HAZARDOUS AIR</div>
            <div style={{ font: `700 28px ${T.font}`, color: T.text, marginTop: 2 }}>Severe Smog Emergency</div>
          </div>
        </div>

        <div style={{ textAlign: "right" }}>
          <div style={{ font: `900 46px ${T.font}`, color: "#EF4444", lineHeight: 1 }}>500+</div>
          <div style={{ font: `700 16px ${T.mono}`, color: "#FCA5A5", letterSpacing: 1 }}>AQI INDEX</div>
        </div>
      </div>

      {/* MIDDLE: 3D Locket Product Hero Asset with Corona Wave Rings */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: 580,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Expanding Corona Discharge Waves */}
        {renderWave(0, 1)}
        {renderWave(0.33, 2)}
        {renderWave(0.66, 3)}

        {/* Floating Spec Left */}
        <div
          style={{
            position: "absolute",
            left: 10,
            top: "38%",
            background: "rgba(15, 23, 42, 0.85)",
            border: `1.5px solid rgba(${T.accentRgb}, 0.45)`,
            borderRadius: 18,
            padding: "12px 16px",
            boxShadow: "0 16px 36px rgba(0,0,0,0.6)",
            backdropFilter: "blur(12px)",
            transform: `scale(${spIntro})`,
            opacity: spIntro,
          }}
        >
          <div style={{ font: `700 14px ${T.mono}`, color: T.accent, letterSpacing: 1.5 }}>DEVICE TYPE</div>
          <div style={{ font: `800 22px ${T.font}`, color: T.text, marginTop: 4 }}>Wearable Anion</div>
          <div style={{ font: `600 15px ${T.font}`, color: T.sub, marginTop: 2 }}>Atovio / AirTamer</div>
        </div>

        {/* Floating Spec Right */}
        <div
          style={{
            position: "absolute",
            right: 10,
            top: "38%",
            background: "rgba(15, 23, 42, 0.85)",
            border: "1.5px solid rgba(74, 222, 128, 0.45)",
            borderRadius: 18,
            padding: "12px 16px",
            textAlign: "right",
            boxShadow: "0 16px 36px rgba(0,0,0,0.6)",
            backdropFilter: "blur(12px)",
            transform: `scale(${spIntro})`,
            opacity: spIntro,
          }}
        >
          <div style={{ font: `700 14px ${T.mono}`, color: "#4ADE80", letterSpacing: 1.5 }}>PRICE & TECH</div>
          <div style={{ font: `800 22px ${T.font}`, color: T.text, marginTop: 4 }}>₹3,000 Retail</div>
          <div style={{ font: `600 15px ${T.font}`, color: T.sub, marginTop: 2 }}>Zero Fan · Filter-Free</div>
        </div>

        {/* 3D Locket Image */}
        <div
          style={{
            position: "relative",
            width: 340,
            height: 520,
            transform: `translateY(${floatY}px) scale(${spIntro})`,
            filter: `drop-shadow(0 24px 50px rgba(0,0,0,0.85)) drop-shadow(0 0 ${25 + 20 * pulse}px rgba(34,211,238,${0.35 + 0.3 * pulse}))`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Img
            src={locketImg}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
            }}
          />
        </div>
      </div>

      {/* BOTTOM: Myth / Scam Slam Stamp */}
      <div
        style={{
          width: "100%",
          minHeight: 110,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {spClaim > 0.01 && (
          <div
            style={{
              transform: `scale(${0.6 + 0.4 * spClaim}) rotate(-1.5deg)`,
              opacity: spClaim,
              background: "linear-gradient(135deg, rgba(34, 211, 238, 0.15) 0%, rgba(15, 23, 42, 0.95) 100%)",
              border: `2px solid ${T.accent}`,
              borderRadius: 20,
              padding: "16px 32px",
              boxShadow: `0 16px 40px rgba(0,0,0,0.7), 0 0 35px rgba(${T.accentRgb}, 0.35)`,
              display: "flex",
              alignItems: "center",
              gap: 16,
            }}
          >
            <div
              style={{
                background: T.accent,
                color: "#020617",
                font: `900 20px ${T.mono}`,
                padding: "6px 14px",
                borderRadius: 10,
                letterSpacing: 2,
              }}
            >
              MARKETING CLAIM
            </div>
            <div style={{ font: `800 28px ${T.font}`, color: "#FFFFFF", letterSpacing: 0.5 }}>
              3-Foot Clean Bubble: <span style={{ color: T.accent }}>Real ya Scam?</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
