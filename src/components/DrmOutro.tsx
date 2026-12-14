import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ArchTime, El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type DrmOutroEl = Extract<El, { kind: "drmOutro" }>;

const W = 820;

const PATTERNS = [
  {
    id: "console",
    title: "PS5 / XBOX",
    data: "212 GB .pkg",
    key: "5 KB Ticket",
    color: "#22D3EE",
  },
  {
    id: "cinema",
    title: "CINEMA FDFS",
    data: "Encrypted DCP",
    key: "Friday KDM Key",
    color: "#F59E0B",
  },
  {
    id: "netflix",
    title: "NETFLIX OFFLINE",
    data: "Local Cache",
    key: "Expiry Lease",
    color: "#4ADE80",
  },
] as const;

/**
 * Documentary-grade Outro Visual for `gta6-encryption`:
 * 1. Unlocked GTA VI live status strip (clean visual payoff & loop back to Scene 1).
 * 2. "The Control Paradox": 212,000,000 KB payload (0% access) vs 5 KB key (100% control).
 * 3. "Same System Design in Real Life": PS5 Pre-load, Cinema FDFS (DCP + KDM), Netflix Offline DRM.
 */
export const DrmOutro: React.FC<{
  el: DrmOutroEl;
  at: number;
  starts: number[];
}> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const localT = Math.max(0, t - at);
  const H = el.height ?? 860;

  const abs = (x?: ArchTime): number | null =>
    x === undefined ? null : (x.s !== undefined ? starts[x.s] ?? at : at) + x.at;

  const patternsT = abs(el.patternsAt) ?? at + 2.4;
  const loopT = abs(el.loopAt);

  // Animations
  const headerProg = spring({
    frame: Math.round(localT * fps),
    fps,
    config: { damping: 14, stiffness: 150, mass: 0.7 },
  });
  const payloadFill = interpolate(localT, [0.15, 0.9], [0, 100], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const keyPulse = 0.75 + 0.25 * Math.sin(localT * 5.5);
  const keyReveal = interpolate(localT, [0.75, 1.35], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const loopGlow =
    loopT !== null
      ? interpolate(t, [loopT, loopT + 0.5], [0, 1], clamp)
      : 0;

  return (
    <div
      style={{
        width: W,
        height: H,
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 22,
      }}
    >
      {/* 1. TOP PAYOFF: Unlocked GTA VI Console Strip (no overlapping stamp!) */}
      <div
        style={{
          padding: "18px 24px",
          borderRadius: 22,
          background: "linear-gradient(135deg, rgba(6,30,19,0.92), rgba(11,18,32,0.95))",
          border: `2px solid rgba(74,222,128,${0.55 + loopGlow * 0.35})`,
          boxShadow: "0 16px 40px rgba(0,0,0,0.5), 0 0 28px rgba(74,222,128,0.18)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 20,
          transform: `translateY(${(1 - headerProg) * 18}px)`,
          opacity: headerProg,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          {/* Crisp Mini GTA VI Tile */}
          <div
            style={{
              width: 82,
              height: 82,
              borderRadius: 16,
              background: "linear-gradient(145deg, #2D1247 0%, #7C1D6F 52%, #F97316 100%)",
              border: `2px solid ${T.ok}`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <span style={{ font: `900 18px ${T.font}`, color: "#FFFFFF", lineHeight: 0.95 }}>GTA</span>
            <span style={{ font: `900 32px ${T.font}`, color: "#FDE047", lineHeight: 0.9 }}>VI</span>
          </div>
          <div>
            <div style={{ font: `800 30px ${T.font}`, color: T.text, lineHeight: 1.05 }}>
              Grand Theft Auto VI
            </div>
            <div style={{ font: `700 20px ${T.mono}`, color: T.sub, marginTop: 4 }}>
              PSN #9F4A-82C1 · 212 GB DECRYPTED
            </div>
          </div>
        </div>

        <div
          style={{
            padding: "10px 20px",
            borderRadius: 999,
            background: T.ok,
            font: `900 24px ${T.mono}`,
            color: "#05140C",
            whiteSpace: "nowrap",
            boxShadow: "0 0 22px rgba(74,222,128,0.45)",
          }}
        >
          ▶ PLAYING
        </div>
      </div>

      {/* 2. MIDDLE HERO: The Size vs Control Paradox */}
      <div
        style={{
          padding: "24px 28px",
          borderRadius: 24,
          ...T.glass,
          border: `1.5px solid rgba(${T.accentRgb}, 0.32)`,
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ font: `800 22px ${T.label}`, color: T.accent, letterSpacing: 2.5 }}>
            THE CONTROL PARADOX
          </span>
          <span style={{ font: `700 19px ${T.mono}`, color: T.muted }}>
            RATIO: 42,400,000 : 1
          </span>
        </div>

        {/* Payload Bar: 212,000,000 KB -> 0% Access */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span style={{ font: `800 28px ${T.mono}`, color: T.sub }}>
              212,000,000 KB{" "}
              <span style={{ font: `600 20px ${T.font}`, color: T.muted }}>ENCRYPTED DATA</span>
            </span>
            <span
              style={{
                padding: "3px 12px",
                borderRadius: 8,
                background: "rgba(244,63,94,0.16)",
                border: `1.5px solid ${T.danger}`,
                font: `800 20px ${T.mono}`,
                color: T.danger,
                whiteSpace: "nowrap",
              }}
            >
              0% ACCESS
            </span>
          </div>
          <div
            style={{
              height: 28,
              borderRadius: 10,
              background: "rgba(255,255,255,0.06)",
              overflow: "hidden",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <div
              style={{
                width: `${payloadFill}%`,
                height: "100%",
                background:
                  "repeating-linear-gradient(135deg, rgba(148,163,184,0.28) 0px, rgba(148,163,184,0.28) 12px, rgba(30,41,59,0.55) 12px, rgba(30,41,59,0.55) 24px)",
              }}
            />
          </div>
        </div>

        {/* Cryptographic Key Bar: 5 KB -> 100% Control */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
            opacity: keyReveal,
            transform: `translateY(${(1 - keyReveal) * 12}px)`,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span style={{ font: `900 32px ${T.mono}`, color: T.accent }}>
              5 KB{" "}
              <span style={{ font: `700 21px ${T.font}`, color: T.text }}>CRYPTOGRAPHIC KEY</span>
            </span>
            <span
              style={{
                padding: "4px 14px",
                borderRadius: 8,
                background: "rgba(74,222,128,0.18)",
                border: `1.5px solid ${T.ok}`,
                font: `800 20px ${T.mono}`,
                color: T.ok,
                whiteSpace: "nowrap",
              }}
            >
              100% CONTROL
            </span>
          </div>
          <div
            style={{
              height: 28,
              borderRadius: 10,
              background: "rgba(34,211,238,0.08)",
              border: `1px solid rgba(${T.accentRgb}, 0.32)`,
              display: "flex",
              alignItems: "center",
              padding: "0 12px",
              gap: 14,
            }}
          >
            {/* Actual hairline key sliver + glowing beacon */}
            <div
              style={{
                width: 16,
                height: 18,
                borderRadius: 4,
                background: T.ok,
                boxShadow: `0 0 ${16 * keyPulse}px ${T.ok}, 0 0 ${28 * keyPulse}px ${T.accent}`,
                flexShrink: 0,
              }}
            />
            <span style={{ font: `700 20px ${T.mono}`, color: T.text }}>
              SMALLER THAN 1 WHATSAPP PHOTO — UNLOCKS EVERYTHING
            </span>
          </div>
        </div>
      </div>

      {/* 3. BOTTOM EXPANSION: Same Architecture Everywhere */}
      <div
        style={{
          padding: "22px 24px",
          borderRadius: 24,
          background: "rgba(9, 16, 32, 0.82)",
          border: "1.5px solid rgba(255,255,255,0.14)",
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <div style={{ font: `800 22px ${T.label}`, color: T.sub, letterSpacing: 2.5 }}>
          SAME ARCHITECTURE IN REAL LIFE
        </div>

        <div style={{ display: "flex", gap: 14 }}>
          {PATTERNS.map((item, idx) => {
            const cardStart = patternsT + idx * 0.18;
            const prog =
              t >= cardStart
                ? spring({
                    frame: Math.round((t - cardStart) * fps),
                    fps,
                    config: { damping: 12, stiffness: 170, mass: 0.65 },
                  })
                : 0;

            return (
              <div
                key={item.id}
                style={{
                  flex: 1,
                  padding: "16px 14px",
                  borderRadius: 18,
                  background: "rgba(15, 23, 42, 0.9)",
                  border: `2px solid ${item.color}66`,
                  opacity: prog,
                  transform: `translateY(${(1 - prog) * 20}px) scale(${0.92 + 0.08 * prog})`,
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <PatternIcon kind={item.id} color={item.color} />
                  <span style={{ font: `800 21px ${T.label}`, color: T.text, letterSpacing: 1 }}>
                    {item.title}
                  </span>
                </div>
                <div style={{ height: 1, background: "rgba(255,255,255,0.1)" }} />
                <div>
                  <div style={{ font: `600 17px ${T.mono}`, color: T.muted }}>PRE-LOADED</div>
                  <div style={{ font: `700 20px ${T.mono}`, color: T.sub, marginTop: 2 }}>
                    {item.data}
                  </div>
                </div>
                <div>
                  <div style={{ font: `600 17px ${T.mono}`, color: T.muted }}>UNLOCKED BY</div>
                  <div style={{ font: `800 21px ${T.mono}`, color: item.color, marginTop: 2 }}>
                    {item.key}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const PatternIcon: React.FC<{ kind: "console" | "cinema" | "netflix"; color: string }> = ({
  kind,
  color,
}) => {
  if (kind === "console") {
    return (
      <svg width={28} height={28} viewBox="0 0 28 28" fill="none">
        <rect x={3} y={7} width={22} height={14} rx={6} stroke={color} strokeWidth={2.4} />
        <path d="M9 11V17M6 14H12" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
        <circle cx={19} cy={12.5} r={1.4} fill={color} />
        <circle cx={21.5} cy={15.5} r={1.4} fill={color} />
      </svg>
    );
  }
  if (kind === "cinema") {
    return (
      <svg width={28} height={28} viewBox="0 0 28 28" fill="none">
        <rect x={3} y={5} width={22} height={18} rx={3} stroke={color} strokeWidth={2.4} />
        <path d="M3 10H25M9 5V10M19 5V10" stroke={color} strokeWidth={2.2} />
        <path d="M12 13.5L17 16.5L12 19.5V13.5Z" fill={color} />
      </svg>
    );
  }
  return (
    <svg width={28} height={28} viewBox="0 0 28 28" fill="none">
      <rect x={4} y={5} width={20} height={14} rx={3} stroke={color} strokeWidth={2.4} />
      <path d="M10 23H18M14 19V23" stroke={color} strokeWidth={2.4} strokeLinecap="round" />
      <path d="M12 9.5L17 12L12 14.5V9.5Z" fill={color} />
    </svg>
  );
};
