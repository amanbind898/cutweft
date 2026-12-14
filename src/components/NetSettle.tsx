import React from "react";
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ArchTime, El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type NetEl = Extract<El, { kind: "netSettle" }>;
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const Bank: React.FC<{ logo: string; label: string; k: number }> = ({ logo, label, k }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, width: 230, opacity: Math.min(1, k * 1.5), transform: `scale(${0.6 + 0.4 * k})` }}>
    <div style={{ width: 170, height: 170, borderRadius: 34, background: "linear-gradient(160deg,#fff,#E2E8F0)", display: "flex", alignItems: "center", justifyContent: "center",
      boxShadow: `0 22px 40px rgba(0,0,0,.5), 0 0 0 6px rgba(${T.accentRgb},.12)` }}>
      <Img src={staticFile(`logos/${logo}.svg`)} style={{ width: 120, height: 120, objectFit: "contain" }} />
    </div>
    <div style={{ font: `800 38px ${T.font}`, color: T.text }}>{label}</div>
  </div>
);

/**
 * Deferred Net Settlement, shown: two banks; `ledgerAt` each writes a ledger entry (no money moves); `flowAt` coins
 * stream both ways all day while two counters climb to `ab` / `ba`; `netAt` the two flows cancel and only the
 * difference (`net`) moves once, through the central bank (`hub`); `cyclesAt` shows the batch schedule note.
 */
export const NetSettle: React.FC<{ el: NetEl; at: number; starts: number[] }> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const abs = (x: ArchTime | undefined) => (x ? (x.s !== undefined ? starts[x.s] ?? at : at) + x.at : 1e9);
  const sp = (t0: number, d = 12) => spring({ frame: frame - Math.round(t0 * fps), fps, config: { damping: d, stiffness: 160 } });

  const enterK = sp(at);
  const ledger = sp(abs(el.ledgerAt));
  const flowT = abs(el.flowAt);
  const amountsT = abs(el.amountsAt);
  const netT = abs(el.netAt);
  const flow = interpolate(t, [flowT, flowT + 0.4, netT, netT + 0.5], [0, 1, 1, 0], clamp);
  const count = interpolate(t, [amountsT, amountsT + 1.4], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const net = sp(netT + 0.5, 10);
  const cycles = sp(abs(el.cyclesAt));
  const W = 840; // content box width
  const laneL = 230, laneR = W - 230;

  const fmt = (s: string, k: number) => {
    const m = s.match(/(\D*)(\d+)(.*)/);
    if (!m) return s;
    return `${m[1]}${Math.round(Number(m[2]) * k)}${m[3]}`;
  };

  const coins = (dir: 1 | -1, y: number, seed: number) =>
    Array.from({ length: 9 }).map((_, i) => {
      const p = (((t - flowT) * (0.55 + rnd(seed + i) * 0.3) + rnd(seed + i * 3)) % 1 + 1) % 1;
      const x = dir === 1 ? laneL + p * (laneR - laneL) : laneR - p * (laneR - laneL);
      return <div key={`${seed}${i}`} style={{ position: "absolute", left: x - 16, top: y - 16, width: 32, height: 32, borderRadius: 16, background: "#FBBF24", border: "3px solid #B45309",
        opacity: flow * Math.sin(p * Math.PI), font: `900 18px/26px ${T.font}`, color: "#78350F", textAlign: "center" }}>₹</div>;
    });

  return (
    <div style={{ position: "relative", width: W, height: 950, opacity: enterK }}>
      <div style={{ position: "absolute", left: 10, top: 0 }}><Bank logo={el.left.logo} label={el.left.label} k={enterK} /></div>
      <div style={{ position: "absolute", right: 10, top: 0 }}><Bank logo={el.right.logo} label={el.right.label} k={enterK} /></div>

      {/* ledgers: an entry, not a transfer */}
      {[{ side: "left", rows: el.left.ledger }, { side: "right", rows: el.right.ledger }].map(({ side, rows }) => (
        <div key={side} style={{ position: "absolute", [side]: 0, top: 260, width: 400, padding: "16px 20px", borderRadius: T.radius.m, background: "#FFFBEB", border: "3px solid #D6C59A",
          boxShadow: "0 16px 30px rgba(0,0,0,.4)", opacity: ledger * (1 - net * 0.75), transform: `translateY(${(1 - ledger) * 40}px) rotate(${side === "left" ? -1.5 : 1.5}deg)` }}>
          <div style={{ font: `700 24px ${T.label}`, color: "#92400E", letterSpacing: 3 }}>LEDGER</div>
          {rows.map((r, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", font: `700 30px ${T.mono}`, color: "#1F2937", marginTop: 8, borderTop: "2px dashed #E7D9B0", paddingTop: 8 }}>
              <span>{r[0]}</span><span style={{ color: r[1].startsWith("-") || r[1].startsWith("−") ? "#DC2626" : "#16A34A" }}>{r[1]}</span>
            </div>
          ))}
        </div>
      ))}

      {/* two lanes of payments all day */}
      {flow > 0 && (
        <>
          <div style={{ position: "absolute", left: laneL, right: W - laneR, top: 70, height: 4, background: `rgba(${T.accentRgb},${0.35 * flow})` }} />
          <div style={{ position: "absolute", left: laneL, right: W - laneR, top: 130, height: 4, background: `rgba(${T.accentRgb},${0.35 * flow})` }} />
          {coins(1, 72, 10)}
          {coins(-1, 132, 50)}
        </>
      )}
      {/* the day's totals each way */}
      {count > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 500, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: 1 - net * 0.5,
          transform: `scale(${1 - net * 0.15}) translateY(${-net * 40}px)` }}>
          {[{ who: `${el.left.label} → ${el.right.label}`, v: el.ab }, { who: `${el.right.label} → ${el.left.label}`, v: el.ba }].map((r, i) => (
            <div key={i} style={{ display: "flex", gap: 30, alignItems: "baseline", font: `800 44px ${T.font}`, color: T.sub, textDecoration: net > 0.5 ? "line-through" : "none", textDecorationColor: T.danger, textDecorationThickness: 5 }}>
              <span>{r.who}</span><span style={{ font: `900 60px ${T.font}`, color: T.text, fontVariantNumeric: "tabular-nums" }}>{fmt(r.v, count)}</span>
            </div>
          ))}
        </div>
      )}

      {/* the net: one move, through the central bank */}
      {net > 0.01 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 690, display: "flex", alignItems: "center", justifyContent: "center", gap: 26, opacity: Math.min(1, net * 1.5), transform: `scale(${0.7 + 0.3 * net})` }}>
          <div style={{ font: `900 92px ${T.font}`, color: T.ok, textShadow: `0 0 30px ${T.ok}88`, letterSpacing: -2 }}>{el.net}</div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <div style={{ width: 120, height: 120, borderRadius: 60, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 16px 30px rgba(0,0,0,.45)" }}>
              <Img src={staticFile(`logos/${el.hub.logo}.svg`)} style={{ width: 104, height: 104 }} />
            </div>
            <div style={{ font: `800 28px ${T.font}`, color: T.text }}>{el.hub.label}</div>
          </div>
          <div style={{ font: `800 34px/1.15 ${T.font}`, color: T.sub, width: 260 }}>{el.netNote ?? "moves once"}</div>
        </div>
      )}

      {/* batch schedule */}
      {cycles > 0.01 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 890, display: "flex", justifyContent: "center", gap: 14, opacity: Math.min(1, cycles * 1.5) }}>
          {(el.cycles ?? ["CYCLE 1", "CYCLE 2", "CYCLE 3", "…"]).map((c, i) => {
            const k = sp(abs(el.cyclesAt) + i * 0.18, 11);
            return <div key={i} style={{ font: `700 32px ${T.label}`, letterSpacing: 2, color: T.bg, background: T.accent, padding: "6px 18px", borderRadius: T.radius.s, transform: `scale(${k})` }}>{c}</div>;
          })}
        </div>
      )}
    </div>
  );
};
