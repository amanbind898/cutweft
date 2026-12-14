import { STUDIO } from "../studio.config";
import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme as T } from "../theme";
import { clamp } from "../anim";

export type N95ComparisonHeroProps = {
  el: {
    kind: "n95ComparisonHero";
    height?: number;
  };
  at: number;
  starts: number[];
};

export const N95ComparisonHero: React.FC<N95ComparisonHeroProps> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const t0 = at;
  const f0 = t0 * fps;

  const tWind = starts[1] ?? t0 + 1.2;
  const tMask = starts[2] ?? t0 + 2.5;
  const tFollow = starts[3] ?? t0 + 4.2;

  const spIntro = spring({ frame: frame - f0, fps, config: { damping: 14, stiffness: 100 } });
  const spWind = spring({ frame: frame - tWind * fps, fps, config: { damping: 12, stiffness: 130 } });
  const spMask = spring({ frame: frame - tMask * fps, fps, config: { damping: 12, stiffness: 120 } });
  const spFollow = spring({ frame: frame - tFollow * fps, fps, config: { damping: 14, stiffness: 140 } });

  const tSec = frame / fps;
  const localT = Math.max(0, tSec - t0);

  // Gentle float for N95 mask
  const floatY = Math.sin(localT * 2.2) * 6;
  const pulse = 0.5 + 0.5 * Math.sin(localT * 3.5);

  const maskImg = staticFile("pollution-locket-tech/art/n95-mask.png");
  const H = el.height ?? 1080;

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
      {/* TOP: Wind Limitation Alert Strip */}
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: 10,
          transform: `scale(${spIntro})`,
          opacity: spIntro,
        }}
      >
        <div
          style={{
            width: "100%",
            background: "linear-gradient(135deg, rgba(245, 158, 11, 0.2) 0%, rgba(15, 23, 42, 0.9) 100%)",
            border: "1.5px solid #F59E0B",
            borderRadius: 18,
            padding: "12px 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ font: `700 24px ${T.font}`, color: "#F59E0B" }}>⚠️</div>
            <div>
              <div style={{ font: `800 14px ${T.mono}`, color: "#F59E0B", letterSpacing: 1.5 }}>THE LAB VS REALITY CATCH</div>
              <div style={{ font: `800 20px ${T.font}`, color: "#FFFFFF", marginTop: 2 }}>Zero Wind Protection Outdoors</div>
            </div>
          </div>

          <div
            style={{
              background: "rgba(239, 68, 68, 0.15)",
              border: "1.5px solid #EF4444",
              color: "#EF4444",
              font: `800 14px ${T.mono}`,
              padding: "6px 12px",
              borderRadius: 10,
            }}
          >
            BUBBLE POPS
          </div>
        </div>

        {spWind > 0.01 && (
          <div
            style={{
              width: "100%",
              background: "rgba(239, 68, 68, 0.12)",
              border: "1px dashed rgba(239, 68, 68, 0.6)",
              borderRadius: 14,
              padding: "10px 18px",
              textAlign: "center",
              transform: `scale(${spWind})`,
              opacity: spWind,
            }}
          >
            <span style={{ font: `700 16px ${T.mono}`, color: "#FCA5A5" }}>
              💨 Wind Speed &gt; 2 km/h disperses all ions before they reach PM2.5!
            </span>
          </div>
        )}
      </div>

      {/* MIDDLE: 3D N95 Mask Product Hero Asset */}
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
        {/* Glow halo behind mask */}
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            width: 380,
            height: 380,
            transform: "translate(-50%, -50%)",
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(74, 222, 128, 0.15) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />

        {/* 3D N95 Mask Image */}
        <div
          style={{
            position: "relative",
            width: 520,
            height: 480,
            transform: `translateY(${floatY}px) scale(${spMask})`,
            filter: `drop-shadow(0 20px 45px rgba(0,0,0,0.85)) drop-shadow(0 0 ${20 + 15 * pulse}px rgba(74,222,128,${0.25 + 0.2 * pulse}))`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Img
            src={maskImg}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
            }}
          />

          {/* Mask Badge Top: Certified N95 */}
          <div
            style={{
              position: "absolute",
              top: "-2%",
              background: "rgba(15, 23, 42, 0.9)",
              border: "1.5px solid #4ADE80",
              borderRadius: 16,
              padding: "8px 16px",
              boxShadow: "0 12px 30px rgba(0,0,0,0.6)",
              display: "flex",
              alignItems: "center",
              gap: 8,
              transform: `scale(${spMask})`,
              opacity: spMask,
            }}
          >
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#4ADE80", boxShadow: "0 0 10px #4ADE80" }} />
            <div>
              <div style={{ font: `800 12px ${T.mono}`, color: "#4ADE80", letterSpacing: 1.5 }}>GOLD STANDARD DEFENSE</div>
              <div style={{ font: `800 18px ${T.font}`, color: "#FFFFFF" }}>Certified N95 / FFP2</div>
            </div>
          </div>

          {/* Flanking Callout Left: Physical Weave */}
          <div
            style={{
              position: "absolute",
              left: "0%",
              bottom: "12%",
              background: "rgba(15, 23, 42, 0.9)",
              border: `1.5px solid rgba(${T.accentRgb}, 0.5)`,
              borderRadius: 16,
              padding: "10px 14px",
              boxShadow: "0 12px 28px rgba(0,0,0,0.6)",
              transform: `scale(${spMask})`,
              opacity: spMask,
            }}
          >
            <div style={{ font: `800 12px ${T.mono}`, color: T.accent, letterSpacing: 1.5 }}>MICRO-FILTRATION</div>
            <div style={{ font: `800 17px ${T.font}`, color: "#FFFFFF", marginTop: 2 }}>Meltblown Non-Woven</div>
            <div style={{ font: `600 13px ${T.font}`, color: T.sub, marginTop: 2 }}>Physical barrier mesh</div>
          </div>

          {/* Flanking Callout Right: 95% Trap Efficiency */}
          <div
            style={{
              position: "absolute",
              right: "0%",
              bottom: "12%",
              background: "rgba(15, 23, 42, 0.9)",
              border: "1.5px solid rgba(74, 222, 128, 0.5)",
              borderRadius: 16,
              padding: "10px 14px",
              textAlign: "right",
              boxShadow: "0 12px 28px rgba(0,0,0,0.6)",
              transform: `scale(${spMask})`,
              opacity: spMask,
            }}
          >
            <div style={{ font: `800 12px ${T.mono}`, color: "#4ADE80", letterSpacing: 1.5 }}>INDEPENDENT OF WIND</div>
            <div style={{ font: `800 17px ${T.font}`, color: "#FFFFFF", marginTop: 2 }}>95% PM2.5 Trapped</div>
            <div style={{ font: `600 13px ${T.font}`, color: T.sub, marginTop: 2 }}>Direct lung seal</div>
          </div>
        </div>
      </div>

      {/* BOTTOM: Follow CTA Banner */}
      <div
        style={{
          width: "100%",
          minHeight: 110,
          background: "linear-gradient(135deg, rgba(34, 211, 238, 0.15) 0%, rgba(15, 23, 42, 0.95) 100%)",
          border: `2px solid ${T.accent}`,
          borderRadius: 22,
          padding: "16px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          boxShadow: `0 16px 40px rgba(0,0,0,0.7), 0 0 35px rgba(${T.accentRgb}, 0.35)`,
          transform: `scale(${spFollow})`,
          opacity: spFollow,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ font: `800 32px ${T.font}`, color: T.accent }}>⚡</div>
          <div>
            <div style={{ font: `800 15px ${T.mono}`, color: T.accent, letterSpacing: 2 }}>REAL PRODUCT INTERNALS</div>
            <div style={{ font: `800 24px ${T.font}`, color: "#FFFFFF", marginTop: 2 }}>Follow {STUDIO.handle}</div>
          </div>
        </div>

        <div
          style={{
            background: T.accent,
            color: "#020617",
            font: `900 16px ${T.mono}`,
            padding: "8px 18px",
            borderRadius: 12,
            letterSpacing: 1.5,
          }}
        >
          SUBSCRIBE
        </div>
      </div>
    </div>
  );
};
