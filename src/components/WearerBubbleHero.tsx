import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme as T } from "../theme";
import { clamp } from "../anim";

export type WearerBubbleHeroProps = {
  el: {
    kind: "wearerBubbleHero";
    height?: number;
  };
  at: number;
  starts: number[];
};

export const WearerBubbleHero: React.FC<WearerBubbleHeroProps> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const t0 = at;
  const f0 = t0 * fps;

  const tCharge = starts[1] ?? t0 + 1.2;
  const tGravity = starts[2] ?? t0 + 2.5;

  const spIntro = spring({ frame: frame - f0, fps, config: { damping: 14, stiffness: 100 } });
  const spCharge = spring({ frame: frame - tCharge * fps, fps, config: { damping: 12, stiffness: 120 } });
  const spGravity = spring({ frame: frame - tGravity * fps, fps, config: { damping: 12, stiffness: 130 } });

  const tSec = frame / fps;
  const localT = Math.max(0, tSec - t0);

  // Floating & bubble pulsation
  const floatY = Math.sin(localT * 2.2) * 6;
  const pulse = 0.5 + 0.5 * Math.sin(localT * 4.0);

  const characterImg = staticFile("pollution-locket-tech/art/person-bubble.png");
  const H = el.height ?? 1020;

  // Animated falling PM2.5 soot clumps
  const fallingParticles = Array.from({ length: 8 }).map((_, i) => {
    const seed = i * 1.37;
    const fallT = ((localT + seed) * 0.9) % 1;
    const startY = 160 + (i % 4) * 50;
    const currentY = startY + fallT * 320;
    const currentX = (i % 2 === 0 ? 40 : 680) + Math.sin(fallT * 6 + i) * 25;
    const opacity = interpolate(fallT, [0, 0.2, 0.8, 1], [0, 0.8, 0.8, 0], clamp);
    return (
      <div
        key={i}
        style={{
          position: "absolute",
          left: currentX,
          top: currentY,
          display: "flex",
          alignItems: "center",
          gap: 6,
          opacity: spGravity * opacity,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            width: 12,
            height: 12,
            borderRadius: "50%",
            background: "#64748B",
            border: "1.5px solid #22D3EE",
            boxShadow: "0 0 8px #22D3EE",
          }}
        />
        <div style={{ font: `700 12px ${T.mono}`, color: "#94A3B8" }}>PM2.5 ⬇</div>
      </div>
    );
  });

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
      {/* TOP: Status Pill & Science Hook */}
      <div
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          transform: `scale(${spIntro})`,
          opacity: spIntro,
        }}
      >
        <div
          style={{
            background: "linear-gradient(135deg, rgba(34, 211, 238, 0.15) 0%, rgba(15, 23, 42, 0.9) 100%)",
            border: `1.5px solid ${T.accent}`,
            borderRadius: 16,
            padding: "10px 18px",
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: T.accent, boxShadow: `0 0 10px ${T.accent}` }} />
          <div style={{ font: `800 16px ${T.mono}`, color: "#FFFFFF", letterSpacing: 1.5 }}>
            THE INVISIBLE <span style={{ color: T.accent }}>3-FOOT ZONE</span>
          </div>
        </div>

        <div
          style={{
            background: "rgba(15, 23, 42, 0.8)",
            border: "1.5px solid rgba(74, 222, 128, 0.4)",
            borderRadius: 16,
            padding: "10px 18px",
          }}
        >
          <div style={{ font: `700 15px ${T.mono}`, color: "#4ADE80", letterSpacing: 1 }}>AIRBORNE COLLISION</div>
        </div>
      </div>

      {/* MIDDLE: 3D Character with Protective Cyan Forcefield Bubble */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: 600,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Animated Falling Clumped Particles via Gravity */}
        {fallingParticles}

        {/* Spherical Glowing Forcefield Pulse Ring Behind Character */}
        <div
          style={{
            position: "absolute",
            top: "38%",
            left: "50%",
            width: 420 + 20 * pulse,
            height: 420 + 20 * pulse,
            transform: "translate(-50%, -50%)",
            borderRadius: "50%",
            border: `2px solid rgba(34, 211, 238, ${0.4 + 0.3 * pulse})`,
            boxShadow: `0 0 ${40 + 30 * pulse}px rgba(34, 211, 238, ${0.3 + 0.25 * pulse}), inset 0 0 ${30 + 20 * pulse}px rgba(34, 211, 238, 0.2)`,
            pointerEvents: "none",
          }}
        />

        {/* 3D Character Asset */}
        <div
          style={{
            position: "relative",
            width: 500,
            height: 600,
            transform: `translateY(${floatY}px) scale(${spIntro})`,
            filter: `drop-shadow(0 24px 50px rgba(0,0,0,0.85)) drop-shadow(0 0 ${25 + 15 * pulse}px rgba(34,211,238,${0.3 + 0.2 * pulse}))`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Img
            src={characterImg}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
            }}
          />
        </div>

        {/* Flanking Callout Left: Electrostatic Binding */}
        <div
          style={{
            position: "absolute",
            left: 0,
            bottom: "18%",
            background: "rgba(15, 23, 42, 0.9)",
            border: `1.5px solid rgba(${T.accentRgb}, 0.5)`,
            borderRadius: 18,
            padding: "12px 16px",
            boxShadow: "0 14px 32px rgba(0,0,0,0.6)",
            transform: `scale(${spCharge})`,
            opacity: spCharge,
          }}
        >
          <div style={{ font: `800 12px ${T.mono}`, color: T.accent, letterSpacing: 1.5 }}>PHYSICS STEP 1</div>
          <div style={{ font: `800 19px ${T.font}`, color: "#FFFFFF", marginTop: 4 }}>Negative Clumping</div>
          <div style={{ font: `600 14px ${T.font}`, color: T.sub, marginTop: 2 }}>Ions bond to PM2.5 soot</div>
        </div>

        {/* Flanking Callout Right: Gravity Fallout */}
        <div
          style={{
            position: "absolute",
            right: 0,
            bottom: "18%",
            background: "rgba(15, 23, 42, 0.9)",
            border: "1.5px solid rgba(74, 222, 128, 0.5)",
            borderRadius: 18,
            padding: "12px 16px",
            textAlign: "right",
            boxShadow: "0 14px 32px rgba(0,0,0,0.6)",
            transform: `scale(${spGravity})`,
            opacity: spGravity,
          }}
        >
          <div style={{ font: `800 12px ${T.mono}`, color: "#4ADE80", letterSpacing: 1.5 }}>PHYSICS STEP 2</div>
          <div style={{ font: `800 19px ${T.font}`, color: "#FFFFFF", marginTop: 4 }}>Gravity Fallout ⬇</div>
          <div style={{ font: `600 14px ${T.font}`, color: T.sub, marginTop: 2 }}>Particles ground out</div>
        </div>
      </div>

      {/* BOTTOM: Electrostatic Agglomeration Summary */}
      <div
        style={{
          width: "100%",
          minHeight: 110,
          background: "linear-gradient(135deg, rgba(34, 211, 238, 0.12) 0%, rgba(15, 23, 42, 0.85) 100%)",
          border: `2px solid rgba(${T.accentRgb}, 0.45)`,
          borderRadius: 20,
          padding: "16px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          transform: `scale(${spGravity})`,
          opacity: spGravity,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ font: `800 32px ${T.font}`, color: T.accent }}>⚡</div>
          <div>
            <div style={{ font: `800 15px ${T.mono}`, color: T.accent, letterSpacing: 2 }}>ELECTROSTATIC COAGULATION</div>
            <div style={{ font: `800 23px ${T.font}`, color: "#FFFFFF", marginTop: 2 }}>Mass Increases ➔ Particles Drop Out of Air</div>
          </div>
        </div>

        <div
          style={{
            background: "rgba(74, 222, 128, 0.15)",
            border: "1.5px solid #4ADE80",
            color: "#4ADE80",
            font: `800 16px ${T.mono}`,
            padding: "6px 14px",
            borderRadius: 12,
            letterSpacing: 1,
          }}
        >
          GROUNDED
        </div>
      </div>
    </div>
  );
};
