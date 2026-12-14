import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CLAMP, COLORS, MONO_FONT, TITLE_FONT } from "./theme";
import { VerdictStamp } from "./VerdictStamp";

export const SplitVerdictCard: React.FC<{
  at: number;
  stampAt: number;
}> = ({ at, stampAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sp = spring({
    frame: frame - at,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const locketImg = staticFile("pollution-locket-tech/art/locket.png");
  const n95Img = staticFile("pollution-locket-tech/art/n95-mask.png");

  const opacity = interpolate(frame, [at, at + 6], [0, 1], CLAMP);
  const ty = interpolate(sp, [0, 1], [40, 0]);

  return (
    <div
      style={{
        position: "absolute",
        left: 120,
        top: 480,
        width: 840,
        height: 720,
        opacity,
        transform: `translateY(${ty}px)`,
        display: "flex",
        gap: 24,
        zIndex: 30,
      }}
    >
      {/* LEFT: GIMMICK CARD */}
      <div
        style={{
          flex: 1,
          borderRadius: 24,
          background: "rgba(15, 23, 42, 0.9)",
          border: `2px solid ${COLORS.hazardRedBorder}`,
          boxShadow: "0 20px 40px rgba(0,0,0,0.8), 0 0 25px rgba(239,68,68,0.25)",
          padding: "24px 20px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            fontFamily: MONO_FONT,
            fontSize: 20,
            fontWeight: 800,
            color: COLORS.hazardRed,
            letterSpacing: 2,
            textTransform: "uppercase",
            marginBottom: 12,
          }}
        >
          ₹3,000 LOCKET
        </div>

        <div style={{ width: 180, height: 260, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Img
            src={locketImg}
            style={{
              height: "100%",
              objectFit: "contain",
              filter: "drop-shadow(0 15px 25px rgba(0,0,0,0.8))",
            }}
          />
        </div>

        <div
          style={{
            fontFamily: TITLE_FONT,
            fontSize: 34,
            fontWeight: 800,
            color: COLORS.textMuted,
            textAlign: "center",
            marginTop: 18,
            lineHeight: 1.2,
          }}
        >
          0% OUTDOOR AIRFLOW DEFENSE
        </div>

        {/* Slam Stamp positioned cleanly below the text label in the open card space */}
        <VerdictStamp text="USELESS ❌" tone="danger" x={20} y={490} at={stampAt} rot={-8} />
      </div>

      {/* RIGHT: PROVEN DEFENSE CARD */}
      <div
        style={{
          flex: 1,
          borderRadius: 24,
          background: "rgba(15, 23, 42, 0.9)",
          border: `2px solid ${COLORS.safetyGreenBorder}`,
          boxShadow: "0 20px 40px rgba(0,0,0,0.8), 0 0 25px rgba(16,185,129,0.25)",
          padding: "24px 20px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            fontFamily: MONO_FONT,
            fontSize: 20,
            fontWeight: 800,
            color: COLORS.safetyGreen,
            letterSpacing: 2,
            textTransform: "uppercase",
            marginBottom: 12,
          }}
        >
          ₹50 N95 RESPIRATOR
        </div>

        <div style={{ width: 220, height: 260, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Img
            src={n95Img}
            style={{
              width: "100%",
              objectFit: "contain",
              filter: "drop-shadow(0 15px 25px rgba(0,0,0,0.8))",
            }}
          />
        </div>

        <div
          style={{
            fontFamily: TITLE_FONT,
            fontSize: 34,
            fontWeight: 800,
            color: COLORS.safetyGreen,
            textAlign: "center",
            marginTop: 18,
            lineHeight: 1.2,
          }}
        >
          95% TRUE PHYSICAL FILTRATION
        </div>

        {/* Slam Stamp positioned cleanly below the text label in the open card space */}
        <VerdictStamp text="PROVEN ✅" tone="safe" x={24} y={490} at={stampAt + 8} rot={6} />
      </div>
    </div>
  );
};
