import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ArchTime, El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type MidnightDropEl = Extract<El, { kind: "midnightDropSvg" }>;

const W = 820;

const CLIENTS = [
  { id: "c1", city: "MUMBAI", code: "#A9F2", x: 108, delay: 0 },
  { id: "c2", city: "DELHI", code: "#4C81", x: 310, delay: 0.08 },
  { id: "c3", city: "BENGALURU", code: "#E71B", x: 512, delay: 0.14 },
  { id: "c4", city: "PUNE", code: "#2D90", x: 712, delay: 0.2 },
] as const;

function cubicPoint(
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  p3: [number, number],
  u: number
): [number, number] {
  const m = 1 - u;
  const x = m * m * m * p0[0] + 3 * m * m * u * p1[0] + 3 * m * u * u * p2[0] + u * u * u * p3[0];
  const y = m * m * m * p0[1] + 3 * m * m * u * p1[1] + 3 * m * u * u * p2[1] + u * u * u * p3[1];
  return [x, y];
}

/**
 * Pure SVG + DOM Midnight Release Drop:
 * - Countdown ticks 11:59:58 → 11:59:59 → 12:00:00 AM · NOV 19 at `dropAt`.
 * - PSN Entitlement Server opens its vault and verifies each player's unique licence.
 * - Individual ~5 KB cryptographic licence tickets stream down cubic Bezier SVG paths.
 * - 4 Client PS5 TVs pop unlocked with spring physics and flip to ▶ PLAY GTA VI.
 */
export const MidnightDropSvg: React.FC<{
  el: MidnightDropEl;
  at: number;
  starts: number[];
}> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const H = el.height ?? 710;

  const abs = (x?: ArchTime) =>
    x === undefined ? at + 1.1 : (x.s !== undefined ? starts[x.s] ?? at : at) + x.at;
  const dropT = abs(el.dropAt);

  const isMidnight = t >= dropT;
  const secondsLeft = Math.max(0, Math.ceil(dropT - t));
  const clockDisplay = isMidnight
    ? "12:00:00 AM"
    : secondsLeft >= 2
      ? "11:59:58 PM"
      : "11:59:59 PM";

  const hubX = W / 2;
  const hubY = 235;
  const tvTopY = H - 220;

  const vaultOpen = interpolate(t, [dropT, dropT + 0.35], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const travelDur = 0.85;

  return (
    <div
      style={{
        position: "relative",
        width: W,
        height: H,
        margin: "0 auto",
        borderRadius: 24,
        background: "rgba(9, 16, 32, 0.78)",
        border: `1.5px solid ${isMidnight ? "rgba(74,222,128,0.45)" : `rgba(${T.accentRgb}, 0.25)`}`,
        overflow: "hidden",
      }}
    >
      {/* TOP: Digital Midnight Release Clock */}
      <div
        style={{
          position: "absolute",
          top: 18,
          left: "50%",
          transform: "translateX(-50%)",
          padding: "10px 30px",
          borderRadius: 16,
          background: isMidnight ? "rgba(6, 32, 20, 0.92)" : "rgba(15, 23, 42, 0.92)",
          border: `2px solid ${isMidnight ? T.ok : T.warn}`,
          boxShadow: isMidnight ? "0 0 28px rgba(74,222,128,0.35)" : "0 0 20px rgba(245,158,11,0.22)",
          textAlign: "center",
          whiteSpace: "nowrap",
        }}
      >
        <div style={{ font: `700 20px ${T.label}`, color: isMidnight ? T.ok : T.warn, letterSpacing: 2 }}>
          {isMidnight ? "NOV 19 · EMBARGO LIFTED" : "NOV 18 · WAITING FOR NTP"}
        </div>
        <div
          style={{
            font: `900 44px ${T.mono}`,
            color: isMidnight ? T.ok : T.text,
            letterSpacing: 3,
            lineHeight: 1.05,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {clockDisplay}
        </div>
      </div>

      {/* SVG Network Paths + Flying Individual ~5 KB Licence Tickets */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="ticketGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {CLIENTS.map((c) => {
          const p0: [number, number] = [hubX, hubY + 46];
          const p1: [number, number] = [hubX, hubY + 135];
          const p2: [number, number] = [c.x, tvTopY - 100];
          const p3: [number, number] = [c.x, tvTopY];
          const d = `M ${p0[0]} ${p0[1]} C ${p1[0]} ${p1[1]}, ${p2[0]} ${p2[1]}, ${p3[0]} ${p3[1]}`;

          const startT = dropT + 0.12 + c.delay;
          const u = interpolate(t, [startT, startT + travelDur], [0, 1], {
            ...clamp,
            easing: Easing.inOut(Easing.cubic),
          });
          const [px, py] = cubicPoint(p0, p1, p2, p3, u);
          const arrived = u >= 0.99;

          return (
            <g key={c.id}>
              {/* Base dormant fiber line */}
              <path d={d} fill="none" stroke="rgba(148,163,184,0.22)" strokeWidth={3} strokeDasharray="6 6" />
              {/* Active illuminated emerald/cyan path */}
              {u > 0 && (
                <path
                  d={d}
                  fill="none"
                  stroke={arrived ? T.ok : T.accent}
                  strokeWidth={4}
                  pathLength={100}
                  strokeDasharray={100}
                  strokeDashoffset={100 * (1 - u)}
                  filter="url(#ticketGlow)"
                />
              )}
              {/* Travelling 5 KB Ticket Packet */}
              {u > 0.02 && u < 0.99 && (
                <g transform={`translate(${px}, ${py})`}>
                  <rect
                    x={-40}
                    y={-16}
                    width={80}
                    height={32}
                    rx={10}
                    fill="#091326"
                    stroke={T.warn}
                    strokeWidth={2.5}
                    filter="url(#ticketGlow)"
                  />
                  <text
                    x={0}
                    y={6}
                    textAnchor="middle"
                    fill={T.warn}
                    fontSize={16}
                    fontWeight={800}
                    fontFamily={T.mono}
                  >
                    5 KB
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {/* CENTRAL HUB: PSN Entitlement Server Vault */}
      <div
        style={{
          position: "absolute",
          left: hubX,
          top: hubY,
          transform: "translate(-50%, -50%)",
          width: 440,
          padding: "14px 22px",
          borderRadius: 18,
          ...T.glass,
          border: `2.5px solid ${isMidnight ? T.ok : T.accent}`,
          boxShadow: isMidnight ? "0 0 32px rgba(74,222,128,0.35)" : T.glow,
          textAlign: "center",
          overflow: "hidden",
        }}
      >
        <div style={{ font: `800 25px ${T.font}`, color: T.text }}>PSN ENTITLEMENT SERVER</div>
        <div
          style={{
            marginTop: 4,
            font: `700 20px ${T.mono}`,
            color: isMidnight ? T.ok : T.accent,
          }}
        >
          {isMidnight
            ? `SENDING UNIQUE 5 KB TICKETS (${Math.round(vaultOpen * 100)}%)`
            : "ACCOUNT LICENCES VERIFIED · STANDBY"}
        </div>
      </div>

      {/* BOTTOM ROW: 4 Client PS5 TVs Unlocking Simultaneously */}
      {CLIENTS.map((c) => {
        const arriveT = dropT + 0.12 + c.delay + travelDur;
        const unlocked = t >= arriveT;
        const pop = unlocked
          ? spring({
              frame: Math.round((t - arriveT) * fps),
              fps,
              config: { damping: 10, stiffness: 190, mass: 0.6 },
            })
          : 0;
        const decryptBar = interpolate(t, [arriveT, arriveT + 0.35], [0, 100], clamp);

        return (
          <div
            key={c.id}
            style={{
              position: "absolute",
              left: c.x,
              top: tvTopY,
              transform: `translateX(-50%) scale(${1 + 0.08 * Math.sin(pop * Math.PI)})`,
              width: 184,
              padding: "14px 12px",
              borderRadius: 18,
              background: unlocked ? "rgba(6, 30, 19, 0.94)" : "rgba(15, 23, 42, 0.92)",
              border: `2.5px solid ${unlocked ? T.ok : "rgba(244,63,94,0.55)"}`,
              boxShadow: unlocked ? "0 12px 32px rgba(74,222,128,0.28)" : "0 10px 24px rgba(0,0,0,0.5)",
              textAlign: "center",
            }}
          >
            <div style={{ font: `800 18px ${T.label}`, color: T.sub, letterSpacing: 1.2 }}>
              {c.city}
            </div>
            <div style={{ font: `700 17px ${T.mono}`, color: T.warn, marginTop: 2 }}>
              ID {c.code}
            </div>
            <div
              style={{
                marginTop: 10,
                padding: "7px 8px",
                borderRadius: 10,
                background: unlocked ? T.ok : "rgba(244,63,94,0.18)",
                font: `900 19px ${T.mono}`,
                color: unlocked ? "#05140C" : T.danger,
                whiteSpace: "nowrap",
              }}
            >
              {unlocked ? "▶ PLAY" : "🔒 LOCKED"}
            </div>
            {/* Tiny Hardware Decrypt Progress Bar */}
            <div
              style={{
                marginTop: 8,
                height: 6,
                borderRadius: 999,
                background: "rgba(255,255,255,0.1)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${decryptBar}%`,
                  height: "100%",
                  background: T.ok,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
