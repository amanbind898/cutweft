import React from "react";
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ArchTime, El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type ScreenEl = Extract<El, { kind: "screen" }>;
type Rect = [number, number, number, number];

const ease = Easing.inOut(Easing.cubic);

/**
 * Real product UI (owner's screenshots) in a clean browser window, shot like a product ad:
 * each `shot` cross-fades in, the camera glides from where it was to the shot's `focus` rect (image px, zoomed to fill
 * the window), a slow push keeps it alive, and a cursor glides to `cursor` and clicks (`click`, ripple).
 * Screens are full UI (1325×608 by default, `nat`); the window is `width` × `height`.
 */
export const Screen: React.FC<{ el: ScreenEl; at: number; starts: number[] }> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const abs = (x: ArchTime) => (x.s !== undefined ? starts[x.s] ?? at : at) + x.at;
  const [nw, nh] = el.nat ?? [1325, 608];
  const VW = el.width ?? 840;
  const BAR = el.frame === "none" ? 0 : 52;
  const VH = (el.height ?? 620) - BAR;
  const full: Rect = [0, 0, nw, nh];

  const shots = el.shots.map((s) => ({ ...s, t0: abs(s) }));
  let cur = 0;
  shots.forEach((s, i) => { if (t >= s.t0) cur = i; });

  // camera for a given shot index at time t: glide from the previous focus to this one
  const camOf = (i: number) => {
    const s = shots[i];
    const prev: Rect = i > 0 && shots[i - 1].src === s.src ? (shots[i - 1].focus ?? full) : full;
    const to: Rect = s.focus ?? full;
    const k = interpolate(t, [s.t0 + 0.15, s.t0 + 1.25], [0, 1], { ...clamp, easing: ease });
    const r = prev.map((v, j) => v + (to[j] - v) * k) as Rect;
    const zoom = Math.min(VW / r[2], VH / r[3]);
    const push = 1 + 0.04 * interpolate(t, [s.t0 + 1.25, s.t0 + 6], [0, 1], clamp);
    const z = zoom * push;
    const cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2;
    // keep the image covering the window (no empty edges)
    const tx = Math.min(0, Math.max(VW - nw * z, VW / 2 - cx * z));
    const ty = Math.min(0, Math.max(VH - nh * z, VH / 2 - cy * z));
    return { z, tx: nw * z < VW ? (VW - nw * z) / 2 : tx, ty: nh * z < VH ? (VH - nh * z) / 2 : ty };
  };

  const appear = spring({ frame: frame - Math.round(at * fps), fps, config: { damping: 15, stiffness: 120 } });
  const s = shots[cur];
  const cam = camOf(cur);

  // cursor: glides from the previous shot's cursor (or the window centre) to this shot's point
  const prevC = cur > 0 && shots[cur - 1].cursor ? shots[cur - 1].cursor! : [nw / 2, nh / 2];
  const ck = interpolate(t, [s.t0 + 0.6, s.t0 + 1.3], [0, 1], { ...clamp, easing: ease });
  const cpt = s.cursor ? [prevC[0] + (s.cursor[0] - prevC[0]) * ck, prevC[1] + (s.cursor[1] - prevC[1]) * ck] : null;
  const clickT = s.t0 + 1.35;
  const ripple = s.click ? interpolate(t, [clickT, clickT + 0.5], [0, 1], clamp) : 0;
  const press = s.click && t > clickT && t < clickT + 0.15 ? 0.85 : 1;

  return (
    <div style={{ width: VW, height: VH + BAR, borderRadius: 26, overflow: "hidden", background: "#fff", position: "relative", flex: "none",
      boxShadow: "0 40px 80px rgba(15,23,42,.22), 0 0 0 1px rgba(15,23,42,.08)",
      opacity: Math.min(1, appear * 1.4), transform: `translateY(${(1 - appear) * 60}px) scale(${0.94 + 0.06 * appear})` }}>
      {BAR > 0 && (
        <div style={{ height: BAR, display: "flex", alignItems: "center", gap: 10, padding: "0 20px", background: "#F1F2F6", borderBottom: "1px solid #E4E6EE" }}>
          {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />)}
          <div style={{ flex: 1, marginLeft: 14, height: 32, borderRadius: 16, background: "#fff", border: "1px solid #E4E6EE", display: "flex", alignItems: "center", padding: "0 16px",
            font: `600 20px ${T.font}`, color: "#475569", whiteSpace: "nowrap", overflow: "hidden" }}>
            <span style={{ color: "#16A34A", marginRight: 8 }}>●</span>{s.url ?? "example.com"}
          </div>
        </div>
      )}
      <div style={{ position: "relative", width: VW, height: VH, overflow: "hidden", background: "#fff" }}>
        {shots.map((sh, i) => {
          if (i < cur - 1 || i > cur) return null;
          const c = i === cur ? cam : camOf(i);
          // a NEW screen slides in from the right (no ghosted cross-fade); the same screen just moves the camera
          const newSrc = i > 0 && shots[i - 1].src !== sh.src;
          const slideK = newSrc ? interpolate(t, [shots[i].t0, shots[i].t0 + 0.4], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }) : 1;
          const dx = i === cur ? (1 - slideK) * VW : newSrc || (shots[cur].src !== sh.src) ? -interpolate(t, [shots[cur].t0, shots[cur].t0 + 0.4], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }) * VW * 0.3 : 0;
          if (i < cur && shots[cur].src === sh.src) return null;
          return (
            <Img key={i} src={staticFile(sh.src)} style={{ position: "absolute", left: 0, top: 0, width: nw, height: nh, transformOrigin: "0 0",
              transform: `translate(${c.tx + dx}px, ${c.ty}px) scale(${c.z})`, boxShadow: i === cur && newSrc ? "-20px 0 40px rgba(15,23,42,.18)" : "none" }} />
          );
        })}
        {cpt && (() => {
          const x = cam.tx + cpt[0] * cam.z, y = cam.ty + cpt[1] * cam.z;
          return (
            <>
              {ripple > 0 && ripple < 1 && (
                <div style={{ position: "absolute", left: x - 40 * ripple, top: y - 40 * ripple, width: 80 * ripple, height: 80 * ripple, borderRadius: "50%",
                  border: `4px solid ${T.accent}`, opacity: 1 - ripple }} />
              )}
              <svg width={44} height={44} viewBox="0 0 24 24" style={{ position: "absolute", left: x - 6, top: y - 3, transform: `scale(${press})`, transformOrigin: "6px 3px",
                filter: "drop-shadow(0 4px 6px rgba(0,0,0,.35))", opacity: interpolate(t, [s.t0 + 0.3, s.t0 + 0.6], [0, 1], clamp) }}>
                <path d="M5 2.5 L5 20 L9.6 15.6 L12.6 22 L15.4 20.8 L12.5 14.5 L19 14.5 Z" fill="#0F172A" stroke="#fff" strokeWidth={1.4} strokeLinejoin="round" />
              </svg>
            </>
          );
        })()}
      </div>
    </div>
  );
};
