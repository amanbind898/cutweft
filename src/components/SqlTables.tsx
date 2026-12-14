import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ArchTime, El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type TablesEl = Extract<El, { kind: "sqlTables" }>;
const HEAD = 76, COLS = 58, ROW = 92, GAP = 30;

/**
 * Real database tables: each table (name bar + column headers + rows that type in one by one) appears on its time;
 * `highlight` lights rows; `joins` draw a link from a row in one table to a row in the other (the relation).
 * One table = full width; two = side by side.
 */
export const SqlTables: React.FC<{ el: TablesEl; at: number; starts: number[] }> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const abs = (x: ArchTime | undefined) => (x ? (x.s !== undefined ? starts[x.s] ?? at : at) + x.at : at);
  const n = el.tables.length;
  const W = 840;
  const tw = n === 1 ? W : (W - GAP) / 2;
  const tx = (i: number) => (n === 1 ? 0 : i * (tw + GAP));
  const rowY = (r: number) => HEAD + COLS + r * ROW + ROW / 2;
  const H = HEAD + COLS + Math.max(...el.tables.map((tb) => tb.rows.length)) * ROW + 8;
  const lit = (ti: number, ri: number) => (el.highlight ?? []).filter((h) => h.table === ti && h.row === ri && t >= abs(h) && (h.until === undefined || t < abs(h.until))).pop();

  return (
    <div style={{ position: "relative", width: W, height: H }}>
      {el.tables.map((tb, ti) => {
        const t0 = abs(tb.at);
        const k = spring({ frame: frame - Math.round(t0 * fps), fps, config: { damping: 14, stiffness: 150 } });
        // columns sized by their longest content (so "Cutting Chai" fits and short ids stay narrow)
        const need = tb.cols.map((c, ci) => Math.max(c.length, ...tb.rows.map((r) => (r[ci] ?? "").length)) + 1.5);
        const sum = need.reduce((x, y) => x + y, 0);
        const cwOf = (ci: number) => (tw * need[ci]) / sum;
        return (
          <div key={ti} style={{ position: "absolute", left: tx(ti), top: 0, width: tw, borderRadius: 20, overflow: "hidden", ...T.glass, border: `3px solid ${T.line}`,
            opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 40}px)` }}>
            <div style={{ height: HEAD, display: "flex", alignItems: "center", padding: "0 18px", gap: 12, background: `rgba(${T.accentRgb},.16)`, borderBottom: `2px solid ${T.line}` }}>
              <svg width={28} height={28} viewBox="0 0 24 24"><ellipse cx={12} cy={5} rx={8} ry={3} fill="none" stroke={T.accent} strokeWidth={2} /><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" fill="none" stroke={T.accent} strokeWidth={2} /></svg>
              <div style={{ font: `800 38px ${T.mono}`, color: T.accent }}>{tb.name}</div>
            </div>
            <div style={{ display: "flex", height: COLS, alignItems: "center", borderBottom: `2px solid ${T.line}` }}>
              {tb.cols.map((c, ci) => <div key={ci} style={{ width: cwOf(ci), padding: "0 14px", font: `700 28px ${T.mono}`, color: T.muted, whiteSpace: "nowrap", overflow: "hidden" }}>{c}</div>)}
            </div>
            {tb.rows.map((row, ri) => {
              const rt = t0 + 0.35 + ri * (tb.step ?? 0.3);
              const rk = interpolate(t, [rt, rt + 0.25], [0, 1], clamp);
              const h = lit(ti, ri);
              const col = h?.tone === "warn" ? T.warn : h?.tone === "ok" ? T.ok : T.accent;
              return (
                <div key={ri} style={{ display: "flex", height: ROW, alignItems: "center", opacity: rk, transform: `translateX(${(1 - rk) * 20}px)`,
                  background: h ? `${col}2E` : ri % 2 ? "rgba(255,255,255,.03)" : "transparent", boxShadow: h ? `inset 4px 0 0 ${col}` : "none" }}>
                  {row.map((cell, ci) => <div key={ci} style={{ width: cwOf(ci), padding: "0 14px", font: `700 38px ${T.mono}`, color: h ? T.text : T.sub, whiteSpace: "nowrap", overflow: "hidden" }}>{cell}</div>)}
                </div>
              );
            })}
          </div>
        );
      })}
      {/* relations: a link from one row to another */}
      {n === 2 && (
        <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
          {(el.joins ?? []).map((j, i) => {
            const k = interpolate(t, [abs(j), abs(j) + 0.5], [0, 1], clamp);
            if (k <= 0) return null;
            const x1 = tx(0) + tw - 6, y1 = rowY(j.from), x2 = tx(1) + 6, y2 = rowY(j.to);
            const mx = (x1 + x2) / 2;
            return (
              <g key={i}>
                <path d={`M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`} fill="none" stroke={T.warn} strokeWidth={5} strokeDasharray={260} strokeDashoffset={260 * (1 - k)}
                  style={{ filter: `drop-shadow(0 0 8px ${T.warn})` }} />
                <circle cx={x1} cy={y1} r={8 * k} fill={T.warn} />
                <circle cx={x2} cy={y2} r={8 * k} fill={T.warn} />
              </g>
            );
          })}
        </svg>
      )}
      {el.joinLabel && n === 2 && (el.joins ?? []).length > 0 && t >= abs(el.joins![0]) + 0.3 && (
        <div style={{ position: "absolute", left: W / 2, top: H + 16, transform: "translateX(-50%)", padding: "8px 20px", borderRadius: 12, border: `2px solid ${T.warn}`,
          background: "rgba(8,13,25,.9)", font: `700 28px ${T.mono}`, color: T.warn, whiteSpace: "nowrap" }}>{el.joinLabel}</div>
      )}
    </div>
  );
};
