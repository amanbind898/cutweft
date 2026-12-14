import React from "react";
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ArchTime, El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type XrayEl = Extract<El, { kind: "xrayBody" }>;
type Target = NonNullable<XrayEl["focus"]>[number]["target"];

/** Image size of the owner's pair person.png / person-anatomy.png (same pose + framing). */
const NAT = { w: 1792, h: 2400 };
/** Organ centres (px in the 1792×2400 images) and how far the camera zooms in on them. */
const TARGETS: Record<Target, { x: number; y: number; zoom: number }> = {
  body: { x: 896, y: 1200, zoom: 1 },
  brain: { x: 900, y: 350, zoom: 2.3 },
  heart: { x: 980, y: 1220, zoom: 2.1 },
  liver: { x: 800, y: 1480, zoom: 2.3 },
  stomach: { x: 1040, y: 1560, zoom: 2.1 },
};
/** Path the ethanol takes: stomach → up the big vessels → heart → neck → brain. */
const FLOW = [[1040, 1600], [990, 1400], [980, 1230], [930, 1000], [880, 780], [890, 560], [900, 380]];

/** where the glass sits in his hand in person.png (px) and how tall it is there */
const HAND = { x: 1095, y: 1500, h: 316 }; // image height incl. the PNG margins (visible glass ≈ 280)
const GLASS = { w: 1792, h: 2400, full: 0.06, empty: 0.8 }; // whiskey-glass(-empty).png share one frame; reveal runs from the base (0.8) to above the ice tops (0.06)

const FADE = "linear-gradient(to bottom, transparent 0%, #000 7%, #000 88%, transparent 100%)";
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const along = (p: number) => {
  // position along the FLOW polyline, p 0..1 (by segment count — close enough for short segments)
  const seg = Math.min(FLOW.length - 2, Math.floor(p * (FLOW.length - 1)));
  const k = p * (FLOW.length - 1) - seg;
  const [x0, y0] = FLOW[seg], [x1, y1] = FLOW[seg + 1];
  return { x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k };
};

/**
 * Real world → x-ray, 2D (owner's images): the person (`person.png`), a scan line sweeps down at `xrayAt` and reveals
 * the matching x-ray body (`person-anatomy.png`) underneath; `focus` flies the camera to an organ (+ label pill under
 * it); `flowAt` sends glowing ethanol drops from the stomach up the blood vessels to the brain. Full-bleed, faded edges.
 * Intro (`pourAt` + `personAt`): the whiskey glass fills in the middle of the frame ("ek peg"), then flies into his
 * hand while he fades in.
 */
export const XrayBody: React.FC<{ el: XrayEl; at: number; starts: number[] }> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const abs = (x: ArchTime) => (x.s !== undefined ? starts[x.s] ?? at : at) + x.at;
  const H = el.height ?? 1000;
  const base = H / NAT.h; // image scale at zoom 1
  const dir = el.dir ?? "person";

  const appear = interpolate(t, [at - 0.1, at + 0.4], [0, 1], clamp);
  const xT = el.xrayAt ? abs(el.xrayAt) : dir === "xray" ? -1e9 : 1e9;
  const scan = interpolate(t, [xT, xT + 1.1], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });

  // camera: ease between focus targets
  const focus = (el.focus ?? []).map((f) => ({ ...f, t0: abs(f) }));
  let cam = TARGETS.body;
  let label: string | undefined;
  let labelT = 0;
  let prev = TARGETS.body;
  for (const f of focus) {
    if (t < f.t0) break;
    const k = interpolate(t, [f.t0, f.t0 + 0.9], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
    const to = TARGETS[f.target];
    cam = { x: prev.x + (to.x - prev.x) * k, y: prev.y + (to.y - prev.y) * k, zoom: prev.zoom + (to.zoom - prev.zoom) * k };
    prev = to;
    label = f.label;
    labelT = f.t0;
  }
  // slow breathing push so a held shot never freezes
  const zoom = cam.zoom * (1 + 0.025 * Math.sin((t - at) * 0.6));
  const s = base * zoom;
  const tx = 540 - cam.x * s;
  const ty = H / 2 - cam.y * s;

  const pill = spring({ frame: frame - Math.round((labelT + 0.5) * fps), fps, config: { damping: 12, stiffness: 170 } });
  const flowT = el.flowAt ? abs(el.flowAt) : 1e9;
  const activeTarget = focus.filter((f) => t >= f.t0).pop();

  // intro: pour, then the glass flies into his hand as he appears
  const pourT = el.pourAt ? abs(el.pourAt) : -1e9;
  const personT = el.personAt ? abs(el.personAt) : -1e9;
  const hasIntro = !!el.pourAt;
  const personK = hasIntro ? interpolate(t, [personT, personT + 0.8], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }) : 1;
  const fill = interpolate(t, [pourT + 0.2, pourT + 2.4], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  const g0 = { x: 540, y: H * 0.52, h: Math.min(620, H * 0.6) };
  const g1 = { x: tx + HAND.x * s, y: ty + HAND.y * s, h: HAND.h * s };
  const gx = g0.x + (g1.x - g0.x) * personK, gy = g0.y + (g1.y - g0.y) * personK, gh = g0.h + (g1.h - g0.h) * personK;
  const gw = gh * (GLASS.w / GLASS.h);
  const glassOp = hasIntro ? interpolate(personK, [0.8, 1], [1, 0], clamp) * interpolate(t, [pourT - 0.1, pourT + 0.3], [0, 1], clamp) : 0;
  const level = GLASS.empty + (GLASS.full - GLASS.empty) * fill; // liquid top, fraction of glass height
  const pouring = fill > 0 && fill < 1 && personK === 0;

  return (
    <div data-bleed style={{ position: "relative", width: 1080, height: H, flex: "none", overflow: "hidden", opacity: appear, WebkitMaskImage: FADE, maskImage: FADE }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: NAT.w, height: NAT.h, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${s})`, opacity: personK }}>
        <Img src={staticFile("sharab-peene-se-kya-hota-hai/person.png")} style={{ position: "absolute", inset: 0, width: NAT.w, height: NAT.h }} />
        {scan > 0 && (
          <Img src={staticFile("sharab-peene-se-kya-hota-hai/person-anatomy.png")}
            style={{ position: "absolute", inset: 0, width: NAT.w, height: NAT.h, clipPath: `inset(0 0 ${(1 - scan) * 100}% 0)`,
              filter: `drop-shadow(0 0 40px rgba(${T.accentRgb},.35))` }} />
        )}
        {/* glow on the organ the camera is on */}
        {activeTarget && activeTarget.target !== "body" && (
          <div style={{ position: "absolute", left: TARGETS[activeTarget.target].x - 260, top: TARGETS[activeTarget.target].y - 260, width: 520, height: 520, borderRadius: "50%",
            background: `radial-gradient(circle, ${activeTarget.tone === "danger" ? "rgba(244,63,94,.45)" : `rgba(${T.accentRgb},.35)`}, transparent 65%)`,
            opacity: 0.55 + 0.35 * Math.sin((t - activeTarget.t0) * 4), mixBlendMode: "screen" }} />
        )}
        {/* ethanol drops riding the blood up to the brain */}
        {t > flowT && Array.from({ length: 14 }).map((_, i) => {
          const p = (((t - flowT) / 2.4 + i / 14 + rnd(i) * 0.04) % 1);
          if (t - flowT < (i / 14) * 2.4) return null;
          const { x, y } = along(p);
          const r = 16 + rnd(i + 3) * 8;
          return <div key={i} style={{ position: "absolute", left: x - r + (rnd(i + 9) - 0.5) * 30, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%",
            background: "radial-gradient(circle, #FDE68A, #F59E0B 60%, rgba(245,158,11,0))", boxShadow: "0 0 30px #F59E0B", opacity: Math.sin(p * Math.PI) * 0.95 + 0.05 }} />;
        })}
      </div>
      {/* the peg: the empty glass, the full glass revealed from the bottom up as it fills, and the pour stream */}
      {glassOp > 0 && (
        <div style={{ position: "absolute", left: gx - gw / 2, top: gy - gh / 2, width: gw, height: gh, opacity: glassOp, filter: `drop-shadow(0 0 ${36 * fill}px rgba(245,158,11,.5))` }}>
          <Img src={staticFile("sharab-peene-se-kya-hota-hai/whiskey-glass-empty.png")} style={{ position: "absolute", inset: 0, width: gw, height: gh }} />
          <Img src={staticFile("sharab-peene-se-kya-hota-hai/whiskey-glass.png")} style={{ position: "absolute", inset: 0, width: gw, height: gh, clipPath: `inset(${level * 100}% 0 0 0)` }} />
          {pouring && (
            <div style={{ position: "absolute", left: gw * 0.5 - 9 + Math.sin(t * 13) * 2, top: -gy + gh / 2 - 40, width: 18, height: gy - gh / 2 + 40 + gh * level,
              borderRadius: 9, background: "linear-gradient(180deg, rgba(251,191,36,.2), #F59E0B 30%, #D97706)", boxShadow: "0 0 18px rgba(245,158,11,.6)" }} />
          )}
        </div>
      )}
      {/* scan line */}
      {scan > 0 && scan < 1 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: ty + scan * NAT.h * s - 3, height: 6, background: T.accent, boxShadow: `0 0 30px 8px rgba(${T.accentRgb},.7)` }} />
      )}
      {label && pill > 0.01 && (
        <div style={{ position: "absolute", left: "50%", bottom: 70, transform: `translateX(-50%) scale(${pill})`, padding: "12px 28px", borderRadius: 999,
          background: "rgba(11,18,32,.85)", border: `3px solid ${activeTarget?.tone === "danger" ? T.danger : T.accent}`, font: `800 40px ${T.font}`, color: T.text, whiteSpace: "nowrap",
          boxShadow: `0 0 30px ${activeTarget?.tone === "danger" ? "rgba(244,63,94,.4)" : `rgba(${T.accentRgb},.4)`}` }}>{label}</div>
      )}
    </div>
  );
};
