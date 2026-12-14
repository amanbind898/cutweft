import React from "react";
import { Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ArchTime, El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type StreamEl = Extract<El, { kind: "stream" }>;
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/**
 * Motion for asset LAYERS (how a pro animator moves "blood pellets"): a background plate (`bg`, e.g. a cut-away
 * vessel) + ONE small sprite (`sprite`, e.g. a single blood cell) multiplied into a living stream through a channel.
 * The channel is a quad in background-image px: `from` (entry edge: top/bottom y at x) → `to` (exit edge).
 * Each copy: its own lane, speed, size (perspective: smaller at the far end), tumble (rotation + a squash that reads
 * as a 3D flip), depth blur, and fades in/out at the ends; drawn far → near. `tracers` = glowing dots that join the
 * flow at their time (e.g. alcohol entering the blood). `dim` darkens the plate's own painted cells so the live ones lead.
 * Deterministic: everything comes from the frame and a seed.
 */
export const Stream: React.FC<{ el: StreamEl; at: number; starts: number[] }> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const abs = (x: ArchTime) => (x.s !== undefined ? starts[x.s] ?? at : at) + x.at;
  const W = el.width ?? 1080;
  const H = el.height ?? 620;
  const [nw, nh] = el.nat;
  const sc = Math.max(W / nw, H / nh) * (el.zoom ?? 1); // cover
  const pan = el.pan ? Math.sin((t - at) * 0.25) * 20 : 0;
  const ox = (W - nw * sc) / 2 + pan, oy = (H - nh * sc) / 2;
  const [x0, top0, bot0] = el.from, [x1, top1, bot1] = el.to;
  const lt = t - at;
  const appear = interpolate(t, [at - 0.1, at + 0.5], [0, 1], clamp);

  const place = (p: number, v: number) => {
    const x = x0 + (x1 - x0) * p;
    const top = top0 + (top1 - top0) * p, bot = bot0 + (bot1 - bot0) * p;
    return { x: ox + x * sc, y: oy + (top + (bot - top) * v) * sc, depth: p };
  };

  const n = el.count ?? 26;
  const base = el.size ?? 150; // sprite px at the near end
  const cells = Array.from({ length: n }).map((_, i) => {
    const speed = (el.speed ?? 0.12) * (0.75 + rnd(i) * 0.5);
    const p = ((lt * speed + rnd(i + 11)) % 1 + 1) % 1;
    const v = 0.12 + rnd(i + 3) * 0.76 + Math.sin(lt * (0.8 + rnd(i)) + i) * 0.03;
    const pos = place(p, v);
    const size = base * (0.45 + 0.55 * p) * (0.8 + rnd(i + 7) * 0.4);
    const rot = rnd(i + 5) * 360 + lt * (40 + rnd(i + 9) * 80) * (rnd(i) > 0.5 ? 1 : -1);
    const flip = 0.55 + 0.45 * Math.abs(Math.cos(lt * (1.2 + rnd(i + 2)) + i)); // squash = tumbling disc
    const fade = Math.min(1, p / 0.06, (1 - p) / 0.06);
    return { i, ...pos, size, rot, flip, fade, z: p + v * 0.01 };
  }).sort((a, b) => a.z - b.z);

  const tracers = el.tracers ? (() => {
    const t0 = abs(el.tracers);
    if (t < t0) return [];
    return Array.from({ length: el.tracers.count ?? 14 }).map((_, i) => {
      const since = t - t0 - i * 0.18;
      if (since < 0) return null;
      const p = ((since * (el.tracers!.speed ?? 0.22) + rnd(i + 40) * 0.2) % 1);
      const v = 0.15 + rnd(i + 21) * 0.7;
      const pos = place(p, v);
      const r = 10 + 10 * p;
      return { i, ...pos, r, fade: Math.min(1, p / 0.05, (1 - p) / 0.05) };
    }).filter(Boolean) as { i: number; x: number; y: number; r: number; fade: number }[];
  })() : [];
  const tc = el.tracers?.color ?? "#F59E0B";

  // channel polygon (for clipping the live cells inside the vessel and dimming the painted ones)
  const poly = [place(0, 0), place(1, 0), place(1, 1), place(0, 1)].map((q) => `${q.x}px ${q.y}px`).join(", ");

  return (
    <div data-bleed style={{ position: "relative", width: W, height: H, flex: "none", overflow: "hidden", opacity: appear,
      WebkitMaskImage: el.fade === false ? undefined : "linear-gradient(to bottom, transparent 0%, #000 8%, #000 90%, transparent 100%)",
      maskImage: el.fade === false ? undefined : "linear-gradient(to bottom, transparent 0%, #000 8%, #000 90%, transparent 100%)" }}>
      <Img src={staticFile(el.bg)} style={{ position: "absolute", left: ox, top: oy, width: nw * sc, height: nh * sc }} />
      {el.dim !== 0 && <div style={{ position: "absolute", inset: 0, clipPath: `polygon(${poly})`, background: `rgba(90,10,20,${el.dim ?? 0.35})` }} />}
      <div style={{ position: "absolute", inset: 0, clipPath: `polygon(${poly})` }}>
        {cells.map((c) => (
          <Img key={c.i} src={staticFile(el.sprite)} style={{ position: "absolute", left: c.x - c.size / 2, top: c.y - c.size / 2, width: c.size, height: c.size,
            opacity: c.fade, transform: `rotate(${c.rot}deg) scaleY(${c.flip})`,
            filter: `blur(${(1 - c.depth) * 2.5}px) brightness(${0.75 + 0.35 * c.depth}) drop-shadow(0 ${6 * c.depth}px ${10 * c.depth}px rgba(60,0,10,.45))` }} />
        ))}
        {tracers.map((q) => (
          <div key={`t${q.i}`} style={{ position: "absolute", left: q.x - q.r, top: q.y - q.r, width: q.r * 2, height: q.r * 2, borderRadius: "50%", opacity: q.fade,
            background: `radial-gradient(circle, #FFF7D6, ${tc} 55%, rgba(0,0,0,0) 72%)`, boxShadow: `0 0 ${q.r * 2}px ${tc}` }} />
        ))}
      </div>
      {el.label && (
        <div style={{ position: "absolute", left: "50%", bottom: 50, transform: "translateX(-50%)", padding: "10px 26px", borderRadius: 999, background: "rgba(11,18,32,.85)",
          border: `3px solid ${el.tracers && t > abs(el.tracers) ? tc : T.accent}`, font: `800 38px ${T.font}`, color: T.text, whiteSpace: "nowrap" }}>
          {el.tracers && t > abs(el.tracers) + 0.3 && el.tracerLabel ? el.tracerLabel : el.label}
        </div>
      )}
    </div>
  );
};
