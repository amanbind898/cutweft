import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CLAMP, COLORS, MONO_FONT, TITLE_FONT } from "./theme";

export const LungsInfiltration: React.FC<{
  at?: number;
}> = ({ at = 10 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Entrance spring
  const sp = spring({
    frame: frame - at,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const lungsScale = interpolate(sp, [0, 1], [0.85, 1]);
  const lungsOp = interpolate(frame, [at, at + 6], [0, 1], CLAMP);

  // Continuous rhythmic breathing cycle
  const breath = Math.sin((frame - at) / 14) * 0.02;

  // Toxic distress escalation: as PM2.5 accumulates, red distress glow intensifies
  const distress = interpolate(frame, [at + 60, at + 180], [0, 1], CLAMP);

  const lungsImg = staticFile("pollution-locket-tech/art/lungs.png");

  // Inhaled soot particle streams travelling down trachea and branching into bronchi
  // Trachea: (540, 480) -> (540, 660)
  // Left Bronchus: (540, 660) -> (360, 920)
  // Right Bronchus: (540, 660) -> (720, 920)
  const particleCount = 28;
  const particles = Array.from({ length: particleCount }).map((_, i) => {
    const delay = (i * 12) % 180;
    const side = i % 2 === 0 ? -1 : 1; // -1 = left lung, 1 = right lung
    const speed = 1.0 + (i % 5) * 0.15;
    const progress = ((frame - at - delay) * speed) % 80;
    const t = Math.max(0, progress) / 80; // 0 to 1

    let px = 540;
    let py = 480;

    if (t < 0.35) {
      // Traveling down the central trachea windpipe
      const subT = t / 0.35;
      px = 540 + Math.sin(subT * 4 + i) * 6;
      py = 480 + subT * 180; // reaches 660
    } else {
      // Branching into left or right bronchial tree
      const branchT = (t - 0.35) / 0.65;
      const targetX = side === -1 ? 340 + (i % 6) * 20 : 700 + (i % 6) * 20;
      const targetY = 900 + (i % 4) * 35;
      // Quadratic bezier curve outward into lung lobe
      const ctrlX = side === -1 ? 460 : 620;
      const ctrlY = 740;
      px = (1 - branchT) * (1 - branchT) * 540 + 2 * (1 - branchT) * branchT * ctrlX + branchT * branchT * targetX;
      py = (1 - branchT) * (1 - branchT) * 660 + 2 * (1 - branchT) * branchT * ctrlY + branchT * branchT * targetY;
    }

    const op = frame > at + delay ? interpolate(t, [0, 0.1, 0.85, 1], [0, 1, 1, 0], CLAMP) : 0;
    const size = 12 + (i % 4) * 4;

    return { px, py, op, size, side };
  });

  // Reticle HUD lock on deep alveoli
  const reticleOp = interpolate(frame, [at + 45, at + 60], [0, 1], CLAMP);
  const reticlePulse = 1 + Math.sin(frame / 8) * 0.05;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1080,
        height: 1920,
        pointerEvents: "none",
        zIndex: 10,
      }}
    >
      {/* 1. Anatomical Lungs with Rhythmic Breathing & Toxic Distress Glow */}
      <div
        style={{
          position: "absolute",
          left: 160,
          top: 520,
          width: 760,
          opacity: lungsOp,
          transform: `scale(${lungsScale + breath})`,
          transformOrigin: "50% 40%",
          display: "flex",
          justifyContent: "center",
        }}
      >
        <Img
          src={lungsImg}
          style={{
            width: "100%",
            objectFit: "contain",
            filter: `drop-shadow(0 20px 35px rgba(0,0,0,0.85)) drop-shadow(0 0 ${distress * 45}px rgba(239,68,68,${distress * 0.6}))`,
          }}
        />
      </div>

      {/* 2. Trachea Inflow Guideline / Streamline Overlay */}
      <svg
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 1080,
          height: 1920,
          opacity: Math.min(1, lungsOp * 0.7),
        }}
      >
        {/* Central Windpipe Guide */}
        <line
          x1={540}
          y1={480}
          x2={540}
          y2={660}
          stroke="rgba(239, 68, 68, 0.35)"
          strokeWidth={3}
          strokeDasharray="6 6"
        />
        {/* Left Bronchial Branch */}
        <path
          d="M 540 660 Q 460 740 360 920"
          fill="none"
          stroke="rgba(239, 68, 68, 0.3)"
          strokeWidth={2.5}
          strokeDasharray="6 6"
        />
        {/* Right Bronchial Branch */}
        <path
          d="M 540 660 Q 620 740 720 920"
          fill="none"
          stroke="rgba(239, 68, 68, 0.3)"
          strokeWidth={2.5}
          strokeDasharray="6 6"
        />
      </svg>

      {/* 3. Inhaled PM2.5 Toxic Soot Particles flowing down airways */}
      {particles.map((p, idx) => (
        <div
          key={idx}
          style={{
            position: "absolute",
            left: p.px - p.size / 2,
            top: p.py - p.size / 2,
            width: p.size,
            height: p.size,
            borderRadius: "50%",
            background: "radial-gradient(circle, #EF4444 0%, #7F1D1D 65%, #000 100%)",
            boxShadow: "0 0 10px rgba(239, 68, 68, 0.8), 0 0 20px rgba(239, 68, 68, 0.4)",
            opacity: p.op,
            zIndex: 15,
          }}
        />
      ))}

      {/* 4. Deep Alveoli Targeting Reticle HUD */}
      <div
        style={{
          position: "absolute",
          left: 280,
          top: 860,
          opacity: reticleOp,
          transform: `scale(${reticlePulse})`,
          display: "flex",
          alignItems: "center",
          gap: 14,
          zIndex: 20,
        }}
      >
        {/* Target Reticle */}
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: "50%",
            border: "2px dashed #EF4444",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 0 18px rgba(239, 68, 68, 0.5)",
          }}
        >
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              backgroundColor: "#EF4444",
              boxShadow: "0 0 8px #EF4444",
            }}
          />
        </div>

        {/* HUD Data Badge */}
        <div
          style={{
            padding: "8px 16px",
            borderRadius: 12,
            background: "rgba(15, 23, 42, 0.88)",
            border: "1.5px solid rgba(239, 68, 68, 0.6)",
            backdropFilter: "blur(12px)",
            boxShadow: "0 8px 20px rgba(0,0,0,0.7)",
          }}
        >
          <div
            style={{
              fontFamily: MONO_FONT,
              fontSize: 16,
              fontWeight: 800,
              color: "#EF4444",
              letterSpacing: 1.5,
              textTransform: "uppercase",
            }}
          >
            TARGET: DEEP ALVEOLI
          </div>
          <div
            style={{
              fontFamily: TITLE_FONT,
              fontSize: 22,
              fontWeight: 700,
              color: "#F8FAFC",
              letterSpacing: 1,
            }}
          >
            BLOODSTREAM INFILTRATION
          </div>
        </div>
      </div>
    </div>
  );
};
