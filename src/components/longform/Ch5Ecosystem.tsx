import { STUDIO } from "../../studio.config";
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme as T } from "../../theme";
import { clamp } from "../../anim";

export const Ch5Ecosystem: React.FC<{ activeSentenceIndex?: number }> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Staggered reveals
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 180 } });

  // Satellite node reveals
  const nodeServer = interpolate(frame, [20, 45], [0, 1], clamp);
  const nodeDesktop = interpolate(frame, [50, 75], [0, 1], clamp);
  const nodeMobile = interpolate(frame, [80, 105], [0, 1], clamp);

  // Mystery Teaser Box Reveal
  const teaserIn = interpolate(frame, [120, 150], [0, 1], {
    ...clamp,
    easing: (x) => 1 - Math.pow(1 - x, 3),
  });

  return (
    <AbsoluteFill style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          width: 1720,
          height: 820,
          marginTop: 40,
          display: "grid",
          gridTemplateColumns: "1.15fr 1fr",
          gap: 36,
          opacity: enter,
        }}
      >
        {/* LEFT PANEL: MODERN JS ECOSYSTEM CONSTELLATION */}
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
              2009 TO PRESENT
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
              Beyond the Browser: Everywhere
            </div>
          </div>

          {/* Ecosystem Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, margin: "20px 0" }}>
            {/* 1. Browser Core */}
            <div
              style={{
                background: "rgba(34, 211, 238, 0.08)",
                border: "1px solid rgba(34, 211, 238, 0.3)",
                borderRadius: 18,
                padding: "20px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                <span style={{ fontSize: 24 }}>🌐</span>
                <span style={{ fontFamily: T.font, fontSize: 18, fontWeight: 700, color: "#FFFFFF" }}>
                  The Browser
                </span>
              </div>
              <div style={{ fontFamily: T.mono, fontSize: 12, color: T.accent }}>
                V8 • JavaScriptCore • SpiderMonkey
              </div>
              <div style={{ fontFamily: T.mono, fontSize: 12, color: T.muted, marginTop: 6 }}>
                DOM manipulation, client rendering, WebGL & Canvas.
              </div>
            </div>

            {/* 2. Server (Node.js) */}
            <div
              style={{
                background: "rgba(16, 185, 129, 0.08)",
                border: "1px solid rgba(16, 185, 129, 0.3)",
                borderRadius: 18,
                padding: "20px",
                opacity: nodeServer,
                transform: `scale(${0.92 + 0.08 * nodeServer})`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                <span style={{ fontSize: 24 }}>⚡</span>
                <span style={{ fontFamily: T.font, fontSize: 18, fontWeight: 700, color: "#FFFFFF" }}>
                  Backend Servers
                </span>
              </div>
              <div style={{ fontFamily: T.mono, fontSize: 12, color: "#10B981" }}>
                Node.js (Ryan Dahl, 2009) • Bun
              </div>
              <div style={{ fontFamily: T.mono, fontSize: 12, color: T.muted, marginTop: 6 }}>
                High-throughput APIs, streaming microservices & database I/O.
              </div>
            </div>

            {/* 3. Desktop (Electron) */}
            <div
              style={{
                background: "rgba(99, 102, 241, 0.08)",
                border: "1px solid rgba(99, 102, 241, 0.3)",
                borderRadius: 18,
                padding: "20px",
                opacity: nodeDesktop,
                transform: `scale(${0.92 + 0.08 * nodeDesktop})`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                <span style={{ fontSize: 24 }}>💻</span>
                <span style={{ fontFamily: T.font, fontSize: 18, fontWeight: 700, color: "#FFFFFF" }}>
                  Desktop Apps
                </span>
              </div>
              <div style={{ fontFamily: T.mono, fontSize: 12, color: "#818CF8" }}>
                Electron • Tauri
              </div>
              <div style={{ fontFamily: T.mono, fontSize: 12, color: T.muted, marginTop: 6 }}>
                VS Code, Slack, Discord, Figma — all powered by JS.
              </div>
            </div>

            {/* 4. Mobile (React Native) */}
            <div
              style={{
                background: "rgba(244, 63, 94, 0.08)",
                border: "1px solid rgba(244, 63, 94, 0.3)",
                borderRadius: 18,
                padding: "20px",
                opacity: nodeMobile,
                transform: `scale(${0.92 + 0.08 * nodeMobile})`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                <span style={{ fontSize: 24 }}>📱</span>
                <span style={{ fontFamily: T.font, fontSize: 18, fontWeight: 700, color: "#FFFFFF" }}>
                  Mobile Native
                </span>
              </div>
              <div style={{ fontFamily: T.mono, fontSize: 12, color: "#FB7185" }}>
                React Native • Expo
              </div>
              <div style={{ fontFamily: T.mono, fontSize: 12, color: T.muted, marginTop: 6 }}>
                Cross-platform native iOS & Android applications.
              </div>
            </div>
          </div>

          {/* Bottom Summary Pill */}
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
            <span>Standard: ECMA-262 (Yearly releases: ES2015 to ES2026)</span>
            <span style={{ color: "#10B981" }}>✓ Universal Runtime</span>
          </div>
        </div>

        {/* RIGHT PANEL: THE SINGLE-THREADED MYSTERY & EP 1 TEASER */}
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
            opacity: teaserIn,
            transform: `translateY(${(1 - teaserIn) * 20}px)`,
          }}
        >
          {/* Header */}
          <div>
            <div
              style={{
                fontFamily: T.mono,
                fontSize: 13,
                fontWeight: 700,
                color: "#F59E0B",
                letterSpacing: 2,
                textTransform: "uppercase",
                marginBottom: 8,
              }}
            >
              THE SINGLE-THREADED PARADOX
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
              Ek Time Pe Sirf Ek Kaam...
            </div>
          </div>

          {/* Call Stack Visual Box */}
          <div
            style={{
              background: "rgba(2, 6, 23, 0.6)",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              borderRadius: 18,
              padding: "24px",
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontFamily: T.mono, fontSize: 13, color: T.muted }}>V8 EXECUTION CONTEXT</span>
              <span
                style={{
                  fontFamily: T.mono,
                  fontSize: 11,
                  color: "#F59E0B",
                  background: "rgba(245, 158, 11, 0.15)",
                  padding: "3px 10px",
                  borderRadius: 6,
                }}
              >
                SINGLE CALL STACK
              </span>
            </div>

            <div
              style={{
                background: "rgba(245, 158, 11, 0.08)",
                border: "1px dashed rgba(245, 158, 11, 0.35)",
                borderRadius: 12,
                padding: "16px",
                fontFamily: T.font,
                fontSize: 16,
                color: "#FDE68A",
                lineHeight: 1.5,
              }}
            >
              JavaScript can only execute <strong>one line of code</strong> at a time.
              <br />
              <span style={{ fontSize: 14, color: "#E2E8F0" }}>
                Agar stack busy hai, toh buttons click kaise hote hain aur UI hang kyun nahi hota?
              </span>
            </div>
          </div>

          {/* Teaser CTA Card */}
          <div
            style={{
              background: "linear-gradient(135deg, rgba(34, 211, 238, 0.15), rgba(99, 102, 241, 0.15))",
              border: "1px solid rgba(34, 211, 238, 0.4)",
              borderRadius: 20,
              padding: "24px",
              display: "flex",
              flexDirection: "column",
              gap: 10,
              boxShadow: "0 10px 30px rgba(34, 211, 238, 0.15)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span
                style={{
                  fontFamily: T.mono,
                  fontSize: 12,
                  fontWeight: 800,
                  letterSpacing: 2,
                  color: T.accent,
                  textTransform: "uppercase",
                }}
              >
                UP NEXT · EPISODE 1
              </span>
              <span style={{ fontSize: 20 }}>👉</span>
            </div>
            <div style={{ fontFamily: T.font, fontSize: 22, fontWeight: 900, color: "#FFFFFF" }}>
              Call Stack & The Event Loop
            </div>
            <div style={{ fontFamily: T.mono, fontSize: 13, color: T.muted }}>
              More on {STUDIO.handle} • Hit Subscribe!
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
