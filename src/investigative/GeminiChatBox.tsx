import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CLAMP, MONO_FONT, TITLE_FONT } from "./theme";

export const GeminiChatBox: React.FC<{
  at?: number;
  highlightModel?: "hydrogen" | "neon" | "carbon" | "all";
}> = ({ at = 0, highlightModel = "all" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sp = spring({
    frame: frame - at,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const menuSp = spring({
    frame: frame - at - 10,
    fps,
    config: { damping: 13, stiffness: 130 },
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 120,
        top: 260,
        width: 840,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `scale(${sp})`,
        opacity: sp,
        zIndex: 25,
      }}
    >
      {/* Title */}
      <div
        style={{
          fontFamily: TITLE_FONT,
          fontSize: 52,
          fontWeight: 400,
          color: "#E3E3E3",
          letterSpacing: -0.5,
          marginBottom: 32,
          textAlign: "center",
        }}
      >
        Where should we start?
      </div>

      {/* Main Gemini Search Input Pill */}
      <div
        style={{
          width: "100%",
          height: 80,
          borderRadius: 999,
          background: "#1E1F20",
          border: "1.5px solid rgba(255, 255, 255, 0.12)",
          boxShadow: "0 10px 30px rgba(0,0,0,0.6)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 20px",
          position: "relative",
        }}
      >
        {/* Left: Plus icon with Google blue dot + Placeholder text */}
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: "50%",
              background: "#282A2C",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#C4C7C5",
              fontSize: 24,
              fontWeight: 300,
              position: "relative",
            }}
          >
            +
            <div
              style={{
                position: "absolute",
                top: 8,
                right: 8,
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: "#4285F4",
              }}
            />
          </div>
          <span style={{ fontFamily: "Inter, sans-serif", fontSize: 20, color: "#8E918F" }}>
            Type @ for connectors, skills and more
          </span>
        </div>

        {/* Right: Model Selector Pill + Mic */}
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              padding: "8px 18px",
              borderRadius: 999,
              background: "#282A2C",
              border: "1px solid rgba(255,255,255,0.15)",
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontFamily: "Inter, sans-serif",
              fontSize: 18,
              fontWeight: 600,
              color: "#E3E3E3",
            }}
          >
            <span>Neon</span>
            <span style={{ fontSize: 13, transform: "rotate(180deg)" }}>▼</span>
          </div>

          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#C4C7C5",
              fontSize: 20,
            }}
          >
            🎙️
          </div>
        </div>
      </div>

      {/* Floating Model Dropdown Card (Exact Gemini Dropdown) */}
      <div
        style={{
          width: 440,
          borderRadius: 24,
          background: "rgba(30, 31, 32, 0.98)",
          border: "2px solid rgba(255, 255, 255, 0.18)",
          boxShadow: "0 25px 60px rgba(0,0,0,0.9), 0 0 40px rgba(66, 133, 244, 0.25)",
          backdropFilter: "blur(20px)",
          padding: "16px 14px",
          display: "flex",
          flexDirection: "column",
          gap: 6,
          alignSelf: "flex-end",
          marginTop: 14,
          marginRight: 10,
          transform: `scale(${menuSp}) translateY(${interpolate(menuSp, [0, 1], [-15, 0])}px)`,
          opacity: menuSp,
        }}
      >
        {/* Model 1: Auto */}
        <div
          style={{
            padding: "10px 14px",
            borderRadius: 14,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <span style={{ fontFamily: "Inter, sans-serif", fontSize: 18, fontWeight: 600, color: "#E3E3E3" }}>
            Auto
          </span>
          <span style={{ fontFamily: "Inter, sans-serif", fontSize: 13, color: "#8E918F" }}>
            Adapts to your needs
          </span>
        </div>

        {/* Model 2: 4 Hydrogen (Highlighted in Cyan/Blue) */}
        <div
          style={{
            padding: "12px 14px",
            borderRadius: 16,
            background: "rgba(66, 133, 244, 0.12)",
            border: "1.5px solid rgba(66, 133, 244, 0.4)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontFamily: "Inter, sans-serif", fontSize: 18, fontWeight: 700, color: "#E3E3E3" }}>
              Everyday help
            </span>
            <span style={{ fontFamily: MONO_FONT, fontSize: 15, fontWeight: 900, color: "#4285F4", letterSpacing: 0.5 }}>
              4 Hydrogen (Z=1)
            </span>
          </div>
          <span
            style={{
              padding: "4px 10px",
              borderRadius: 8,
              background: "rgba(66, 133, 244, 0.2)",
              fontFamily: MONO_FONT,
              fontSize: 12,
              fontWeight: 800,
              color: "#4285F4",
            }}
          >
            SPEED
          </span>
        </div>

        {/* Model 3: 4 Neon (Active / Checked in Magenta) */}
        <div
          style={{
            padding: "12px 14px",
            borderRadius: 16,
            background: "rgba(236, 72, 153, 0.15)",
            border: "1.5px solid #EC4899",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ color: "#F472B6", fontSize: 16, fontWeight: 900 }}>✓</span>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontFamily: "Inter, sans-serif", fontSize: 18, fontWeight: 700, color: "#FFFFFF" }}>
                  Deeper analysis
                </span>
                <span
                  style={{
                    padding: "2px 8px",
                    borderRadius: 999,
                    background: "rgba(236, 72, 153, 0.3)",
                    fontFamily: MONO_FONT,
                    fontSize: 11,
                    fontWeight: 900,
                    color: "#F472B6",
                  }}
                >
                  NEW
                </span>
              </div>
              <span style={{ fontFamily: MONO_FONT, fontSize: 15, fontWeight: 900, color: "#F472B6", letterSpacing: 0.5 }}>
                4 Neon (Z=10)
              </span>
            </div>
          </div>
          <span
            style={{
              padding: "4px 10px",
              borderRadius: 8,
              background: "rgba(236, 72, 153, 0.25)",
              fontFamily: MONO_FONT,
              fontSize: 12,
              fontWeight: 800,
              color: "#F472B6",
            }}
          >
            BALANCED
          </span>
        </div>

        {/* Model 4: 4 Carbon (Highlighted in Amber/Gold) */}
        <div
          style={{
            padding: "12px 14px",
            borderRadius: 16,
            background: "rgba(245, 158, 11, 0.12)",
            border: "1.5px solid rgba(245, 158, 11, 0.4)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 16 }}>🔒</span>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontFamily: "Inter, sans-serif", fontSize: 18, fontWeight: 700, color: "#E3E3E3" }}>
                Code & complex work
              </span>
              <span style={{ fontFamily: MONO_FONT, fontSize: 15, fontWeight: 900, color: "#FBBF24", letterSpacing: 0.5 }}>
                4 Carbon (Z=6)
              </span>
            </div>
          </div>
          <span
            style={{
              padding: "4px 10px",
              borderRadius: 8,
              background: "rgba(245, 158, 11, 0.2)",
              fontFamily: MONO_FONT,
              fontSize: 12,
              fontWeight: 800,
              color: "#FBBF24",
            }}
          >
            REASONING
          </span>
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: "rgba(255, 255, 255, 0.1)", margin: "4px 0" }} />

        {/* Thinking level row */}
        <div
          style={{
            padding: "8px 14px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span style={{ fontFamily: "Inter, sans-serif", fontSize: 16, color: "#C4C7C5" }}>
            Thinking level
          </span>
          <span style={{ fontSize: 16, color: "#8E918F" }}>▶</span>
        </div>
      </div>
    </div>
  );
};
