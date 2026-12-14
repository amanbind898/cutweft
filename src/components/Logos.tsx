import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type LogosEl = Extract<El, { kind: "logos" }>;

/**
 * Brand logo tiles (public/logos/<logo>.svg) — or a 3D concept object (`sticker`: public/stickers/<name>.png). Each tile springs in at its own time with a little overshoot + tilt,
 * then floats gently; label (bold) and sub (accent, small) sit under the logo. `vs` puts a pulsing VS between two.
 * Logos are shown unaltered, only to identify the product (see AGENTS.md licensing rules).
 */
export const Logos: React.FC<{ el: LogosEl; at: number; starts: number[] }> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const size = el.size ?? 130;
  const n = el.items.length;
  // tiles share the row; 3 per row max (4 when they're small)
  const perRow = size <= 110 ? 4 : 3;
  const tileW = n === 1 ? size * 1.9 : Math.min(260, Math.floor((840 - (Math.min(n, perRow) - 1) * 20) / Math.min(n, perRow)));

  const tiles = el.items.map((it, i) => {
    const t0 = (it.s !== undefined ? starts[it.s] ?? at : at) + (it.at ?? i * 0.25);
    const pop = spring({ frame: frame - Math.round(t0 * fps), fps, config: { damping: 10, stiffness: 170, mass: 0.7 } });
    const float = Math.sin((t - t0) * 2 + i) * 6;
    const shine = interpolate(t, [t0 + 0.2, t0 + 0.9], [-120, 220], clamp);
    return (
      <div key={i} style={{ width: tileW, display: "flex", flexDirection: "column", alignItems: "center", gap: 12,
        opacity: Math.min(1, pop * 2), transform: `translateY(${(1 - pop) * 50 + float}px) scale(${0.5 + 0.5 * pop}) rotate(${(1 - pop) * (i % 2 ? 12 : -12)}deg)` }}>
        <div style={{ position: "relative", width: size + 44, height: size + 44, borderRadius: 30, display: "flex", alignItems: "center", justifyContent: "center",
          // light "app icon" tile: every brand colour (incl. dark ones like Electron) reads on it
          background: "linear-gradient(160deg, #FFFFFF 0%, #E2E8F0 100%)",
          border: T.mode === "light" ? `2px solid ${T.line}` : "3px solid rgba(255,255,255,.9)",
          boxShadow: T.mode === "light" ? "0 14px 32px rgba(15,23,42,.12)" : `0 22px 40px rgba(0,0,0,.5), 0 0 0 6px rgba(${T.accentRgb},.12)`, overflow: "hidden" }}>
          <Img src={staticFile(it.sticker ? `stickers/${it.sticker}.png` : `logos/${it.logo}.svg`)} style={{ width: size, height: size, filter: "drop-shadow(0 8px 14px rgba(0,0,0,.4))" }} />
          <div style={{ position: "absolute", top: 0, bottom: 0, width: 60, left: shine, transform: "skewX(-20deg)", background: "linear-gradient(90deg, transparent, rgba(255,255,255,.7), transparent)" }} />
        </div>
        {it.label && <div style={{ font: `800 ${size >= 120 ? 38 : 32}px ${T.font}`, color: T.text, textAlign: "center", lineHeight: 1.1 }}>{it.label}</div>}
        {it.sub && <div style={{ font: `700 ${size >= 120 ? 28 : 24}px ${T.mono}`, color: T.accent, textAlign: "center", lineHeight: 1.15 }}>{it.sub}</div>}
      </div>
    );
  });

  if (el.vs && n === 2) {
    const t1 = (el.items[1].s !== undefined ? starts[el.items[1].s] ?? at : at) + (el.items[1].at ?? 0.25);
    const vsK = spring({ frame: frame - Math.round((t1 - 0.1) * fps), fps, config: { damping: 8, stiffness: 200 } });
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>
        {tiles[0]}
        <div style={{ font: `900 64px ${T.font}`, color: T.danger, transform: `scale(${vsK * (1 + 0.06 * Math.sin(t * 6))})`, textShadow: "0 0 30px rgba(244,63,94,.6)" }}>VS</div>
        {tiles[1]}
      </div>
    );
  }
  return <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "28px 20px" }}>{tiles}</div>;
};
