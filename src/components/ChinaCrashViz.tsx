import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ArchTime, El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type ChinaCrashEl = Extract<El, { kind: "chinaCrashViz" }>;

// Realistic 15-point weekly STAR50 market drawdown curve (peaks at 100 in Jul → jagged dead-cat bounces → 60 in Oct!)
const SERIES = [
  { v: 100, vol: 0.92, tick: "JUL PEAK" },
  { v: 96, vol: 0.65 },
  { v: 98, vol: 0.52 },
  { v: 88, vol: 0.88 },
  { v: 91, vol: 0.58 },
  { v: 82, vol: 0.78, tick: "AUG" },
  { v: 85, vol: 0.48 },
  { v: 76, vol: 0.84 },
  { v: 79, vol: 0.54 },
  { v: 71, vol: 0.72, tick: "SEP" },
  { v: 73, vol: 0.46 },
  { v: 66, vol: 0.86 },
  { v: 68, vol: 0.50 },
  { v: 62, vol: 0.82 },
  { v: 60, vol: 0.95, tick: "OCT LOW" },
] as const;

/**
 * Frameless Bloomberg / Financial Times editorial crash visualizer (ZERO dark rounded card boxes, ZERO green on negative news!).
 * - Giant rolling `−40%` kinetic headline beside `STAR50 INDEX · SHANGHAI AI`.
 * - Realistic 15-point jagged stock-index crash trajectory with volume histogram bars, glowing laser lead tip,
 *   `PEAK: ~250× P/E` marker, and animated drawdown caliper.
 * - Monumental `₹40 LAKH CR` (`$480B WIPED OUT`) strip + frameless 2-column Hype (amber) vs Reality (danger red) verdict.
 */
export const ChinaCrashViz: React.FC<{ el: ChinaCrashEl; at: number; starts: number[] }> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const abs = (x: ArchTime | undefined, fb: number) => (x ? (x.s !== undefined ? starts[x.s] ?? at : at) + x.at : fb);

  const H = el.height ?? 1010;
  const crashT = abs(el.crashAt, starts[0] ? starts[0] + 0.35 : at + 0.35);
  const wipeT = abs(el.wipeoutAt, starts[1] ?? crashT + 2.4);

  const curveProg = interpolate(t, [crashT, crashT + 1.55], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const dropVal = Math.round(interpolate(curveProg, [0, 1], [0, 40], clamp));
  const wipeSpring = spring({ frame: Math.max(0, frame - Math.round(wipeT * fps)), fps, config: { damping: 12, stiffness: 150 } });
  const wipeCr = Math.round(interpolate(t, [wipeT, wipeT + 1.0], [0, 40], { ...clamp, easing: Easing.out(Easing.cubic) }));

  // Generous SVG plot geometry (fills vertical space cleanly down toward captions)
  const W = 840;
  const svgH = 490;
  const padL = 78;
  const padR = 32;
  const padT = 62;
  const padB = 64;
  const plotW = W - padL - padR;
  const plotH = svgH - padT - padB;

  const getX = (i: number) => padL + (i / (SERIES.length - 1)) * plotW;
  const getY = (v: number) => padT + plotH - ((v - 45) / 62) * plotH;

  const coords = SERIES.map((p, i) => ({ x: getX(i), y: getY(p.v), ...p }));
  const pathD = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(" ");
  const areaD = `${pathD} L ${coords[coords.length - 1].x} ${padT + plotH} L ${coords[0].x} ${padT + plotH} Z`;

  // Exact laser lead-tip coordinates along the 15-point polyline
  const segFloat = curveProg * (coords.length - 1);
  const segIdx = Math.min(coords.length - 2, Math.floor(segFloat));
  const segLocal = segFloat - segIdx;
  const tipX = coords[segIdx].x + (coords[segIdx + 1].x - coords[segIdx].x) * segLocal;
  const tipY = coords[segIdx].y + (coords[segIdx + 1].y - coords[segIdx].y) * segLocal;

  const peak = coords[0];
  const low = coords[coords.length - 1];

  return (
    <div
      style={{
        width: W,
        height: H,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        boxSizing: "border-box",
      }}
    >
      {/* === TOP HERO STAT ROW (Frameless editorial typography) === */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          borderBottom: "2px solid rgba(244,63,94,0.38)",
          paddingBottom: 16,
        }}
      >
        <div
          style={{
            font: `900 116px ${T.font}`,
            color: T.danger,
            lineHeight: 0.88,
            letterSpacing: -4,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          −{dropVal}%
        </div>

        <div style={{ textAlign: "right", paddingBottom: 6 }}>
          <div style={{ font: `900 36px ${T.font}`, color: T.text, letterSpacing: -0.5 }}>STAR50 INDEX</div>
          <div style={{ font: `700 22px ${T.mono}`, color: T.sub, marginTop: 4 }}>SHANGHAI AI · 4 MONTHS</div>
        </div>
      </div>

      {/* === MIDDLE: Open-Canvas Realistic 15-Point Crash Trajectory + Volume Bars === */}
      <div style={{ width: W, height: svgH, position: "relative" }}>
        <svg viewBox={`0 0 ${W} ${svgH}`} width={W} height={svgH} style={{ display: "block", overflow: "visible" }}>
          <defs>
            <linearGradient id="cc-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#F43F5E" stopOpacity="0.0" />
            </linearGradient>
            <clipPath id="cc-reveal">
              <rect x={padL - 10} y={0} width={(plotW + 24) * curveProg} height={svgH} />
            </clipPath>
          </defs>

          {/* Horizontal reference gridlines */}
          {[100, 80, 60].map((val) => {
            const y = getY(val);
            return (
              <g key={val}>
                <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="rgba(203,213,225,0.14)" strokeDasharray="6 8" />
                <text x={padL - 16} y={y + 8} textAnchor="end" fontFamily={T.mono} fontWeight={700} fontSize={22} fill="#94A3B8">
                  {val}
                </text>
              </g>
            );
          })}

          {/* Subtle market sell-volume histogram bars along the floor */}
          <g clipPath="url(#cc-reveal)">
            {coords.map((c, i) => {
              const bh = c.vol * 78;
              return (
                <rect
                  key={`vol-${i}`}
                  x={c.x - 10}
                  y={padT + plotH - bh}
                  width={20}
                  height={bh}
                  rx={3}
                  fill={i === 0 ? "rgba(245,158,11,0.22)" : "rgba(244,63,94,0.20)"}
                />
              );
            })}
            <path d={areaD} fill="url(#cc-area)" />
            <path d={pathD} fill="none" stroke={T.danger} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          </g>

          {/* Peak ~250× P/E Callout */}
          <g>
            <rect x={peak.x - 4} y={peak.y - 54} width={226} height={38} rx={10} fill="rgba(245,158,11,0.16)" stroke={T.accent} strokeWidth={2} />
            <text x={peak.x + 109} y={peak.y - 28} textAnchor="middle" fontFamily={T.mono} fontWeight={800} fontSize={20} fill={T.accent}>
              PEAK: ~250× P/E
            </text>
          </g>

          {/* Milestone Nodes & X-Axis Labels */}
          {coords.map((c, i) => {
            if (!("tick" in c) || !c.tick) return null;
            const threshold = i / (coords.length - 1);
            const lit = i === 0 || curveProg >= threshold - 0.02;
            const isLow = i === coords.length - 1;
            return (
              <g key={c.tick} opacity={lit ? 1 : 0.28}>
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={isLow || i === 0 ? 10 : 7}
                  fill={isLow ? T.danger : i === 0 ? T.accent : "#FFFFFF"}
                  stroke="#0B1220"
                  strokeWidth={4}
                />
                <text
                  x={c.x}
                  y={svgH - 12}
                  textAnchor={i === 0 ? "start" : isLow ? "end" : "middle"}
                  fontFamily={T.mono}
                  fontWeight={800}
                  fontSize={22}
                  fill={isLow ? T.danger : i === 0 ? T.accent : T.sub}
                >
                  {c.tick}
                </text>
              </g>
            );
          })}

          {/* Animated vertical drawdown caliper on right */}
          {curveProg > 0.92 && (
            <g opacity={interpolate(curveProg, [0.92, 1], [0, 1], clamp)}>
              <line x1={low.x} y1={peak.y} x2={low.x} y2={low.y - 14} stroke={T.danger} strokeWidth={3.5} strokeDasharray="7 6" />
              <rect x={low.x - 196} y={(peak.y + low.y) / 2 - 26} width={180} height={50} rx={12} fill="#0B1220" stroke={T.danger} strokeWidth={2.5} />
              <text x={low.x - 106} y={(peak.y + low.y) / 2 + 8} textAnchor="middle" fontFamily={T.mono} fontWeight={900} fontSize={26} fill={T.danger}>
                −40% DROP
              </text>
            </g>
          )}

          {/* Glowing Laser Lead Tip */}
          {curveProg > 0.02 && (
            <g>
              <circle cx={tipX} cy={tipY} r={18} fill={T.danger} opacity={0.35} />
              <circle cx={tipX} cy={tipY} r={8} fill="#FFFFFF" />
            </g>
          )}
        </svg>
      </div>

      {/* === BOTTOM PAYOFF (Line 2): Monumental ₹40 Lakh Cr Wipeout + Frameless Editorial Verdict === */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 22,
          opacity: Math.min(1, wipeSpring * 1.4),
          transform: `translateY(${(1 - wipeSpring) * 26}px)`,
        }}
      >
        {/* Big Wipeout Strip (editorial left crimson accent bar) */}
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            justifyContent: "space-between",
            padding: "16px 0 16px 22px",
            borderLeft: `6px solid ${T.danger}`,
            background: "linear-gradient(90deg, rgba(244,63,94,0.14) 0%, transparent 100%)",
          }}
        >
          <span style={{ font: `900 58px ${T.font}`, color: T.text, letterSpacing: -2, fontVariantNumeric: "tabular-nums" }}>
            ₹{wipeCr} LAKH CR
          </span>
          <span style={{ font: `800 26px ${T.mono}`, color: "#FDA4AF" }}>$480B WIPED OUT</span>
        </div>

        {/* Clean Frameless 2-Column Editorial Verdict (Amber Hype vs Crimson Failure — ZERO green!) */}
        <div style={{ display: "flex", gap: 28 }}>
          <div style={{ flex: 1, paddingTop: 14, borderTop: `3.5px solid ${T.accent}` }}>
            <div style={{ font: `800 22px ${T.mono}`, color: T.accent, letterSpacing: 1.2 }}>THE HYPE</div>
            <div style={{ font: `800 30px ${T.font}`, color: T.text, marginTop: 6, lineHeight: 1.2 }}>
              250× P/E Promises
            </div>
          </div>

          <div style={{ flex: 1, paddingTop: 14, borderTop: `3.5px solid ${T.danger}` }}>
            <div style={{ font: `800 22px ${T.mono}`, color: T.danger, letterSpacing: 1.2 }}>THE REALITY</div>
            <div style={{ font: `800 30px ${T.font}`, color: T.text, marginTop: 6, lineHeight: 1.2 }}>
              Earnings Missed
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
