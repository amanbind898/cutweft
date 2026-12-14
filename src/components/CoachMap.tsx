import React from "react";
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ArchTime, El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type MapEl = Extract<El, { kind: "coachMap" }>;

// one bay of a 3-tier coach: main berths LB MB UB on both sides + side lower / side upper across the aisle
const BAY = [
  { code: "LB", col: 0, row: 2 }, { code: "MB", col: 0, row: 1 }, { code: "UB", col: 0, row: 0 },
  { code: "LB", col: 1, row: 2 }, { code: "MB", col: 1, row: 1 }, { code: "UB", col: 1, row: 0 },
  { code: "SL", col: 3, row: 2 }, { code: "SU", col: 3, row: 0 },
];

/**
 * A coach seat map (our own design): `bays` bays stacked vertically, each 8 berths numbered like a 3A coach
 * (1–8, 9–16…). `people` sit in berths (avatar image or initials) and can MOVE to another berth at `moveAt`
 * (e.g. RAC → a freed berth); two people on one side-lower share it (split half/half). `free` lights a berth green
 * ("KHAALI") at its time; `focus` dims every bay except the one in focus.
 */
export const CoachMap: React.FC<{ el: MapEl; at: number; starts: number[] }> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const abs = (x: ArchTime | undefined) => (x ? (x.s !== undefined ? starts[x.s] ?? at : at) + x.at : 1e9);
  const W = 840, colW = 190, gapW = 18, aisle = 90;
  const rowH = 128, bayH = rowH * 3 + 56;
  const colX = (c: number) => (c < 3 ? 40 + c * (colW + gapW) : 40 + 2 * (colW + gapW) + aisle - gapW);
  const k = spring({ frame: frame - Math.round(at * fps), fps, config: { damping: 14, stiffness: 140 } });
  const pos = (berth: number) => {
    const bay = Math.floor((berth - 1) / 8), b = BAY[(berth - 1) % 8];
    return { x: colX(b.col), y: 76 + bay * bayH + b.row * rowH, w: b.col === 3 ? 200 : colW, code: b.code, bay };
  };
  const H = 76 + el.bays * bayH;
  const focusBay = el.focus ? Math.floor((el.focus.berth - 1) / 8) : -1;
  const focusK = el.focus ? interpolate(t, [abs(el.focus), abs(el.focus) + 0.6], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }) : 0;

  return (
    <div style={{ position: "relative", width: W, height: H, borderRadius: 28, background: "rgba(15,23,42,.85)", border: `3px solid ${T.line}`,
      opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 40}px)`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 30, top: 20, font: `700 26px ${T.mono}`, color: T.sub, letterSpacing: 2 }}>{el.title ?? "COACH B3 · SEAT MAP"}</div>
      {/* aisle */}
      <div style={{ position: "absolute", left: colX(2) + colW + 20, top: 70, width: 2, height: H - 90, borderLeft: `3px dashed ${T.line}` }} />
      {Array.from({ length: el.bays * 8 }).map((_, i) => {
        const berth = (el.firstBerth ?? 1) + i;
        const p = pos(i + 1);
        const fr = (el.free ?? []).find((f) => f.berth === berth);
        const isFree = fr && t >= abs(fr);
        const dim = el.focus && p.bay !== focusBay ? 1 - 0.7 * focusK : 1;
        return (
          <div key={i} style={{ position: "absolute", left: p.x, top: p.y, width: p.w, height: rowH - 12, borderRadius: 12,
            background: isFree ? "rgba(74,222,128,.18)" : "rgba(30,41,59,.9)", border: `2px solid ${isFree ? T.ok : T.line}`,
            boxShadow: isFree ? `0 0 20px ${T.ok}66` : "none", opacity: dim, padding: "6px 10px" }}>
            <div style={{ font: `800 34px ${T.mono}`, color: T.text, lineHeight: 1.1 }}>{berth}</div>
            <div style={{ font: `700 22px ${T.mono}`, color: isFree ? T.ok : T.sub }}>{isFree ? "FREE ✓" : p.code}</div>
          </div>
        );
      })}
      {(el.people ?? []).map((pp, i) => {
        const t0 = abs(pp);
        const ap = spring({ frame: frame - Math.round(t0 * fps), fps, config: { damping: 12, stiffness: 170 } });
        if (ap <= 0.01) return null;
        const mv = pp.moveTo ? interpolate(t, [abs(pp.moveAt), abs(pp.moveAt) + 1.0], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }) : 0;
        const a = pos(pp.berth - (el.firstBerth ?? 1) + 1), b = pp.moveTo ? pos(pp.moveTo - (el.firstBerth ?? 1) + 1) : a;
        const half = pp.half ? (pp.half === "left" ? 0 : 1) : -1;
        const size = 84;
        const ax = half < 0 ? a.x + a.w - size - 10 : a.x + a.w - size - 10 - (1 - half) * (size - 18), bx = b.x + b.w - size - 10;
        const x = ax + (bx - ax) * mv, y = a.y + (b.y - a.y) * mv + (rowH - 12 - size) / 2 - Math.sin(mv * Math.PI) * 40;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: size, height: size, borderRadius: "50%", overflow: "hidden",
            border: `3px solid ${pp.tone === "warn" ? T.warn : pp.tone === "ok" || mv > 0.95 ? T.ok : "#fff"}`, background: "#334155",
            transform: `scale(${ap})`, boxShadow: "0 6px 14px rgba(0,0,0,.5)", display: "flex", alignItems: "center", justifyContent: "center",
            font: `800 34px ${T.font}`, color: "#fff", zIndex: 3 }}>
            {pp.img ? <Img src={staticFile(pp.img)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : pp.name.slice(0, 1)}
          </div>
        );
      })}
      {(el.people ?? []).filter((pp) => pp.half).length >= 2 && el.shareLabel && (
        <div style={{ position: "absolute", left: colX(3) - 30, top: pos(7).y + rowH - 6, font: `800 22px ${T.mono}`, color: T.warn, whiteSpace: "nowrap" }}>{el.shareLabel}</div>
      )}
    </div>
  );
};
