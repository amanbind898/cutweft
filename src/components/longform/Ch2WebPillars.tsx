import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme as T } from "../../theme";
import { clamp } from "../../anim";

export const Ch2WebPillars: React.FC<{ activeSentenceIndex?: number }> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Staggered reveals of the 3 layers
  const htmlIn = interpolate(frame, [15, 35], [0, 1], clamp);
  const cssIn = interpolate(frame, [45, 65], [0, 1], clamp);
  const jsIn = interpolate(frame, [75, 95], [0, 1], clamp);

  // Like button click interaction at frame 110
  const clickT = frame - 110;
  const isClicked = frame >= 110;
  const clickSquish = isClicked
    ? spring({ frame: clickT, fps, config: { damping: 10, stiffness: 350 } })
    : 0;

  // Ripple effect
  const rippleScale = isClicked ? interpolate(clickT, [0, 30], [1, 2.5], clamp) : 1;
  const rippleOpacity = isClicked ? interpolate(clickT, [0, 30], [0.8, 0], clamp) : 0;

  // Counter 41 -> 42
  const likesCount = isClicked ? 42 : 41;

  // Network API call indicator
  const apiCallIn = interpolate(frame, [130, 150], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          width: 1720,
          height: 820,
          marginTop: 40,
          display: "grid",
          gridTemplateColumns: "1.1fr 1fr",
          gap: 36,
        }}
      >
        {/* LEFT PANEL: 3 PILLARS ARCHITECTURE */}
        <div
          style={{
            background: "rgba(15, 23, 42, 0.94)",
            borderRadius: 24,
            border: "1px solid rgba(255, 255, 255, 0.1)",
            boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
            padding: 32,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div
              style={{
                fontFamily: T.mono,
                fontSize: 13,
                fontWeight: 700,
                color: T.accent,
                letterSpacing: 2,
                textTransform: "uppercase",
                marginBottom: 8,
              }}
            >
              CORE WEB ARCHITECTURE
            </div>
            <div
              style={{
                fontFamily: T.font,
                fontSize: 34,
                fontWeight: 800,
                color: "#FFFFFF",
                letterSpacing: -0.5,
              }}
            >
              The 3 Pillars of Modern Web
            </div>
          </div>

          {/* 3 Staggered Layers */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16, margin: "20px 0" }}>
            {/* 1. HTML */}
            <div
              style={{
                background: "rgba(239, 68, 68, 0.08)",
                border: "1px solid rgba(239, 68, 68, 0.25)",
                borderRadius: 16,
                padding: "16px 20px",
                display: "flex",
                alignItems: "center",
                gap: 20,
                opacity: htmlIn,
                transform: `translateX(${(1 - htmlIn) * -20}px)`,
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 10,
                  background: "rgba(239, 68, 68, 0.2)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: T.mono,
                  fontWeight: 900,
                  color: "#EF4444",
                }}
              >
                01
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: T.font, fontSize: 18, fontWeight: 700, color: "#FFFFFF" }}>
                  HTML (Structure)
                </div>
                <div style={{ fontFamily: T.mono, fontSize: 13, color: T.muted, marginTop: 2 }}>
                  Defines elements: `&lt;button&gt;Like&lt;/button&gt;` exists on the DOM.
                </div>
              </div>
            </div>

            {/* 2. CSS */}
            <div
              style={{
                background: "rgba(59, 130, 246, 0.08)",
                border: "1px solid rgba(59, 130, 246, 0.25)",
                borderRadius: 16,
                padding: "16px 20px",
                display: "flex",
                alignItems: "center",
                gap: 20,
                opacity: cssIn,
                transform: `translateX(${(1 - cssIn) * -20}px)`,
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 10,
                  background: "rgba(59, 130, 246, 0.2)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: T.mono,
                  fontWeight: 900,
                  color: "#3B82F6",
                }}
              >
                02
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: T.font, fontSize: 18, fontWeight: 700, color: "#FFFFFF" }}>
                  CSS (Presentation)
                </div>
                <div style={{ fontFamily: T.mono, fontSize: 13, color: T.muted, marginTop: 2 }}>
                  Gives beauty: gradients, glassmorphism, padding, heart icon & shadow.
                </div>
              </div>
            </div>

            {/* 3. JavaScript */}
            <div
              style={{
                background: "rgba(34, 211, 238, 0.12)",
                border: "1px solid rgba(34, 211, 238, 0.4)",
                borderRadius: 16,
                padding: "16px 20px",
                display: "flex",
                alignItems: "center",
                gap: 20,
                opacity: jsIn,
                transform: `translateX(${(1 - jsIn) * -20}px)`,
                boxShadow: "0 0 25px rgba(34, 211, 238, 0.15)",
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 10,
                  background: "rgba(34, 211, 238, 0.25)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: T.mono,
                  fontWeight: 900,
                  color: T.accent,
                }}
              >
                03
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: T.font, fontSize: 18, fontWeight: 800, color: T.accent }}>
                  JavaScript (Logic & State)
                </div>
                <div style={{ fontFamily: T.mono, fontSize: 13, color: "#E2E8F0", marginTop: 2 }}>
                  Injects life: event listeners, state updates (41 → 42) & background sync.
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Code Chip */}
          <div
            style={{
              background: "rgba(2, 6, 23, 0.6)",
              borderRadius: 12,
              border: "1px solid rgba(255, 255, 255, 0.08)",
              padding: "12px 20px",
              fontFamily: T.mono,
              fontSize: 13,
              color: T.accent,
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <span>button.addEventListener('click', () =&gt; likes++);</span>
            <span style={{ color: "#10B981" }}>// Active Listener</span>
          </div>
        </div>

        {/* RIGHT PANEL: LIVE BROWSER INTERACTION */}
        <div
          style={{
            background: "rgba(15, 23, 42, 0.94)",
            borderRadius: 24,
            border: "1px solid rgba(255, 255, 255, 0.1)",
            boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
            padding: 32,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            alignItems: "center",
            position: "relative",
          }}
        >
          {/* Header */}
          <div style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: T.mono, fontSize: 13, color: T.muted }}>CLIENT-SIDE DOM INTERACTION</span>
            <span
              style={{
                fontFamily: T.mono,
                fontSize: 11,
                color: isClicked ? "#10B981" : T.muted,
                background: isClicked ? "rgba(16, 185, 129, 0.15)" : "rgba(255,255,255,0.05)",
                padding: "3px 10px",
                borderRadius: 6,
                border: `1px solid ${isClicked ? "rgba(16, 185, 129, 0.3)" : "transparent"}`,
              }}
            >
              {isClicked ? "EVENT TRIGGERED" : "LISTENING..."}
            </span>
          </div>

          {/* Center Interactive Button Demo */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
            }}
          >
            {/* Ripple ring on click */}
            {isClicked && (
              <div
                style={{
                  position: "absolute",
                  width: 140,
                  height: 60,
                  borderRadius: 30,
                  border: `2px solid ${T.accent}`,
                  transform: `scale(${rippleScale})`,
                  opacity: rippleOpacity,
                  pointerEvents: "none",
                }}
              />
            )}

            {/* Like Button */}
            <div
              style={{
                background: "linear-gradient(135deg, #F43F5E 0%, #E11D48 100%)",
                borderRadius: 36,
                padding: "16px 42px",
                display: "flex",
                alignItems: "center",
                gap: 16,
                boxShadow: isClicked
                  ? "0 0 35px rgba(244, 63, 94, 0.6)"
                  : "0 10px 30px rgba(244, 63, 94, 0.35)",
                transform: `scale(${1 - clickSquish * 0.12})`,
                transition: "all 0.1s ease",
              }}
            >
              <span style={{ fontSize: 32 }}>❤️</span>
              <span
                style={{
                  fontFamily: T.font,
                  fontSize: 34,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  letterSpacing: 1,
                }}
              >
                {likesCount}
              </span>
            </div>

            <div
              style={{
                fontFamily: T.mono,
                fontSize: 12,
                color: T.muted,
                marginTop: 20,
                letterSpacing: 1,
              }}
            >
              {isClicked ? "State: likes = 42 (Mutated)" : "State: likes = 41 (Initial)"}
            </div>
          </div>

          {/* Bottom Telemetry Card: Background API Network Sync */}
          <div
            style={{
              width: "100%",
              background: "rgba(2, 6, 23, 0.6)",
              borderRadius: 16,
              border: "1px solid rgba(255, 255, 255, 0.08)",
              padding: "16px 20px",
              opacity: apiCallIn,
              transform: `translateY(${(1 - apiCallIn) * 12}px)`,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: "#10B981",
                    boxShadow: "0 0 10px #10B981",
                  }}
                />
                <span style={{ fontFamily: T.mono, fontSize: 13, color: "#FFFFFF", fontWeight: 700 }}>
                  POST /api/v1/posts/42/like
                </span>
              </div>
              <span
                style={{
                  fontFamily: T.mono,
                  fontSize: 12,
                  color: "#10B981",
                  background: "rgba(16, 185, 129, 0.15)",
                  padding: "2px 8px",
                  borderRadius: 4,
                }}
              >
                200 OK (14ms)
              </span>
            </div>
            <div style={{ fontFamily: T.mono, fontSize: 12, color: T.muted, marginTop: 8 }}>
              Asynchronous non-blocking fetch handled via Browser Web APIs
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
