import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme as T } from "../../theme";
import { clamp } from "../../anim";

export const Ch1Origin: React.FC<{ activeSentenceIndex?: number }> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Animations
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 180 } });

  // 10-Day Counter animation
  const counterVal = Math.min(10, Math.floor(interpolate(frame, [15, 65], [1, 10], clamp)));

  // Evolution Pills reveal
  const pill1 = interpolate(frame, [45, 60], [0, 1], clamp);
  const pill2 = interpolate(frame, [70, 85], [0, 1], clamp);
  const pill3 = interpolate(frame, [95, 110], [0, 1], clamp);

  // Myth Card reveal
  const mythReveal = interpolate(frame, [120, 150], [0, 1], {
    ...clamp,
    easing: (x) => 1 - Math.pow(1 - x, 3),
  });

  // Stamp impact at frame 170
  const stampSpring = spring({ frame: frame - 170, fps, config: { damping: 10, stiffness: 260 } });

  return (
    <AbsoluteFill style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          width: 1720,
          height: 820,
          marginTop: 40,
          display: "grid",
          gridTemplateColumns: "1fr 1.15fr",
          gap: 36,
          opacity: enter,
          transform: `scale(${0.96 + 0.04 * enter})`,
        }}
      >
        {/* LEFT PANEL: 1995 Retro Netscape Browser */}
        <div
          style={{
            background: "rgba(15, 23, 42, 0.94)",
            borderRadius: 24,
            border: "1px solid rgba(255, 255, 255, 0.1)",
            boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
            padding: 28,
            display: "flex",
            flexDirection: "column",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Retro Window Top Bar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
              paddingBottom: 16,
              marginBottom: 20,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#EF4444" }} />
              <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#F59E0B" }} />
              <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#10B981" }} />
              <span
                style={{
                  fontFamily: T.mono,
                  fontSize: 13,
                  color: T.muted,
                  marginLeft: 12,
                }}
              >
                Netscape Navigator 1.0 (May 1995)
              </span>
            </div>
            <div
              style={{
                fontFamily: T.mono,
                fontSize: 11,
                color: T.accent,
                background: "rgba(34, 211, 238, 0.1)",
                padding: "3px 8px",
                borderRadius: 6,
              }}
            >
              BRENDAN EICH
            </div>
          </div>

          {/* Browser Address Bar */}
          <div
            style={{
              background: "rgba(2, 6, 23, 0.6)",
              border: "1px solid rgba(255, 255, 255, 0.06)",
              borderRadius: 10,
              padding: "8px 16px",
              fontFamily: T.mono,
              fontSize: 13,
              color: "#94A3B8",
              marginBottom: 24,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span style={{ color: T.accent }}>http://</span>
            <span>home.netscape.com/proto/mocha.js</span>
          </div>

          {/* 10-Day Prototype Counter Box */}
          <div
            style={{
              flex: 1,
              background: "radial-gradient(ellipse at center, rgba(34, 211, 238, 0.07), rgba(15, 23, 42, 0.4))",
              border: "1px solid rgba(34, 211, 238, 0.2)",
              borderRadius: 18,
              padding: 24,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              position: "relative",
            }}
          >
            <div
              style={{
                fontFamily: T.mono,
                fontSize: 14,
                fontWeight: 700,
                letterSpacing: 2,
                color: T.accent,
                textTransform: "uppercase",
                marginBottom: 12,
              }}
            >
              ⚡ RAPID PROTOTYPE TIMELINE
            </div>

            <div
              style={{
                fontFamily: T.font,
                fontSize: 96,
                fontWeight: 900,
                color: "#FFFFFF",
                lineHeight: 1,
                display: "flex",
                alignItems: "baseline",
                gap: 16,
                textShadow: `0 0 35px ${T.accent}`,
              }}
            >
              <span>{counterVal}</span>
              <span style={{ fontSize: 36, color: T.accent, fontWeight: 700 }}>DAYS</span>
            </div>

            <div
              style={{
                fontFamily: T.mono,
                fontSize: 13,
                color: T.muted,
                marginTop: 16,
                letterSpacing: 1,
              }}
            >
              May 1995 • Mocha Written from Scratch
            </div>
          </div>

          {/* Name Evolution Horizontal Strip */}
          <div
            style={{
              marginTop: 20,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
            }}
          >
            <div
              style={{
                flex: 1,
                background: "rgba(255, 255, 255, 0.04)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                borderRadius: 12,
                padding: "10px 14px",
                textAlign: "center",
                opacity: pill1,
                transform: `translateY(${(1 - pill1) * 12}px)`,
              }}
            >
              <div style={{ fontFamily: T.mono, fontSize: 10, color: T.muted }}>MAY 1995</div>
              <div style={{ fontFamily: T.font, fontSize: 16, fontWeight: 700, color: "#FFFFFF" }}>Mocha</div>
            </div>

            <span style={{ color: T.muted, fontSize: 14, opacity: pill2 }}>➔</span>

            <div
              style={{
                flex: 1,
                background: "rgba(255, 255, 255, 0.04)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                borderRadius: 12,
                padding: "10px 14px",
                textAlign: "center",
                opacity: pill2,
                transform: `translateY(${(1 - pill2) * 12}px)`,
              }}
            >
              <div style={{ fontFamily: T.mono, fontSize: 10, color: T.muted }}>SEP 1995</div>
              <div style={{ fontFamily: T.font, fontSize: 16, fontWeight: 700, color: "#FFFFFF" }}>LiveScript</div>
            </div>

            <span style={{ color: T.muted, fontSize: 14, opacity: pill3 }}>➔</span>

            <div
              style={{
                flex: 1.2,
                background: "rgba(34, 211, 238, 0.12)",
                border: "1px solid rgba(34, 211, 238, 0.35)",
                borderRadius: 12,
                padding: "10px 14px",
                textAlign: "center",
                opacity: pill3,
                transform: `translateY(${(1 - pill3) * 12}px)`,
                boxShadow: "0 0 16px rgba(34, 211, 238, 0.15)",
              }}
            >
              <div style={{ fontFamily: T.mono, fontSize: 10, color: T.accent }}>DEC 1995</div>
              <div style={{ fontFamily: T.font, fontSize: 16, fontWeight: 800, color: T.accent }}>JavaScript</div>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: Java vs JavaScript & The Myth */}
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
            position: "relative",
            overflow: "hidden",
            opacity: mythReveal,
            transform: `translateY(${(1 - mythReveal) * 20}px)`,
          }}
        >
          {/* Header */}
          <div>
            <div
              style={{
                fontFamily: T.mono,
                fontSize: 13,
                fontWeight: 700,
                color: "#F43F5E",
                letterSpacing: 2,
                textTransform: "uppercase",
                marginBottom: 8,
              }}
            >
              THE BIGGEST MARKETING MYTH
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
              Java <span style={{ color: "#F43F5E" }}>≠</span> JavaScript
            </div>
          </div>

          {/* Comparison Table */}
          <div
            style={{
              background: "rgba(2, 6, 23, 0.5)",
              borderRadius: 16,
              border: "1px solid rgba(255, 255, 255, 0.08)",
              overflow: "hidden",
              margin: "24px 0",
            }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                background: "rgba(255, 255, 255, 0.04)",
                borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
                padding: "14px 24px",
                fontFamily: T.mono,
                fontSize: 14,
                fontWeight: 700,
              }}
            >
              <span style={{ color: "#F59E0B" }}>☕ JAVA</span>
              <span style={{ color: T.accent }}>⚡ JAVASCRIPT</span>
            </div>

            {[
              ["Sun Microsystems (1995)", "Netscape Communications"],
              ["Compiled to JVM Bytecode", "Browser JIT-Compiled"],
              ["Strictly Class-based OOP", "Dynamic Prototype-based"],
              ["Enterprise Backends", "The Web's Native Language"],
            ].map(([c1, c2], i) => (
              <div
                key={i}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  padding: "12px 24px",
                  borderBottom: i < 3 ? "1px solid rgba(255, 255, 255, 0.04)" : "none",
                  fontFamily: T.mono,
                  fontSize: 13,
                  color: "#CBD5E1",
                }}
              >
                <span>{c1}</span>
                <span style={{ color: "#E2E8F0" }}>{c2}</span>
              </div>
            ))}
          </div>

          {/* Punchline Quote & Stamp */}
          <div
            style={{
              background: "rgba(244, 63, 94, 0.08)",
              border: "1px solid rgba(244, 63, 94, 0.25)",
              borderRadius: 16,
              padding: "18px 24px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              position: "relative",
            }}
          >
            <div>
              <div style={{ fontFamily: T.font, fontSize: 18, fontWeight: 700, color: "#FFFFFF" }}>
                "Java is to JavaScript as Car is to Carpet."
              </div>
              <div style={{ fontFamily: T.mono, fontSize: 12, color: T.muted, marginTop: 4 }}>
                Pure marketing gimmick to leverage 1995 Java hype.
              </div>
            </div>

            {/* Impact Stamp */}
            {stampSpring > 0.05 && (
              <div
                style={{
                  position: "absolute",
                  right: 20,
                  transform: `rotate(-12deg) scale(${stampSpring})`,
                  border: "3px solid #EF4444",
                  color: "#EF4444",
                  fontFamily: T.mono,
                  fontWeight: 900,
                  fontSize: 20,
                  letterSpacing: 2,
                  padding: "6px 16px",
                  borderRadius: 8,
                  background: "rgba(239, 68, 68, 0.15)",
                  boxShadow: "0 0 20px rgba(239, 68, 68, 0.3)",
                }}
              >
                CAR ≠ CARPET
              </div>
            )}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
