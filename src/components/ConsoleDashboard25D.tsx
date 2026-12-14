import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ArchTime, El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type ConsoleDashboardEl = Extract<El, { kind: "consoleDashboard25D" }>;

const HEX_LINES = [
  "0000: 7F E4 A3 09 C2",
  "0010: D3 55 0E 91 B7",
  "0020: 8A 41 F9 20 5C",
  "0030: 14 C7 6E B9 38",
  "0040: E0 39 5B 84 6F",
  "0050: 9B 62 1D 77 A5",
];

/**
 * 2.5D Parallax PlayStation 5 Dashboard (DOM, crisp & deterministic).
 * - 3 depth layers move at ×0.3 / ×1.0 / ×1.5 parallax speeds via interpolate().
 * - `clockChangeAt`: Date modal slides in and rolls Nov 17 → Nov 19.
 * - `shakeAt`: Red LOCKED badge slams in with damped spring violent shake + NTP mismatch banner.
 * - `xrayAt`: Cyan scanline reveals AES-256 hex ciphertext inside the 212 GB .pkg tile.
 * - `unlockAt`: Lock turns emerald UNLOCKED · PLAY ▶ (for the Scene 6 loop-back).
 */
export const ConsoleDashboard25D: React.FC<{
  el: ConsoleDashboardEl;
  at: number;
  starts: number[];
}> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const localT = Math.max(0, t - at);
  const H = el.height ?? 780;
  const compact = H < 540;

  const abs = (x?: ArchTime): number | null =>
    x === undefined ? null : (x.s !== undefined ? starts[x.s] ?? at : at) + x.at;

  const clockT = abs(el.clockChangeAt);
  const shakeT = abs(el.shakeAt);
  const xrayT = abs(el.xrayAt);
  const unlockT = abs(el.unlockAt);

  // Smooth 2.5D camera orbit driven purely by frame time (bounded so inner HUD never clips bezel)
  const camX = interpolate(localT, [0, 6], [-8, 8], clamp) + Math.sin(localT * 1.1) * 4;
  const camY = interpolate(localT, [0, 6], [6, -6], clamp) + Math.cos(localT * 0.85) * 3;
  const rotY = interpolate(camX, [-12, 12], [5, -5], clamp);
  const rotX = interpolate(camY, [-9, 9], [-3.5, 3.5], clamp);

  // Clock change modal progress
  const clockProg =
    clockT !== null && t >= clockT
      ? spring({ frame: Math.round((t - clockT) * fps), fps, config: { damping: 14, stiffness: 150, mass: 0.7 } })
      : 0;
  const dateRolled = clockT !== null && t >= clockT + 0.35;
  const rollProgress =
    clockT !== null
      ? interpolate(t, [clockT + 0.25, clockT + 0.65], [0, 1], {
          ...clamp,
          easing: Easing.out(Easing.cubic),
        })
      : 0;

  // Violent spring shake on LOCKED badge
  const isShaking = shakeT !== null && t >= shakeT;
  const shakeElapsed = isShaking && shakeT !== null ? Math.max(0, t - shakeT) : 0;
  const shakeSpring = isShaking
    ? spring({ frame: Math.round(shakeElapsed * fps), fps, config: { damping: 6, stiffness: 280, mass: 0.45 } })
    : 0;
  const violentX = isShaking
    ? Math.sin(shakeElapsed * 52) * Math.exp(-shakeElapsed * 3.8) * 24
    : 0;
  const violentRot = isShaking
    ? Math.sin(shakeElapsed * 44) * Math.exp(-shakeElapsed * 4.2) * 5
    : 0;
  const errorFlash = isShaking
    ? interpolate(shakeElapsed, [0, 0.12, 0.55], [0, 1, 0.35], clamp)
    : 0;

  // X-ray ciphertext reveal
  const xrayProg =
    xrayT !== null
      ? interpolate(t, [xrayT, xrayT + 0.85], [0, 1], {
          ...clamp,
          easing: Easing.inOut(Easing.cubic),
        })
      : 0;
  const isXray = xrayProg > 0.01;

  // Unlock state (for Scene 6 payoff)
  const unlockProg =
    unlockT !== null && t >= unlockT
      ? spring({ frame: Math.round((t - unlockT) * fps), fps, config: { damping: 11, stiffness: 160, mass: 0.6 } })
      : 0;
  const isUnlocked = unlockProg > 0.15;

  const badgeColor = isUnlocked ? T.ok : T.danger;

  return (
    <div
      style={{
        position: "relative",
        width: 820,
        height: H,
        margin: "0 auto",
        borderRadius: 28,
        overflow: "hidden",
        background: "#070B16",
        border: `2px solid ${
          isUnlocked
            ? "rgba(74,222,128,0.6)"
            : errorFlash > 0.1
              ? `rgba(244,63,94,${0.35 + errorFlash * 0.65})`
              : "rgba(56,189,248,0.28)"
        }`,
        boxShadow: isUnlocked
          ? "0 24px 64px rgba(0,0,0,0.65), 0 0 40px rgba(74,222,128,0.25)"
          : errorFlash > 0.1
            ? `0 24px 64px rgba(0,0,0,0.65), 0 0 44px rgba(244,63,94,${0.35 * errorFlash})`
            : "0 24px 64px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.12)",
        perspective: 1100,
      }}
    >
      {/* LAYER 0 (×0.3): PS5 Deep Ambient Wallpaper */}
      <div
        style={{
          position: "absolute",
          inset: -40,
          transform: `translate3d(${camX * 0.3}px, ${camY * 0.3}px, 0) scale(1.06)`,
          background: isUnlocked
            ? "radial-gradient(circle at 75% 28%, rgba(74,222,128,0.22), transparent 55%), radial-gradient(circle at 22% 80%, rgba(34,211,238,0.20), transparent 55%), linear-gradient(155deg, #091426 0%, #060A14 100%)"
            : "radial-gradient(circle at 78% 24%, rgba(244,63,94,0.22), transparent 52%), radial-gradient(circle at 20% 78%, rgba(34,211,238,0.20), transparent 52%), linear-gradient(155deg, #0E162B 0%, #050812 100%)",
        }}
      />

      {/* LAYER 1 (×1.0): 2.5D Tilted PS5 Dashboard World */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: compact ? "22px 34px" : "28px 38px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          transform: `translate3d(${camX}px, ${camY}px, 0) rotateY(${rotY}deg) rotateX(${rotX}deg)`,
          transformStyle: "preserve-3d",
        }}
      >
        {/* PS5 Top Header Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingBottom: 12,
            borderBottom: "1px solid rgba(255,255,255,0.10)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
            <span style={{ font: `800 24px ${T.font}`, color: T.text, letterSpacing: 1 }}>GAMES</span>
            <span style={{ font: `600 22px ${T.font}`, color: T.muted }}>MEDIA</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                padding: "4px 14px",
                borderRadius: 999,
                background: dateRolled ? "rgba(245,158,11,0.18)" : "rgba(255,255,255,0.08)",
                border: `1px solid ${dateRolled ? "rgba(245,158,11,0.55)" : "rgba(255,255,255,0.14)"}`,
                font: `700 22px ${T.mono}`,
                color: dateRolled ? T.warn : T.sub,
              }}
            >
              {isUnlocked
                ? "NOV 19 · 12:00 AM"
                : dateRolled
                  ? "NOV 19 · 12:05 AM"
                  : "NOV 17 · 08:42 PM"}
            </div>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: "50%",
                background: `linear-gradient(135deg, ${T.accent}, #3B82F6)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                font: `800 18px ${T.font}`,
                color: "#06101F",
              }}
            >
              A
            </div>
          </div>
        </div>

        {/* Hero Game Card Row */}
        <div
          style={{
            display: "flex",
            gap: 24,
            alignItems: "center",
            marginTop: compact ? 10 : 16,
            flex: 1,
          }}
        >
          {/* GTA VI Tile */}
          <div
            style={{
              position: "relative",
              width: compact ? 250 : 320,
              height: compact ? 250 : 340,
              borderRadius: 24,
              overflow: "hidden",
              flexShrink: 0,
              background: "linear-gradient(145deg, #2D1247 0%, #7C1D6F 48%, #F97316 100%)",
              border: `3px solid ${isUnlocked ? T.ok : isShaking ? T.danger : "rgba(255,255,255,0.85)"}`,
              boxShadow: "0 20px 50px rgba(0,0,0,0.65)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              padding: 20,
            }}
          >
            {/* Top-left PS5 tag */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span
                style={{
                  background: "#FFFFFF",
                  color: "#0B1220",
                  font: `800 20px ${T.mono}`,
                  padding: "3px 10px",
                  borderRadius: 6,
                }}
              >
                PS5
              </span>
              <span
                style={{
                  background: "rgba(0,0,0,0.55)",
                  color: "#FFFFFF",
                  font: `700 20px ${T.mono}`,
                  padding: "3px 10px",
                  borderRadius: 6,
                }}
              >
                212 GB
              </span>
            </div>

            {/* Clean Vice City Poster Wordmark */}
            <div style={{ textAlign: "center", my: "auto" } as React.CSSProperties}>
              <div
                style={{
                  font: `900 ${compact ? 38 : 48}px ${T.font}`,
                  color: "#FFFFFF",
                  lineHeight: 0.95,
                  letterSpacing: -2,
                  textShadow: "0 6px 24px rgba(0,0,0,0.6)",
                }}
              >
                GTA
              </div>
              <div
                style={{
                  font: `900 ${compact ? 74 : 96}px ${T.font}`,
                  lineHeight: 0.9,
                  background: "linear-gradient(180deg, #FDE047 0%, #FB7185 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  filter: "drop-shadow(0 6px 18px rgba(0,0,0,0.55))",
                }}
              >
                VI
              </div>
            </div>

            {/* Bottom bar on tile */}
            <div
              style={{
                background: "rgba(6,10,20,0.72)",
                borderRadius: 10,
                padding: "6px 10px",
                display: "flex",
                justifyContent: "space-between",
                font: `700 18px ${T.mono}`,
                color: "#E2E8F0",
              }}
            >
              <span>PRE-LOAD</span>
              <span style={{ color: T.ok }}>100%</span>
            </div>

            {/* X-RAY CIPHERTEXT OVERLAY */}
            {isXray && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "rgba(5,12,24,0.94)",
                  clipPath: `inset(0 0 ${(1 - xrayProg) * 100}% 0)`,
                  padding: "16px 14px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  borderBottom: `3px solid ${T.accent}`,
                }}
              >
                <div style={{ font: `700 17px ${T.mono}`, color: T.accent, letterSpacing: 0.5 }}>
                  AES-256 .PKG
                </div>
                <div
                  style={{
                    font: `600 14px ${T.mono}`,
                    color: "#94A3B8",
                    lineHeight: 1.55,
                    whiteSpace: "pre",
                    overflow: "hidden",
                  }}
                >
                  {HEX_LINES.map((line, i) => (
                    <div
                      key={i}
                      style={{
                        color: i % 2 === 0 ? T.accent : "#CBD5E1",
                        opacity: 0.7 + 0.3 * Math.sin(localT * 6 + i),
                      }}
                    >
                      {line}
                    </div>
                  ))}
                </div>
                <div
                  style={{
                    background: "rgba(244,63,94,0.22)",
                    border: `1px solid ${T.danger}`,
                    borderRadius: 8,
                    padding: "5px 10px",
                    font: `700 18px ${T.mono}`,
                    color: T.danger,
                    textAlign: "center",
                  }}
                >
                  UNREADABLE NOISE
                </div>
              </div>
            )}
          </div>

          {/* Right Info Column */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: compact ? 12 : 18 }}>
            <div>
              <div style={{ font: `700 22px ${T.label}`, color: T.accent, letterSpacing: 2 }}>
                NVME SSD · INSTALLED
              </div>
              <div
                style={{
                  font: `900 ${compact ? 36 : 44}px ${T.font}`,
                  color: T.text,
                  lineHeight: 1.08,
                  marginTop: 4,
                }}
              >
                Grand Theft Auto VI
              </div>
            </div>

            {/* SSD Storage Bar */}
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ display: "flex", justifyContent: "space-between", font: `700 22px ${T.mono}`, color: T.sub }}>
                <span>212.4 GB / 212.4 GB</span>
                <span style={{ color: T.ok }}>READY</span>
              </div>
              <div style={{ height: 12, borderRadius: 999, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
                <div style={{ width: "100%", height: "100%", background: `linear-gradient(90deg, ${T.accent}, ${T.ok})` }} />
              </div>
            </div>

            {/* Action Button / Status */}
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 12,
                padding: compact ? "14px 20px" : "18px 24px",
                borderRadius: 999,
                background: isUnlocked
                  ? T.ok
                  : isShaking
                    ? "rgba(244,63,94,0.2)"
                    : "rgba(255,255,255,0.1)",
                border: `2px solid ${isUnlocked ? T.ok : isShaking ? T.danger : "rgba(255,255,255,0.24)"}`,
                font: `800 26px ${T.font}`,
                color: isUnlocked ? "#06101F" : T.text,
                transform: isUnlocked ? `scale(${0.92 + 0.08 * unlockProg})` : "none",
              }}
            >
              {isUnlocked ? "▶  PLAY GAME" : "🔒  LOCKED · 02d 06h"}
            </div>
          </div>
        </div>

        {/* Bottom Status Strip */}
        {!compact && (
          <div
            style={{
              marginTop: 14,
              padding: "14px 20px",
              borderRadius: 16,
              background: isShaking
                ? "rgba(244,63,94,0.16)"
                : isUnlocked
                  ? "rgba(74,222,128,0.14)"
                  : "rgba(15,23,42,0.75)",
              border: `1.5px solid ${
                isShaking ? "rgba(244,63,94,0.55)" : isUnlocked ? "rgba(74,222,128,0.5)" : "rgba(255,255,255,0.12)"
              }`,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              font: `700 22px ${T.mono}`,
            }}
          >
            <span style={{ color: T.sub }}>
              {isUnlocked
                ? "LICENCE TICKET: VERIFIED (5 KB)"
                : isShaking
                  ? "PSN SERVER TIME: NOV 17 · REJECTED"
                  : isXray
                    ? "KERNEL READ: KEY MISSING"
                    : "STATUS: ENCRYPTED PRE-LOAD"}
            </span>
            <span style={{ color: isUnlocked ? T.ok : isShaking ? T.danger : T.accent }}>
              {isUnlocked ? "DECRYPTED ✓" : isShaking ? "ERR_DRM_LOCK" : "AES-256"}
            </span>
          </div>
        )}
      </div>

      {/* LAYER 2 (×1.5): Foreground Floating HUD — Clock Override + Violent LOCKED Badge */}
      {clockProg > 0.02 && !isUnlocked && (
        <div
          style={{
            position: "absolute",
            right: 26,
            top: 86,
            transform: `translate3d(${camX * 1.5}px, ${camY * 1.5 + (1 - clockProg) * -28}px, 0) scale(${0.86 + 0.14 * clockProg})`,
            opacity: clockProg,
            background: "rgba(11,18,32,0.95)",
            border: `2px solid ${T.warn}`,
            borderRadius: 18,
            padding: "14px 20px",
            boxShadow: "0 18px 44px rgba(0,0,0,0.75)",
            minWidth: 310,
          }}
        >
          <div style={{ font: `700 20px ${T.label}`, color: T.warn, letterSpacing: 2 }}>
            SETTINGS › DATE & TIME
          </div>
          <div
            style={{
              marginTop: 6,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              font: `800 26px ${T.mono}`,
              color: T.text,
            }}
          >
            <span style={{ opacity: 1 - rollProgress * 0.65, textDecoration: dateRolled ? "line-through" : "none" }}>
              NOV 17
            </span>
            <span style={{ color: T.warn }}>→</span>
            <span style={{ color: T.ok }}>NOV 19</span>
          </div>
        </div>
      )}

      {/* Violent Spring-Shaking LOCKED / UNLOCKED Stamp Badge */}
      {(isShaking || isUnlocked) && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: compact ? "58%" : "64%",
            transform: `translate(-50%, -50%) translate3d(${camX * 1.3 + violentX}px, ${camY * 1.3}px, 0) rotate(${
              isUnlocked ? 0 : -4 + violentRot
            }deg) scale(${isUnlocked ? unlockProg : Math.min(1.15, 0.5 + 0.55 * shakeSpring)})`,
            background: isUnlocked ? "rgba(6,28,18,0.94)" : "rgba(32,6,14,0.95)",
            border: `4px solid ${badgeColor}`,
            borderRadius: 22,
            padding: "16px 34px",
            boxShadow: `0 20px 55px rgba(0,0,0,0.85), 0 0 36px ${badgeColor}66`,
            display: "flex",
            alignItems: "center",
            gap: 16,
            whiteSpace: "nowrap",
          }}
        >
          {/* Crisp SVG Padlock */}
          <svg width={44} height={44} viewBox="0 0 44 44" fill="none">
            <path
              d={
                isUnlocked
                  ? "M14 19V13C14 8.6 17.6 5 22 5C25.5 5 28.5 7.2 29.6 10.3"
                  : "M14 20V14C14 9.6 17.6 6 22 6C26.4 6 30 9.6 30 14V20"
              }
              stroke={badgeColor}
              strokeWidth={4}
              strokeLinecap="round"
            />
            <rect x={9} y={20} width={26} height={19} rx={5} fill={badgeColor} />
            <circle cx={22} cy={29} r={3} fill="#0B1220" />
          </svg>
          <div>
            <div style={{ font: `900 38px ${T.font}`, color: badgeColor, letterSpacing: 2, lineHeight: 1 }}>
              {isUnlocked ? "UNLOCKED" : "LOCKED"}
            </div>
            <div style={{ font: `700 20px ${T.mono}`, color: T.text, marginTop: 4 }}>
              {isUnlocked ? "LICENCE ACTIVE · PLAY" : "LOCAL DATE IGNORED"}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
