import React from "react";
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ArchTime, El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type PnrEl = Extract<El, { kind: "pnrCard" }>;
type QueuesEl = Extract<El, { kind: "quotaQueues" }>;
type GridEl = Extract<El, { kind: "berthGrid" }>;
type Tone = "ok" | "danger" | "warn" | undefined;

const toneCol = (tone: Tone) => (tone === "danger" ? T.danger : tone === "ok" ? T.ok : tone === "warn" ? T.warn : T.accent);
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const useAbs = (at: number, starts: number[]) => (x: ArchTime | undefined) => (x ? (x.s !== undefined ? starts[x.s] ?? at : at) + x.at : at);

/**
 * A PNR status screen (generic railway app look — no official logo): train + route header, one row per passenger
 * whose status chip flips through a timeline (GNWL 40 → CNF B3 42), an optional rubber `stamp` that slams on.
 */
export const PnrCard: React.FC<{ el: PnrEl; at: number; starts: number[] }> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const abs = useAbs(at, starts);
  const k = spring({ frame: frame - Math.round(at * fps), fps, config: { damping: 14, stiffness: 140 } });
  const stampT = el.stamp ? abs(el.stamp) : 1e9;
  const sk = spring({ frame: frame - Math.round(stampT * fps), fps, config: { damping: 9, stiffness: 220 } });
  return (
    <div style={{ position: "relative", width: 840, borderRadius: 30, overflow: "hidden", background: "#0E1626", border: `3px solid ${T.line}`,
      boxShadow: "0 30px 60px rgba(0,0,0,.5)", opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 50}px) scale(${0.94 + 0.06 * k})` }}>
      <div style={{ padding: "22px 30px", background: "linear-gradient(90deg,#1D4ED8,#2563EB)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ font: `700 24px ${T.mono}`, color: "#BFDBFE", letterSpacing: 2 }}>PNR STATUS · {el.pnr}</div>
          <div style={{ font: `800 40px ${T.font}`, color: "#fff", marginTop: 4 }}>{el.train}</div>
        </div>
        <div style={{ font: `800 30px ${T.mono}`, color: "#fff", textAlign: "right" }}>{el.cls}</div>
      </div>
      <div style={{ padding: "8px 30px 14px" }}>
        {el.rows.map((r, i) => {
          const tl = r.status.map((st) => ({ ...st, t0: abs(st) }));
          const cur = tl.filter((x) => t >= x.t0).pop() ?? tl[0];
          const flip = interpolate(t, [cur.t0, cur.t0 + 0.25], [0, 1], clamp);
          const c = toneCol(cur.tone);
          const rk = interpolate(t, [at + 0.3 + i * 0.25, at + 0.6 + i * 0.25], [0, 1], clamp);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, padding: "18px 0", borderTop: i ? `2px solid ${T.line}` : "none", opacity: rk }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ font: `800 36px ${T.font}`, color: T.text }}>{r.name}</div>
                <div style={{ font: `700 26px ${T.mono}`, color: T.sub, marginTop: 4 }}>{r.route}</div>
              </div>
              <div style={{ minWidth: 300, textAlign: "center", padding: "12px 20px", borderRadius: 16, background: `${c}22`, border: `3px solid ${c}`,
                font: `800 40px ${T.mono}`, color: c, transform: `perspective(600px) rotateX(${(1 - flip) * 90}deg)`, boxShadow: cur.tone ? `0 0 26px ${c}55` : "none" }}>
                {cur.text}
              </div>
            </div>
          );
        })}
      </div>
      {el.stamp && sk > 0.01 && (
        <div style={{ position: "absolute", right: 40, top: "42%", transform: `rotate(-10deg) scale(${1.8 - 0.8 * Math.min(1, sk)})`, opacity: Math.min(1, sk * 2),
          font: `900 64px ${T.font}`, color: toneCol(el.stamp.tone ?? "danger"), border: `7px solid ${toneCol(el.stamp.tone ?? "danger")}`, borderRadius: 14,
          padding: "4px 22px", background: "rgba(14,22,38,.85)", letterSpacing: 2 }}>{el.stamp.text}</div>
      )}
    </div>
  );
};

/**
 * The hero idea: the waitlist is NOT one line — each quota is its own queue, fed by a different number of cancellations.
 * Lanes of numbered ticket chips; at `freeAt` freed seats (green) drop into each lane and clear chips from the front
 * (as many as that lane's `supply`); the highlighted `you` chip walks forward; at `resultAt` each `you` shows CNF or WL left.
 */
export const QuotaQueues: React.FC<{ el: QueuesEl; at: number; starts: number[] }> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const abs = useAbs(at, starts);
  const freeT = abs(el.freeAt);
  const resT = el.resultAt ? abs(el.resultAt) : 1e9;
  const W = 840;
  return (
    <div style={{ width: W, display: "flex", flexDirection: "column", gap: 26 }}>
      {el.lanes.map((ln, li) => {
        const t0 = abs(ln);
        const k = spring({ frame: frame - Math.round(t0 * fps), fps, config: { damping: 14, stiffness: 150 } });
        const c = toneCol(ln.tone);
        const n = ln.length;
        // big readable tickets: wrap long queues into rows (front of the queue = top-left)
        const perRow = 12;
        const gap = 8;
        const chip = Math.floor((W - 24 - (perRow - 1) * gap) / perRow);
        const rows = Math.ceil(n / perRow);
        const fedF = interpolate(t, [freeT + li * 0.15, freeT + li * 0.15 + 3.0], [0, ln.supply], { ...clamp, easing: Easing.inOut(Easing.quad) });
        const fed = Math.floor(fedF);
        const youLeft = ln.you ? Math.max(0, ln.you.pos - fed) : 0;
        const youDone = ln.you ? fed >= ln.you.pos : false;
        const res = ln.you && t >= resT;
        // people mode: each slot is a person (illustrated sprite) standing in line, number tag at their feet
        const ppl = el.people;
        const rowH = ppl ? 114 : chip + gap;
        const slot = (q: number) => ({ x: 12 + (q % perRow) * (chip + gap), y: 12 + Math.floor(q / perRow) * rowH });
        return (
          <div key={li} style={{ opacity: Math.min(1, k * 1.5), transform: `translateX(${(1 - k) * 60}px)` }}>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 10 }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
                <span style={{ font: `900 46px ${T.mono}`, color: c }}>{ln.code}</span>
                <span style={{ font: `700 26px ${T.font}`, color: T.sub }}>{ln.sub}</span>
              </div>
              {t > freeT && <span style={{ font: `800 30px ${T.mono}`, color: T.ok }}>+{fed} seats</span>}
            </div>
            <div style={{ position: "relative", height: rows * rowH + 16, borderRadius: 16, background: "rgba(255,255,255,.04)", border: `2px solid ${T.line}`, overflow: "hidden" }}>
              {Array.from({ length: n }).map((_, i) => {
                const pos = i + 1;
                if (pos <= fed) return null; // got a seat — gone from the queue
                const isYou = !!ln.you && pos === ln.you.pos;
                // glide forward smoothly between slots as seats arrive
                const q = pos - 1 - fedF;
                const a = slot(Math.floor(Math.max(0, q))), b2 = slot(Math.ceil(Math.max(0, q)));
                const f = Math.max(0, q) - Math.floor(Math.max(0, q));
                const sameRow = a.y === b2.y;
                const x = sameRow ? a.x + (b2.x - a.x) * f : (f < 0.5 ? a.x : b2.x), y = sameRow ? a.y : (f < 0.5 ? a.y : b2.y);
                const appear = interpolate(t, [t0 + 0.2 + i * 0.015, t0 + 0.4 + i * 0.015], [0, 1], clamp);
                const youCol = isYou ? (res ? (youDone ? T.ok : T.danger) : "#fff") : undefined;
                if (ppl) {
                  const sprite = ppl[(i * 7 + li * 3) % ppl.length];
                  const step = Math.abs(Math.sin(fedF * Math.PI)) * 4; // little hop while the line moves
                  return (
                    <div key={i} style={{ position: "absolute", left: x, top: y - step, width: chip, height: 120, opacity: appear * (sameRow ? 1 : Math.abs(f - 0.5) * 2), zIndex: isYou ? 3 : 1 }}>
                      <Img src={staticFile(sprite)} style={{ position: "absolute", left: "50%", bottom: 22, height: isYou ? 104 : 92, transform: "translateX(-50%)",
                        filter: isYou ? `drop-shadow(0 0 10px ${youCol}) drop-shadow(0 0 4px ${youCol})` : `drop-shadow(0 4px 4px rgba(0,0,0,.5)) saturate(.85)` }} />
                      <div style={{ position: "absolute", left: "50%", bottom: 0, transform: "translateX(-50%)", minWidth: 36, padding: "1px 6px", borderRadius: 7, textAlign: "center",
                        background: isYou ? youCol : `${c}55`, border: `2px solid ${isYou ? youCol : c}`, font: `800 ${isYou ? 20 : 16}px ${T.mono}`, color: isYou ? T.bg : T.text }}>{pos}</div>
                    </div>
                  );
                }
                return (
                  <div key={i} style={{ position: "absolute", left: x, top: y, width: chip, height: chip, borderRadius: 10,
                    background: isYou ? youCol : `${c}40`, border: isYou ? `3px solid ${youCol}` : `2px solid ${c}99`,
                    boxShadow: isYou ? `0 0 26px ${youCol}` : "none", opacity: appear * (sameRow ? 1 : Math.abs(f - 0.5) * 2), transform: isYou ? "scale(1.12)" : undefined,
                    display: "flex", alignItems: "center", justifyContent: "center", font: `800 ${isYou ? 28 : 24}px ${T.mono}`, color: isYou ? T.bg : T.text, zIndex: isYou ? 2 : 1 }}>
                    {pos}
                  </div>
                );
              })}
              {/* freed seats flying in to the front of the queue */}
              {t > freeT && Array.from({ length: Math.min(ln.supply, 16) }).map((_, j) => {
                const tj = freeT + li * 0.15 + (j / Math.min(ln.supply, 16)) * 2.8;
                const p = interpolate(t, [tj, tj + 0.35], [0, 1], clamp);
                if (p <= 0 || p >= 1) return null;
                return <div key={`f${j}`} style={{ position: "absolute", left: 12 + p * 10, top: -30 + p * 50, width: chip * 0.6, height: chip * 0.6, borderRadius: 8,
                  background: T.ok, boxShadow: `0 0 16px ${T.ok}`, opacity: 1 - p * 0.5, zIndex: 3 }} />;
              })}
            </div>
            {ln.you && (
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10, font: `800 30px ${T.mono}` }}>
                <span style={{ color: T.text }}>{ln.you.label} · {ln.code} {ln.you.pos}{t > freeT && !youDone ? ` → ${youLeft} left` : ""}</span>
                {res && <span style={{ color: youDone ? T.ok : T.danger }}>{youDone ? "CONFIRMED ✓" : "STILL WAITING ✗"}</span>}
              </div>
            )}
          </div>
        );
      })}
      {el.note && <div style={{ font: `700 24px ${T.mono}`, color: T.muted, textAlign: "center" }}>{el.note}</div>}
    </div>
  );
};

/**
 * One coach as a grid of berths, coloured by quota as each quota is named (`groups` in order, each with a count and
 * an `at`). Shows how small the PQ slice is. `label` under it (e.g. "example coach — numbers illustrative").
 */
export const BerthGrid: React.FC<{ el: GridEl; at: number; starts: number[] }> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const abs = useAbs(at, starts);
  const total = el.groups.reduce((a, g) => a + g.count, 0);
  const cols = el.cols ?? 8;
  const cell = Math.floor((840 - (cols - 1) * 12) / cols);
  const ch = Math.round(cell * 0.42);
  const owner: number[] = [];
  el.groups.forEach((g, gi) => { for (let i = 0; i < g.count; i++) owner.push(gi); });
  const k = spring({ frame: frame - Math.round(at * fps), fps, config: { damping: 14, stiffness: 140 } });
  return (
    <div style={{ width: 840, opacity: Math.min(1, k * 1.5) }}>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${cell}px)`, gap: 12 }}>
        {Array.from({ length: total }).map((_, i) => {
          const g = el.groups[owner[i]];
          const gt = abs(g);
          const idx = owner.slice(0, i).filter((o) => o === owner[i]).length;
          const on = interpolate(t, [gt + idx * 0.02, gt + idx * 0.02 + 0.2], [0, 1], clamp);
          const c = toneCol(g.tone);
          return <div key={i} style={{ height: ch, borderRadius: 8, background: on > 0 ? `${c}` : "rgba(255,255,255,.08)", opacity: 0.25 + 0.75 * on,
            boxShadow: on > 0.5 && g.tone === "danger" ? `0 0 14px ${c}` : "none", transform: `scale(${0.9 + 0.1 * on})` }} />;
        })}
      </div>
      <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "12px 28px", marginTop: 28 }}>
        {el.groups.map((g, gi) => {
          const on = t >= abs(g);
          return (
            <div key={gi} style={{ display: "flex", alignItems: "center", gap: 10, opacity: on ? 1 : 0.25 }}>
              <div style={{ width: 28, height: 28, borderRadius: 7, background: toneCol(g.tone) }} />
              <span style={{ font: `800 32px ${T.mono}`, color: T.text }}>{g.code}</span>
              <span style={{ font: `700 26px ${T.font}`, color: T.sub }}>{g.sub}</span>
            </div>
          );
        })}
      </div>
      {el.label && <div style={{ font: `700 24px ${T.mono}`, color: T.muted, textAlign: "center", marginTop: 18 }}>{el.label}</div>}
    </div>
  );
};
