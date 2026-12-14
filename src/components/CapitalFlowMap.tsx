import React from "react";
import { Easing, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ArchTime, El } from "../types";
import { theme as T } from "../theme";

type CapitalFlowEl = Extract<El, { kind: "capitalFlowMap" }>;

const BACKERS = [
  { name: "Alphabet", weight: "3.4%", logo: "google" },
  { name: "Amazon", weight: "2.2%", logo: "amazon" },
  { name: "Microsoft", weight: "1.4%", logo: "microsoft" },
] as const;

const APPS = [
  { name: "Groww", sub: "US Stocks", logo: "groww.png", fullBleed: false },
  { name: "INDmoney", sub: "Direct US Equity", logo: "indmoney.jpg", fullBleed: true },
] as const;

/** Cubic Bezier evaluator for live capital comet arcs from Mumbai (India) → US Tech Hubs. */
const bezier = (
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  p3: [number, number],
  u: number
): [number, number] => {
  const m = 1 - u;
  return [
    m * m * m * p0[0] + 3 * m * m * u * p1[0] + 3 * m * u * u * p2[0] + u * u * u * p3[0],
    m * m * m * p0[1] + 3 * m * m * u * p1[1] + 3 * m * u * u * p2[1] + u * u * u * p3[1],
  ];
};

/**
 * Frameless editorial India → USA capital corridor map + open-canvas real brand-logo rails (ZERO boxed card slop!).
 * - Top: Real geographic vector silhouettes (`india-styled.svg` CC-BY-4.0 @svg-maps/india with full J&K/Northeast +
 *   `usa-styled.svg` CC0 contiguous 48 states) with glowing Mumbai → Wall Street/SF comet arcs.
 * - Rail 1 (Line 2): Parag Parikh / Nasdaq 100 Mutual Funds → Google, Amazon, Microsoft → Anthropic.
 * - Rail 2 (Line 3): Direct US tech equity apps → Groww & INDmoney (no unexplained acronyms).
 */
export const CapitalFlowMap: React.FC<{ el: CapitalFlowEl; at: number; starts: number[] }> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const abs = (x: ArchTime | undefined, fb: number) => (x ? (x.s !== undefined ? starts[x.s] ?? at : at) + x.at : fb);

  const H = el.height ?? 1020;
  const backersT = abs(el.backersAt, starts[1] ?? at + 2.2);
  const appsT = abs(el.appsAt, starts[2] ?? backersT + 3.0);

  const mapIn = spring({ frame: Math.max(0, frame - Math.round(at * fps)), fps, config: { damping: 15, stiffness: 120 } });
  const rail1 = spring({ frame: Math.max(0, frame - Math.round(backersT * fps)), fps, config: { damping: 13, stiffness: 140 } });
  const rail2 = spring({ frame: Math.max(0, frame - Math.round(appsT * fps)), fps, config: { damping: 13, stiffness: 140 } });

  const flowActive = t >= backersT - 0.15;
  const pulse = 0.72 + 0.28 * Math.sin((t - at) * 4.5);

  // Mumbai beacon (148, 266) → Wall Street / Silicon Valley beacon (676, 206) inside 840×430 map stage
  const ARCS: { p0: [number, number]; p1: [number, number]; p2: [number, number]; p3: [number, number]; col: string; phase: number }[] = [
    { p0: [148, 266], p1: [305, 58], p2: [525, 42], p3: [676, 206], col: "#F59E0B", phase: 0 },
    { p0: [148, 266], p1: [330, 128], p2: [515, 118], p3: [676, 206], col: "#4ADE80", phase: 0.34 },
    { p0: [148, 266], p1: [350, 202], p2: [520, 200], p3: [676, 206], col: "#38BDF8", phase: 0.67 },
  ];

  return (
    <div
      style={{
        width: 840,
        height: H,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        boxSizing: "border-box",
      }}
    >
      {/* === TOP: Accurate Geographic India → USA Corridor with Live Capital Comets === */}
      <div
        style={{
          position: "relative",
          width: 840,
          height: 430,
          opacity: mapIn,
          transform: `translateY(${(1 - mapIn) * 20}px)`,
        }}
      >
        {/* Subtle ambient radial blooms under the two real maps */}
        <div
          style={{
            position: "absolute",
            left: 24,
            top: 46,
            width: 310,
            height: 310,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(245,158,11,0.22) 0%, transparent 70%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 12,
            top: 66,
            width: 340,
            height: 270,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(74,222,128,0.20) 0%, transparent 70%)",
          }}
        />

        {/* Real Accurate India Map SVG (@svg-maps/india, CC BY 4.0) */}
        <Img
          src={staticFile("ai-ipo-vs-bubble/art/india-styled.svg")}
          style={{
            position: "absolute",
            left: 34,
            top: 28,
            width: 300,
            height: 340,
            objectFit: "contain",
            filter: "drop-shadow(0 12px 24px rgba(0,0,0,0.55))",
          }}
        />

        {/* Real Accurate Contiguous USA Map SVG (Wikimedia CC0) */}
        <Img
          src={staticFile("ai-ipo-vs-bubble/art/usa-styled.svg")}
          style={{
            position: "absolute",
            right: 8,
            top: 96,
            width: 348,
            height: 210,
            objectFit: "contain",
            filter: "drop-shadow(0 12px 24px rgba(0,0,0,0.55))",
          }}
        />

        {/* Animated Capital Arcs + Mumbai & US Hub Beacons overlaid in exact SVG coordinates */}
        <svg
          viewBox="0 0 840 430"
          width={840}
          height={430}
          style={{ position: "absolute", inset: 0, display: "block", overflow: "visible" }}
        >
          {/* Subtle meridian grid curves */}
          {[92, 182, 272, 352].map((cy, i) => (
            <path
              key={i}
              d={`M 16 ${cy} Q 420 ${cy - 44} 824 ${cy}`}
              fill="none"
              stroke="rgba(148,163,184,0.09)"
              strokeWidth={1.5}
              strokeDasharray="6 9"
            />
          ))}

          {/* Live capital comet trajectories */}
          {ARCS.map((arc, k) => {
            const d = `M ${arc.p0[0]} ${arc.p0[1]} C ${arc.p1[0]} ${arc.p1[1]}, ${arc.p2[0]} ${arc.p2[1]}, ${arc.p3[0]} ${arc.p3[1]}`;
            const raw = ((t - backersT) * 0.62 + arc.phase) % 1;
            const u = raw < 0 ? raw + 1 : raw;
            const head = Easing.inOut(Easing.quad)(u);
            return (
              <g key={k}>
                <path d={d} fill="none" stroke={arc.col} strokeWidth={3} strokeOpacity={flowActive ? 0.34 : 0.14} strokeDasharray="7 7" />
                {flowActive &&
                  Array.from({ length: 16 }).map((_, q) => {
                    const pu = Math.max(0, head - q * 0.018);
                    const [cx, cy] = bezier(arc.p0, arc.p1, arc.p2, arc.p3, pu);
                    const op = (1 - q / 16) * Math.sin(Math.min(1, head * 1.08) * Math.PI);
                    return (
                      <circle
                        key={q}
                        cx={cx}
                        cy={cy}
                        r={q === 0 ? 10 : Math.max(2.5, 8 - q * 0.35)}
                        fill={q === 0 ? "#FFFFFF" : arc.col}
                        opacity={Math.max(0, op)}
                      />
                    );
                  })}
              </g>
            );
          })}

          {/* Mumbai Origin Beacon */}
          <circle cx={148} cy={266} r={20 * pulse} fill="rgba(245,158,11,0.30)" />
          <circle cx={148} cy={266} r={8.5} fill="#F59E0B" stroke="#FFFFFF" strokeWidth={3} />

          {/* USA Wall Street / AI Hub Beacon */}
          <circle cx={676} cy={206} r={20 * pulse} fill="rgba(74,222,128,0.30)" />
          <circle cx={676} cy={206} r={8.5} fill="#4ADE80" stroke="#FFFFFF" strokeWidth={3} />

          {/* Clean Geographic Labels */}
          <text x={184} y={398} textAnchor="middle" fontFamily={T.mono} fontWeight={800} fontSize={23} fill={T.accent} letterSpacing={1.5}>
            INDIA · YOUR SIP
          </text>
          <text x={658} y={398} textAnchor="middle" fontFamily={T.mono} fontWeight={800} fontSize={23} fill={T.ok} letterSpacing={1.5}>
            USA · AI CAPITAL
          </text>
          {/* Quiet required CC-BY-4.0 map attribution */}
          <text x={420} y={422} textAnchor="middle" fontFamily={T.mono} fontWeight={500} fontSize={14} fill="rgba(148,163,184,0.52)">
            Map: @svg-maps/india (CC BY 4.0)
          </text>
        </svg>
      </div>

      {/* === RAIL 1 (Line 2): Open-Canvas Mutual Fund Backers → Anthropic (ZERO heavy dark boxes!) === */}
      <div
        style={{
          opacity: Math.min(1, rail1 * 1.4),
          transform: `translateY(${(1 - rail1) * 26}px)`,
          display: "flex",
          flexDirection: "column",
          gap: 18,
          paddingTop: 18,
          borderTop: "1.5px solid rgba(255,255,255,0.12)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ font: `800 24px ${T.mono}`, color: T.accent, letterSpacing: 1 }}>
            1. PARAG PARIKH & NASDAQ 100 MFs
          </span>
          <span style={{ font: `700 22px ${T.mono}`, color: T.sub }}>INDIRECT ROUTE</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14, padding: "6px 0" }}>
          {BACKERS.map((b) => (
            <div
              key={b.name}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 10,
              }}
            >
              <div
                style={{
                  width: 96,
                  height: 96,
                  borderRadius: 22,
                  background: "linear-gradient(145deg, #FFFFFF, #E2E8F0)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 12px 24px rgba(0,0,0,0.42)",
                }}
              >
                <Img src={staticFile(`logos/${b.logo}.svg`)} style={{ width: 70, height: 70, objectFit: "contain" }} />
              </div>
              <span style={{ font: `800 24px ${T.font}`, color: T.text }}>{b.name}</span>
              <span style={{ font: `800 22px ${T.mono}`, color: T.ok }}>{b.weight}</span>
            </div>
          ))}

          <span style={{ font: `900 40px ${T.font}`, color: T.accent, flexShrink: 0, paddingBottom: 24 }}>→</span>

          {/* Anthropic Destination Anchor */}
          <div
            style={{
              width: 174,
              flexShrink: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 10,
            }}
          >
            <div
              style={{
                width: 98,
                height: 98,
                borderRadius: 24,
                background: "linear-gradient(145deg, #FFFFFF, #E2E8F0)",
                border: `3.5px solid ${T.ok}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 14px 28px rgba(0,0,0,0.48)",
              }}
            >
              <Img src={staticFile("logos/claude.svg")} style={{ width: 72, height: 72 }} />
            </div>
            <span style={{ font: `900 25px ${T.font}`, color: T.text }}>Anthropic</span>
            <span style={{ font: `800 20px ${T.mono}`, color: T.ok, textAlign: "center", whiteSpace: "nowrap" }}>AI BACKED</span>
          </div>
        </div>
      </div>

      {/* === RAIL 2 (Line 3): Open-Canvas Direct Indian Retail Platforms === */}
      <div
        style={{
          opacity: Math.min(1, rail2 * 1.4),
          transform: `translateY(${(1 - rail2) * 26}px)`,
          display: "flex",
          flexDirection: "column",
          gap: 18,
          paddingTop: 18,
          borderTop: "1.5px solid rgba(255,255,255,0.12)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ font: `800 24px ${T.mono}`, color: "#38BDF8", letterSpacing: 1 }}>
            2. DIRECT US TECH SHARES
          </span>
          <span style={{ font: `700 22px ${T.mono}`, color: T.sub }}>INDIAN APPS</span>
        </div>

        <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center", padding: "6px 0" }}>
          {APPS.map((app) => (
            <div
              key={app.name}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 18,
              }}
            >
              <div
                style={{
                  width: 94,
                  height: 94,
                  borderRadius: 22,
                  background: app.fullBleed ? "#000000" : "linear-gradient(145deg, #FFFFFF, #E2E8F0)",
                  overflow: "hidden",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  boxShadow: "0 12px 24px rgba(0,0,0,0.42)",
                }}
              >
                <Img
                  src={staticFile(`logos/${app.logo}`)}
                  style={{
                    width: app.fullBleed ? "100%" : 78,
                    height: app.fullBleed ? "100%" : 78,
                    objectFit: app.fullBleed ? "cover" : "contain",
                  }}
                />
              </div>
              <div>
                <div style={{ font: `900 32px ${T.font}`, color: T.text }}>{app.name}</div>
                <div style={{ font: `700 22px ${T.mono}`, color: "#38BDF8", marginTop: 3 }}>{app.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
