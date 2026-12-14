import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme as T } from "../theme";
import { ArchTime } from "../types";

export type PolyglotArchProps = {
  el: {
    kind: "polyglotArch";
    height?: number;
    pulseAt?: ArchTime;
    badgeAt?: ArchTime;
  };
  at: number;
  starts: number[];
};

export const PolyglotArchitecture: React.FC<PolyglotArchProps> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const toAbs = (t?: ArchTime) => {
    if (!t) return at;
    const base = t.s !== undefined ? starts[t.s] ?? at : at;
    return base + t.at;
  };

  const t0 = at;
  const tBadges = toAbs(el.badgeAt ?? { at: 0.4 });
  const f0 = t0 * fps;
  const fBadges = tBadges * fps;

  // Spring entrance animations
  const spTop = spring({ frame: frame - f0, fps, config: { damping: 14, stiffness: 100 } });
  const spLeft = spring({ frame: frame - (f0 + 6), fps, config: { damping: 14, stiffness: 100 } });
  const spMid = spring({ frame: frame - (f0 + 10), fps, config: { damping: 14, stiffness: 100 } });
  const spRight = spring({ frame: frame - (f0 + 14), fps, config: { damping: 14, stiffness: 100 } });
  const spBadge = spring({ frame: frame - fBadges, fps, config: { damping: 12, stiffness: 90 } });

  // Continuous pipeline request pulse loop
  const loopT = (frame / fps) % 1.5;
  const p1 = (loopT / 1.5);
  const p2 = ((loopT + 0.5) % 1.5) / 1.5;

  const zomatoLogo = staticFile("logos/zomato.svg");
  const pgLogo = staticFile("logos/postgresql.svg");
  const mongoLogo = staticFile("logos/mongodb.svg");
  const redisLogo = staticFile("logos/redis.svg");

  // Expanded height to gracefully occupy the full viewport without dead space
  const H = el.height ?? 1180;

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
      {/* 1. TOP HERO NODE: ZOMATO PRODUCTION GATEWAY */}
      <div
        style={{
          width: 640,
          padding: "18px 28px",
          borderRadius: 24,
          background: "linear-gradient(135deg, rgba(30, 41, 59, 0.98), rgba(15, 23, 42, 0.98))",
          border: "3px solid #E23744",
          boxShadow: "0 18px 45px rgba(0,0,0,0.85), 0 0 35px rgba(226, 55, 68, 0.4)",
          display: "flex",
          alignItems: "center",
          gap: 22,
          transform: `scale(${spTop})`,
          opacity: spTop,
          zIndex: 10,
        }}
      >
        {/* Red Zomato Brand Emblem */}
        <div
          style={{
            width: 76,
            height: 76,
            borderRadius: 20,
            background: "#E23744",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 8px 22px rgba(226, 55, 68, 0.55)",
            flexShrink: 0,
          }}
        >
          <Img src={zomatoLogo} style={{ width: 48, height: 48, filter: "brightness(0) invert(1)" }} />
        </div>

        {/* Node Labels */}
        <div style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }}>
          <div style={{ font: `800 34px/1.1 ${T.font}`, color: "#FFFFFF", letterSpacing: -0.5 }}>
            Zomato Production Engine
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 6 }}>
            <span
              style={{
                width: 11,
                height: 11,
                borderRadius: "50%",
                background: "#22C55E",
                boxShadow: "0 0 12px #22C55E",
              }}
            />
            <span style={{ font: `700 20px ${T.mono}`, color: "#94A3B8" }}>
              Live Polyglot Gateway · 50k req/s
            </span>
          </div>
        </div>
      </div>

      {/* 2. PIPELINE INTERCONNECT GRAPH (SVG) */}
      <svg
        style={{
          position: "absolute",
          top: 95,
          left: 0,
          width: 860,
          height: 340,
          pointerEvents: "none",
          zIndex: 2,
        }}
      >
        <defs>
          <linearGradient id="pipePg" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E23744" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id="pipeMongo" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E23744" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#4ADE80" stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id="pipeRedis" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E23744" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#F87171" stopOpacity="0.9" />
          </linearGradient>
        </defs>

        {/* Left Curve: Gateway (430, 20) -> PG (134, 330) */}
        <path
          d="M 430 20 C 430 180, 134 140, 134 330"
          fill="none"
          stroke="url(#pipePg)"
          strokeWidth="4"
          strokeDasharray="8 6"
          opacity={0.85}
        />
        {/* Center Line: Gateway (430, 20) -> Mongo (430, 330) */}
        <path
          d="M 430 20 L 430 330"
          fill="none"
          stroke="url(#pipeMongo)"
          strokeWidth="4"
          strokeDasharray="8 6"
          opacity={0.85}
        />
        {/* Right Curve: Gateway (430, 20) -> Redis (726, 330) */}
        <path
          d="M 430 20 C 430 180, 726 140, 726 330"
          fill="none"
          stroke="url(#pipeRedis)"
          strokeWidth="4"
          strokeDasharray="8 6"
          opacity={0.85}
        />

        {/* Animated Traffic Particles */}
        <circle cx={430 + (134 - 430) * p1} cy={20 + 310 * p1} r="5" fill="#38BDF8" opacity={0.9} />
        <circle cx="430" cy={20 + 310 * p1} r="5" fill="#4ADE80" opacity={0.9} />
        <circle cx={430 + (726 - 430) * p1} cy={20 + 310 * p1} r="5" fill="#F87171" opacity={0.9} />

        <circle cx={430 + (134 - 430) * p2} cy={20 + 310 * p2} r="5" fill="#38BDF8" opacity={0.6} />
        <circle cx="430" cy={20 + 310 * p2} r="5" fill="#4ADE80" opacity={0.6} />
        <circle cx={430 + (726 - 430) * p2} cy={20 + 310 * p2} r="5" fill="#F87171" opacity={0.6} />
      </svg>

      {/* 3. PIPELINE BADGES (CLEARLY SPREAD OUT, ZERO COLLISION) */}
      <div
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          padding: "0 6px",
          marginTop: 65,
          zIndex: 8,
          opacity: spTop,
        }}
      >
        {/* Left Pipeline Badge */}
        <div
          style={{
            width: 260,
            padding: "10px 14px",
            borderRadius: 14,
            background: "rgba(15, 23, 42, 0.96)",
            border: "2px solid #38BDF8",
            boxShadow: "0 6px 18px rgba(0,0,0,0.6), 0 0 16px rgba(56, 189, 248, 0.3)",
            font: `800 18px ${T.font}`,
            color: "#38BDF8",
            textAlign: "center",
            whiteSpace: "nowrap",
          }}
        >
          💰 Billing & Ledgers
        </div>

        {/* Center Pipeline Badge */}
        <div
          style={{
            width: 260,
            padding: "10px 14px",
            borderRadius: 14,
            background: "rgba(15, 23, 42, 0.96)",
            border: "2px solid #4ADE80",
            boxShadow: "0 6px 18px rgba(0,0,0,0.6), 0 0 16px rgba(74, 222, 128, 0.3)",
            font: `800 18px ${T.font}`,
            color: "#4ADE80",
            textAlign: "center",
            whiteSpace: "nowrap",
          }}
        >
          📋 Menus & Addons
        </div>

        {/* Right Pipeline Badge */}
        <div
          style={{
            width: 260,
            padding: "10px 14px",
            borderRadius: 14,
            background: "rgba(15, 23, 42, 0.96)",
            border: "2px solid #F87171",
            boxShadow: "0 6px 18px rgba(0,0,0,0.6), 0 0 16px rgba(248, 113, 113, 0.3)",
            font: `800 18px ${T.font}`,
            color: "#F87171",
            textAlign: "center",
            whiteSpace: "nowrap",
          }}
        >
          📍 Live Rider GPS
        </div>
      </div>

      {/* 4. THE 3 DATABASE SPECIALIST CARDS (TALL, ELEGANT & DETAILED) */}
      <div
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          gap: 16,
          marginTop: 40,
          zIndex: 10,
        }}
      >
        {/* CARD 1: PostgreSQL (SQL) */}
        <div
          style={{
            flex: 1,
            height: 480,
            padding: "24px 14px 20px 14px",
            borderRadius: 24,
            background: "linear-gradient(180deg, rgba(15, 23, 42, 0.98), rgba(2, 6, 23, 0.98))",
            border: "3px solid #38BDF8",
            boxShadow: "0 18px 40px rgba(0,0,0,0.9), 0 0 28px rgba(56, 189, 248, 0.25)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            transform: `scale(${spLeft})`,
            opacity: spLeft,
          }}
        >
          <Img
            src={pgLogo}
            style={{
              width: 76,
              height: 76,
              filter: "drop-shadow(0 10px 16px rgba(0,0,0,0.9))",
            }}
          />
          <div style={{ font: `900 28px/1.1 ${T.font}`, color: "#FFFFFF", marginTop: 14, whiteSpace: "nowrap" }}>
            PostgreSQL
          </div>
          <div
            style={{
              marginTop: 8,
              padding: "5px 12px",
              borderRadius: 8,
              background: "rgba(56, 189, 248, 0.15)",
              color: "#38BDF8",
              font: `800 14px ${T.mono}`,
              letterSpacing: 0.5,
              whiteSpace: "nowrap",
            }}
          >
            RELATIONAL · ACID
          </div>
          <div
            style={{
              marginTop: 22,
              font: `600 17px/1.6 ${T.font}`,
              color: "#CBD5E1",
              textAlign: "left",
              width: "100%",
              paddingLeft: 10,
              whiteSpace: "nowrap",
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            <div>✓ Strict Ledgers</div>
            <div>✓ User Balances</div>
            <div>✓ Zero Money Loss</div>
            <div>✓ Relational Joins</div>
          </div>
        </div>

        {/* CARD 2: MongoDB (NoSQL) */}
        <div
          style={{
            flex: 1,
            height: 480,
            padding: "24px 14px 20px 14px",
            borderRadius: 24,
            background: "linear-gradient(180deg, rgba(15, 23, 42, 0.98), rgba(2, 6, 23, 0.98))",
            border: "3px solid #4ADE80",
            boxShadow: "0 18px 40px rgba(0,0,0,0.9), 0 0 28px rgba(74, 222, 128, 0.25)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            transform: `scale(${spMid})`,
            opacity: spMid,
          }}
        >
          <Img
            src={mongoLogo}
            style={{
              width: 76,
              height: 76,
              filter: "drop-shadow(0 10px 16px rgba(0,0,0,0.9))",
            }}
          />
          <div style={{ font: `900 28px/1.1 ${T.font}`, color: "#FFFFFF", marginTop: 14, whiteSpace: "nowrap" }}>
            MongoDB
          </div>
          <div
            style={{
              marginTop: 8,
              padding: "5px 12px",
              borderRadius: 8,
              background: "rgba(74, 222, 128, 0.15)",
              color: "#4ADE80",
              font: `800 14px ${T.mono}`,
              letterSpacing: 0.5,
              whiteSpace: "nowrap",
            }}
          >
            DOCUMENT · JSON
          </div>
          <div
            style={{
              marginTop: 22,
              font: `600 17px/1.6 ${T.font}`,
              color: "#CBD5E1",
              textAlign: "left",
              width: "100%",
              paddingLeft: 10,
              whiteSpace: "nowrap",
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            <div>✓ Dynamic Dishes</div>
            <div>✓ Nested Addons</div>
            <div>✓ Flexible Schema</div>
            <div>✓ Fast Reads</div>
          </div>
        </div>

        {/* CARD 3: Redis (In-Memory Cache) */}
        <div
          style={{
            flex: 1,
            height: 480,
            padding: "24px 14px 20px 14px",
            borderRadius: 24,
            background: "linear-gradient(180deg, rgba(15, 23, 42, 0.98), rgba(2, 6, 23, 0.98))",
            border: "3px solid #F87171",
            boxShadow: "0 18px 40px rgba(0,0,0,0.9), 0 0 28px rgba(248, 113, 113, 0.25)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            transform: `scale(${spRight})`,
            opacity: spRight,
          }}
        >
          <Img
            src={redisLogo}
            style={{
              width: 76,
              height: 76,
              filter: "drop-shadow(0 10px 16px rgba(0,0,0,0.9))",
            }}
          />
          <div style={{ font: `900 28px/1.1 ${T.font}`, color: "#FFFFFF", marginTop: 14, whiteSpace: "nowrap" }}>
            Redis
          </div>
          <div
            style={{
              marginTop: 8,
              padding: "5px 12px",
              borderRadius: 8,
              background: "rgba(248, 113, 113, 0.15)",
              color: "#F87171",
              font: `800 14px ${T.mono}`,
              letterSpacing: 0.5,
              whiteSpace: "nowrap",
            }}
          >
            IN-MEMORY · CACHE
          </div>
          <div
            style={{
              marginTop: 22,
              font: `600 17px/1.6 ${T.font}`,
              color: "#CBD5E1",
              textAlign: "left",
              width: "100%",
              paddingLeft: 10,
              whiteSpace: "nowrap",
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            <div>✓ Sub-ms Latency</div>
            <div>✓ Live GPS Pings</div>
            <div>✓ Active Sessions</div>
            <div>✓ Geospatial Radius</div>
          </div>
        </div>
      </div>

      {/* 5. BOTTOM HERO CALLOUT BANNER (ANCHORS THE BOTTOM SPACE) */}
      <div
        style={{
          width: "100%",
          marginTop: 24,
          padding: "18px 24px",
          borderRadius: 22,
          background: "linear-gradient(90deg, rgba(16, 185, 129, 0.18), rgba(14, 165, 233, 0.18))",
          border: "2px solid #22D3EE",
          boxShadow: "0 12px 30px rgba(0,0,0,0.85), 0 0 28px rgba(34, 211, 238, 0.35)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 8,
          transform: `scale(${spBadge})`,
          opacity: spBadge,
          zIndex: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 26 }}>⚡</span>
          <span
            style={{
              font: `900 24px/1.1 ${T.font}`,
              color: "#FFFFFF",
              letterSpacing: 0.5,
              whiteSpace: "nowrap",
            }}
          >
            POLYGLOT PERSISTENCE ARCHITECTURE
          </span>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            font: `700 16px ${T.mono}`,
            color: "#94A3B8",
          }}
        >
          <span style={{ color: "#38BDF8" }}>SQL: Money</span>
          <span>•</span>
          <span style={{ color: "#4ADE80" }}>Mongo: Menus</span>
          <span>•</span>
          <span style={{ color: "#F87171" }}>Redis: Speed</span>
        </div>
      </div>
    </div>
  );
};
