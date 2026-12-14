import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CLAMP, COLORS } from "./theme";

export type AtmosphereMode = "smogCity" | "testingLab" | "windPhysics" | "macroOrgan" | "evidenceSplit";

export const Atmosphere: React.FC<{
  mode: AtmosphereMode;
  plateSrc?: string;
  glowColor?: string;
}> = ({ mode, plateSrc, glowColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Slow ambient drift of light cone
  const glowX = 540 + Math.sin(t * 0.4) * 80;
  const glowY = 700 + Math.cos(t * 0.3) * 60;

  const getGradient = () => {
    switch (mode) {
      case "smogCity":
        return "radial-gradient(ellipse 90% 70% at 50% 35%, #1E293B 0%, #0F172A 55%, #020617 100%)";
      case "testingLab":
        return "radial-gradient(ellipse 85% 65% at 50% 40%, #1E293B 0%, #0F172A 60%, #090D16 100%)";
      case "windPhysics":
        return "radial-gradient(ellipse 90% 70% at 40% 45%, #172554 0%, #0B132B 65%, #030712 100%)";
      case "macroOrgan":
        return "radial-gradient(ellipse 85% 65% at 50% 50%, #450A0A 0%, #2A0808 60%, #090303 100%)";
      case "evidenceSplit":
        return "linear-gradient(180deg, #0F172A 0%, #020617 100%)";
    }
  };

  const primaryGlow = glowColor ?? (mode === "macroOrgan" ? "rgba(239,68,68,0.22)" : "rgba(6,182,212,0.18)");

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bgDark, overflow: "hidden" }}>
      {/* Background radial atmosphere */}
      <AbsoluteFill style={{ background: getGradient() }} />

      {/* Optional real photographic plate with subtle zoom and darken */}
      {plateSrc ? (
        <AbsoluteFill style={{ opacity: 0.38, mixBlendMode: "screen" }}>
          <Img
            src={staticFile(plateSrc)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${1 + t * 0.008})`,
            }}
          />
        </AbsoluteFill>
      ) : null}

      {/* Dynamic ambient volumetric glow */}
      <div
        style={{
          position: "absolute",
          left: glowX - 450,
          top: glowY - 450,
          width: 900,
          height: 900,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${primaryGlow} 0%, transparent 68%)`,
          pointerEvents: "none",
          filter: "blur(60px)",
        }}
      />

      {/* Top and Bottom soft vignette for readability */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(2,6,23,0.75) 0%, transparent 22%, transparent 75%, rgba(2,6,23,0.85) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
