import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme as T } from "../theme";
import { clamp } from "../anim";

export type LocketCutawayProps = {
  el: {
    kind: "locketCutaway";
    height?: number;
  };
  at: number;
  starts: number[];
};

export const LocketCutaway: React.FC<LocketCutawayProps> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const t0 = at;
  const f0 = t0 * fps;

  // Staggered reveals based on sentence times
  const tPins = starts[1] ?? t0 + 1.2;
  const tCounter = starts[2] ?? t0 + 2.5;

  const spIntro = spring({ frame: frame - f0, fps, config: { damping: 14, stiffness: 100 } });
  const spPins = spring({ frame: frame - tPins * fps, fps, config: { damping: 12, stiffness: 120 } });
  const spCounter = spring({ frame: frame - tCounter * fps, fps, config: { damping: 12, stiffness: 130 } });

  const tSec = frame / fps;
  const localT = Math.max(0, tSec - t0);

  // Subtle pulsing scanline / cyan glow
  const pulse = 0.5 + 0.5 * Math.sin(localT * 3.8);

  const cutawayImg = staticFile("pollution-locket-tech/art/locket-cutaway.png");
  const H = el.height ?? 1050;

  // Counter interpolation for 20M ions
  const counterVal = interpolate(tSec, [tCounter, tCounter + 1.2], [1, 20], clamp);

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
      {/* TOP: Architecture Comparison Bar */}
      <div
        style={{
          width: "100%",
          display: "flex",
          gap: 16,
          transform: `scale(${spIntro})`,
          opacity: spIntro,
        }}
      >
        <div
          style={{
            flex: 1,
            background: "rgba(15, 23, 42, 0.75)",
            border: "1.5px solid rgba(239, 68, 68, 0.4)",
            borderRadius: 18,
            padding: "12px 18px",
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          <div style={{ font: `700 24px ${T.font}`, color: "#EF4444" }}>❌</div>
          <div>
            <div style={{ font: `700 13px ${T.mono}`, color: "#EF4444", letterSpacing: 1 }}>TRADITIONAL PURIFIER</div>
            <div style={{ font: `800 20px ${T.font}`, color: T.sub, marginTop: 2 }}>Bulky Fan + HEPA Filter</div>
          </div>
        </div>

        <div
          style={{
            flex: 1,
            background: "rgba(15, 23, 42, 0.75)",
            border: `1.5px solid rgba(34, 211, 238, 0.5)`,
            borderRadius: 18,
            padding: "12px 18px",
            display: "flex",
            alignItems: "center",
            gap: 12,
            boxShadow: `0 8px 24px rgba(34, 211, 238, 0.15)`,
          }}
        >
          <div style={{ font: `700 24px ${T.font}`, color: T.accent }}>✅</div>
          <div>
            <div style={{ font: `700 13px ${T.mono}`, color: T.accent, letterSpacing: 1 }}>WEARABLE LOCKET</div>
            <div style={{ font: `800 20px ${T.font}`, color: "#FFFFFF", marginTop: 2 }}>Zero Fan · Filter-Free</div>
          </div>
        </div>
      </div>

      {/* MIDDLE: 3D Macro Cutaway Engineering Asset with Component Pins */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: 560,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* The Cutaway Image */}
        <div
          style={{
            position: "relative",
            width: 700,
            height: 460,
            transform: `scale(${spIntro})`,
            filter: `drop-shadow(0 20px 45px rgba(0,0,0,0.85)) drop-shadow(0 0 ${20 + 15 * pulse}px rgba(34,211,238,${0.25 + 0.2 * pulse}))`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Img
            src={cutawayImg}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
            }}
          />

          {/* Animated HUD Pin 1: Carbon Fiber Brush Emitter (Top) */}
          <div
            style={{
              position: "absolute",
              top: "6%",
              right: "0%",
              background: "rgba(15, 23, 42, 0.9)",
              border: `1.5px solid ${T.accent}`,
              borderRadius: 16,
              padding: "8px 14px",
              boxShadow: "0 12px 30px rgba(0,0,0,0.6)",
              transform: `scale(${spPins})`,
              opacity: spPins,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: T.accent, boxShadow: `0 0 10px ${T.accent}` }} />
            <div>
              <div style={{ font: `800 12px ${T.mono}`, color: T.accent, letterSpacing: 1.5 }}>MICRO-NEEDLE APEX</div>
              <div style={{ font: `800 17px ${T.font}`, color: "#FFFFFF" }}>Carbon Fiber Brush</div>
            </div>
          </div>

          {/* Animated HUD Pin 2: High Voltage Generator (Middle) */}
          <div
            style={{
              position: "absolute",
              top: "48%",
              left: "0%",
              background: "rgba(15, 23, 42, 0.9)",
              border: "1.5px solid #F59E0B",
              borderRadius: 16,
              padding: "8px 14px",
              boxShadow: "0 12px 30px rgba(0,0,0,0.6)",
              transform: `scale(${spPins})`,
              opacity: spPins,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#F59E0B", boxShadow: "0 0 10px #F59E0B" }} />
            <div>
              <div style={{ font: `800 12px ${T.mono}`, color: "#F59E0B", letterSpacing: 1.5 }}>HV TRANSFORMER</div>
              <div style={{ font: `800 17px ${T.font}`, color: "#FFFFFF" }}>Solid-State Circuit</div>
            </div>
          </div>

          {/* Animated HUD Pin 3: Lithium Battery (Bottom) */}
          <div
            style={{
              position: "absolute",
              bottom: "4%",
              right: "0%",
              background: "rgba(15, 23, 42, 0.9)",
              border: "1.5px solid #10B981",
              borderRadius: 16,
              padding: "8px 14px",
              boxShadow: "0 12px 30px rgba(0,0,0,0.6)",
              transform: `scale(${spPins})`,
              opacity: spPins,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#10B981", boxShadow: "0 0 10px #10B981" }} />
            <div>
              <div style={{ font: `800 12px ${T.mono}`, color: "#10B981", letterSpacing: 1.5 }}>POWER CELL</div>
              <div style={{ font: `800 17px ${T.font}`, color: "#FFFFFF" }}>3.7V Lithium Battery</div>
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM: 20 Million Negative Ions Emission Counter */}
      <div
        style={{
          width: "100%",
          minHeight: 120,
          background: "linear-gradient(135deg, rgba(34, 211, 238, 0.12) 0%, rgba(15, 23, 42, 0.85) 100%)",
          border: `2px solid rgba(${T.accentRgb}, 0.5)`,
          borderRadius: 22,
          padding: "16px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          boxShadow: `0 14px 40px rgba(0,0,0,0.6), 0 0 30px rgba(${T.accentRgb}, 0.25)`,
          transform: `scale(${spCounter})`,
          opacity: spCounter,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              background: T.accent,
              boxShadow: `0 0 15px ${T.accent}`,
            }}
          />
          <div>
            <div style={{ font: `800 16px ${T.mono}`, color: T.accent, letterSpacing: 2 }}>ACTIVE CORONA DISCHARGE</div>
            <div style={{ font: `700 24px ${T.font}`, color: "#FFFFFF", marginTop: 2 }}>High-Voltage Negative Ion Spray</div>
          </div>
        </div>

        <div style={{ textAlign: "right" }}>
          <div style={{ font: `900 48px ${T.font}`, color: T.accent, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>
            {Math.round(counterVal)}M <span style={{ fontSize: 28, color: T.sub }}>/ sec</span>
          </div>
          <div style={{ font: `700 15px ${T.mono}`, color: "#94A3B8", letterSpacing: 1, marginTop: 4 }}>O₂⁻ ANIONS GENERATED</div>
        </div>
      </div>
    </div>
  );
};
