import React from "react";
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ArchTime, El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type CardEl = Extract<El, { kind: "dataCard" }>;
const toneCol = (tone?: string) => (tone === "danger" ? T.danger : tone === "ok" ? T.ok : tone === "warn" ? T.warn : T.accent);
const toneRgb = (tone?: string) => (tone === "danger" ? "244,63,94" : tone === "ok" ? "74,222,128" : tone === "warn" ? "245,158,11" : T.accentRgb);
const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

/**
 * A compact one-row live card that sits in the free space UNDER a diagram (never instead of it): logo + small title
 * on the left, the live value on the right. One card per line: the latest `cards` entry shows. A card with `from`/`to`
 * counts the rupee value (red when it goes down, green when it goes up); otherwise it shows `value` text.
 */
export const DataCard: React.FC<{ el: CardEl; at: number; starts: number[] }> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const abs = (x: ArchTime) => (x.s !== undefined ? starts[x.s] ?? at : at) + x.at;
  const cards = el.cards.map((c) => ({ ...c, t0: abs(c) }));
  const cur = cards.filter((c) => t >= c.t0).pop();
  if (!cur) return <div style={{ height: 128 }} />;
  const k = spring({ frame: frame - Math.round(cur.t0 * fps), fps, config: { damping: 13, stiffness: 170 } });
  const counting = cur.from !== undefined && cur.to !== undefined;
  const startT = cur.t0 + (cur.delay ?? 0.6);
  const v = counting ? interpolate(t, [startT, startT + 0.9], [cur.from!, cur.to!], { ...clamp, easing: Easing.inOut(Easing.cubic) }) : 0;
  const delta = counting ? cur.to! - cur.from! : 0;
  const done = counting && t > startT + 0.9;
  const valCol = done && delta ? (delta < 0 ? T.danger : T.ok) : toneCol(cur.tone);
  return (
    <div style={{ width: 840, height: 128, display: "flex", alignItems: "center", gap: 18, padding: "0 26px", borderRadius: 24, ...T.glass,
      border: `3px solid ${toneCol(cur.tone)}`, boxShadow: `0 0 30px rgba(${toneRgb(cur.tone)},.35)`, opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 30}px)` }}>
      {cur.logo && (
        <div style={{ width: 68, height: 68, flex: "none", borderRadius: 16, background: "linear-gradient(160deg,#fff,#E2E8F0)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Img src={staticFile(`logos/${cur.logo}.svg`)} style={{ width: 50, height: 50, objectFit: "contain" }} />
        </div>
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ font: `700 24px ${T.mono}`, color: toneCol(cur.tone), letterSpacing: 2, whiteSpace: "nowrap" }}>{cur.title}</div>
        {cur.note && <div style={{ font: `700 24px ${T.mono}`, color: T.sub, marginTop: 6, whiteSpace: "nowrap" }}>{cur.note}</div>}
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 12, whiteSpace: "nowrap" }}>
        <div style={{ font: `800 ${counting ? 64 : 40}px ${T.mono}`, color: counting ? valCol : T.text, fontVariantNumeric: "tabular-nums",
          textShadow: done && delta ? `0 0 20px ${valCol}88` : "none" }}>{counting ? inr(v) : cur.value}</div>
        {done && delta !== 0 && <div style={{ font: `800 30px ${T.mono}`, color: valCol }}>{delta < 0 ? "−" : "+"}{inr(Math.abs(delta))}</div>}
      </div>
    </div>
  );
};
