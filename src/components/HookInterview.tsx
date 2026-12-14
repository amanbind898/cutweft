import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme as T } from "../theme";
import { ArchTime } from "../types";

export type HookInterviewProps = {
  el: {
    kind: "hookInterview";
    mythAt?: ArchTime;
    height?: number;
  };
  at: number;
  starts: number[];
};

export const HookInterview: React.FC<HookInterviewProps> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const toAbs = (t?: ArchTime) => {
    if (!t) return at;
    const base = t.s !== undefined ? starts[t.s] ?? at : at;
    return base + t.at;
  };

  const t0 = at;
  const tMyth = toAbs(el.mythAt ?? { s: 1, at: 0.1 });
  const f0 = t0 * fps;
  const fMyth = tMyth * fps;

  // Spring entrance animations
  const spLogo = spring({ frame: frame - f0, fps, config: { damping: 14, stiffness: 120 } });
  const spHero = spring({ frame: frame - (f0 + 6), fps, config: { damping: 14, stiffness: 90 } });

  // Myth stamp slam spring
  const spMyth = spring({ frame: frame - fMyth, fps, config: { damping: 10, stiffness: 160 } });

  // Continuous subtle floating animation for hero character
  const tSec = frame / fps;
  const heroFloat = Math.sin((tSec - t0) * 2.2) * 5;

  const zomatoWordmark = staticFile("logos/zomato-wordmark.svg");
  const heroImg = staticFile("database-types/art/interview-hero.png");

  const H = el.height ?? 1280;

  return (
    <div
      style={{
        position: "relative",
        width: 860,
        height: H,
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        fontFamily: T.font,
      }}
    >
      {/* 1. TOP BRAND HERO: BIG RED RECTANGLE ZOMATO BADGE (NO GLOW, NO TEXT) */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          zIndex: 10,
          marginTop: 14,
        }}
      >
        {/* Big Horizontal Red Rectangle - Sharp, Crisp, Zero Red Glow */}
        <div
          style={{
            width: 520,
            height: 140,
            borderRadius: 30,
            background: "#E23744",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 10px 24px rgba(0,0,0,0.5)", // Crisp neutral drop shadow, no color halo
            transform: `scale(${spLogo})`,
            opacity: spLogo,
          }}
        >
          <Img
            src={zomatoWordmark}
            style={{
              width: 440,
              height: 100,
            }}
          />
        </div>
      </div>

      {/* 2. MIDDLE STAGE: INTERVIEW QUESTION (S:0) -> MYTH SLAM (S:1) */}
      <div
        style={{
          position: "relative",
          width: "100%",
          minHeight: 120,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 15,
        }}
      >
        {frame >= fMyth ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              transform: `scale(${spMyth}) rotate(-2.5deg)`,
              opacity: spMyth,
            }}
          >
            <div
              style={{
                padding: "16px 36px",
                borderRadius: 20,
                background: "linear-gradient(135deg, rgba(239, 68, 68, 0.98), rgba(185, 28, 28, 0.98))",
                border: "3px solid #FCA5A5",
                boxShadow: "0 16px 40px rgba(0,0,0,0.9), 0 0 35px rgba(239, 68, 68, 0.5)",
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}
            >
              <span style={{ fontSize: 32 }}>❌</span>
              <span
                style={{
                  font: `900 28px/1 ${T.font}`,
                  color: "#FFFFFF",
                  letterSpacing: 0.5,
                  whiteSpace: "nowrap",
                }}
              >
                MYTH: "NOSQL IS ALWAYS FASTER"
              </span>
            </div>

            <div
              style={{
                marginTop: 10,
                padding: "6px 18px",
                borderRadius: 10,
                background: "rgba(239, 68, 68, 0.15)",
                border: "1px solid rgba(239, 68, 68, 0.4)",
                color: "#FCA5A5",
                font: `700 15px ${T.mono}`,
                letterSpacing: 0.5,
              }}
            >
              90% OF CANDIDATES FAIL THIS IN INTERVIEWS
            </div>
          </div>
        ) : (
          <div
            style={{
              padding: "10px 24px",
              borderRadius: 14,
              background: "rgba(15, 23, 42, 0.95)",
              border: "2px solid #38BDF8",
              boxShadow: "0 8px 24px rgba(0,0,0,0.6)",
              color: "#38BDF8",
              font: `800 20px ${T.mono}`,
              letterSpacing: 0.5,
              transform: `scale(${spLogo})`,
              opacity: spLogo,
            }}
          >
            ● INTERVIEW: SQL VS NOSQL?
          </div>
        )}
      </div>

      {/* 3. BOTTOM HERO: LARGE 3D CANDIDATE SCENE (GROUNDS THE LOWER FRAME) */}
      <div
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-end",
          transform: `translateY(${heroFloat}px) scale(${spHero})`,
          opacity: spHero,
          zIndex: 5,
        }}
      >
        <Img
          src={heroImg}
          style={{
            width: 860,
            height: 660,
            objectFit: "contain",
            filter: "drop-shadow(0 25px 40px rgba(0,0,0,0.9))",
          }}
        />
      </div>
    </div>
  );
};
