import React from "react";
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ArchTime, El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type MapEl = Extract<El, { kind: "flowMap" }>;
type Card = NonNullable<MapEl["steps"][number]["card"]>;

const W = 840; // content box width
const NW = 260, NH = 128; // node card
const col = (c: number) => c * ((W - NW) / 2); // 3 columns: 0, 290, 580
const toneCol = (tone?: string) => (tone === "danger" ? T.danger : tone === "ok" ? T.ok : tone === "warn" ? T.warn : T.accent);
const toneRgb = (tone?: string) => (tone === "danger" ? "244,63,94" : tone === "ok" ? "74,222,128" : tone === "warn" ? "245,158,11" : T.accentRgb);
const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

/**
 * One persistent system map you can follow (the whole flow stays on screen):
 * - `nodes` on a 3-column grid (`col` 0–2, `row`) as wide cards: logo + NAME + role line.
 * - `steps` (timed `{ s, at }`): the latest step decides which nodes are lit (`active`; the rest dim), which lines
 *   carry a moving pulse + message chip (`edges`), and the data card under the map (`card`): `info` lines, a
 *   `lookup` (query → result), a `balance` that counts `from → to`, or a `checklist`.
 */
export const FlowMap: React.FC<{ el: MapEl; at: number; starts: number[] }> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const abs = (x: ArchTime) => (x.s !== undefined ? starts[x.s] ?? at : at) + x.at;
  const rowH = el.rowH ?? 250;
  const rows = Math.max(...el.nodes.map((n) => n.row)) + 1;
  const mapH = (rows - 1) * rowH + NH;
  const cardH = el.cardH ?? 340;
  const pos = (id: string) => {
    const n = el.nodes.find((x) => x.id === id)!;
    return { x: col(n.col) + NW / 2, y: n.row * rowH + NH / 2 };
  };

  const steps = el.steps.map((st) => ({ ...st, t0: abs(st) }));
  const cur = steps.filter((st) => t >= st.t0).pop();
  const enterK = spring({ frame: frame - Math.round(at * fps), fps, config: { damping: 14, stiffness: 120 } });

  // every connection ever used in this map, drawn faint so the whole system stays readable
  const allEdges = new Map<string, { from: string; to: string }>();
  for (const e of el.links ?? []) allEdges.set([e.from, e.to].sort().join("|"), e);
  for (const st of el.steps) for (const e of st.edges ?? []) allEdges.set([e.from, e.to].sort().join("|"), e);

  return (
    <div style={{ position: "relative", width: W, height: mapH + 60 + cardH, opacity: Math.min(1, enterK * 1.4) }}>
      <svg width={W} height={mapH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {[...allEdges.values()].map((e, i) => {
          const a = pos(e.from), b = pos(e.to);
          return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={`rgba(${T.accentRgb},.28)`} strokeWidth={3} strokeDasharray="3 12" strokeLinecap="round" />;
        })}
        {(cur?.edges ?? []).map((e, i) => {
          const a = pos(e.from), b = pos(e.to);
          const k = interpolate(t, [cur!.t0, cur!.t0 + 0.4], [0, 1], clamp);
          return (
            <g key={i} opacity={k}>
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={toneCol(e.tone)} strokeWidth={5} strokeDasharray="10 12" strokeDashoffset={-(t - cur!.t0) * 60} strokeLinecap="round"
                style={{ filter: `drop-shadow(0 0 8px rgba(${toneRgb(e.tone)},.8))` }} />
              {[0, 1, 2].map((d) => {
                const p = (((t - cur!.t0) * 0.7 + d / 3) % 1);
                return <circle key={d} cx={a.x + (b.x - a.x) * p} cy={a.y + (b.y - a.y) * p} r={9} fill="#fff" opacity={Math.sin(p * Math.PI)} style={{ filter: `drop-shadow(0 0 10px ${toneCol(e.tone)})` }} />;
              })}
            </g>
          );
        })}
      </svg>

      {el.nodes.map((n) => {
        const lit = !cur || cur.active.includes(n.id);
        const tone = cur?.tones?.[n.id];
        const c = toneCol(tone);
        const appear = spring({ frame: frame - Math.round((at + (n.delay ?? 0)) * fps), fps, config: { damping: 13, stiffness: 150 } });
        return (
          <div key={n.id} style={{ position: "absolute", left: col(n.col), top: n.row * rowH, width: NW, height: NH, borderRadius: 22, display: "flex", alignItems: "center", gap: 10, padding: "0 12px",
            ...T.glass, border: `3px solid ${lit ? c : T.line}`, boxShadow: lit ? `0 0 28px rgba(${toneRgb(tone)},.45)` : "none",
            opacity: Math.min(1, appear * 1.5) * (lit ? 1 : 0.32), transform: `scale(${(0.85 + 0.15 * appear) * (lit ? 1.03 : 0.97)})`, filter: lit ? "none" : "saturate(.4)" }}>
            <div style={{ width: 58, height: 58, flex: "none", borderRadius: 14, background: "linear-gradient(160deg,#fff,#E2E8F0)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Img src={staticFile(n.logo ? `logos/${n.logo}.svg` : n.img ?? `stickers/${n.sticker}.png`)} style={{ width: 44, height: 44, objectFit: "contain" }} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ font: `800 25px/1.05 ${T.font}`, color: T.text, whiteSpace: "nowrap", letterSpacing: -0.5 }}>{n.name}</div>
              <div style={{ font: `700 20px/1.3 ${T.mono}`, color: lit ? c : T.muted, whiteSpace: "nowrap", marginTop: 4 }}>{n.role}</div>
            </div>
          </div>
        );
      })}

      {/* message chips sit on the middle of the active lines */}
      {(cur?.edges ?? []).filter((e) => e.label).map((e, i) => {
        const a = pos(e.from), b = pos(e.to);
        const k = spring({ frame: frame - Math.round((cur!.t0 + 0.25) * fps), fps, config: { damping: 12, stiffness: 180 } });
        const mx = Math.max(110, Math.min(W - 110, (a.x + b.x) / 2)), my = (a.y + b.y) / 2;
        return (
          <div key={`c${i}`} style={{ position: "absolute", left: mx, top: my, transform: `translate(-50%, -50%) scale(${k})`, padding: "6px 14px", borderRadius: 10,
            background: "rgba(8,13,25,.95)", border: `2px solid ${toneCol(e.tone)}`, font: `700 24px ${T.mono}`, color: toneCol(e.tone), whiteSpace: "nowrap", zIndex: 3 }}>{e.label}</div>
        );
      })}

      {/* the data card for this step */}
      <div style={{ position: "absolute", left: 0, top: mapH + 60, width: W, height: cardH, display: "flex", justifyContent: "center" }}>
        {steps.map((st, i) => (st.card && st === cur ? <CardView key={i} card={st.card} t0={st.t0} /> : null))}
      </div>
    </div>
  );
};

const CardView: React.FC<{ card: Card; t0: number }> = ({ card, t0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const k = spring({ frame: frame - Math.round((t0 + 0.15) * fps), fps, config: { damping: 13, stiffness: 160 } });
  const c = toneCol(card.tone);
  const box: React.CSSProperties = { width: 760, padding: "22px 28px", borderRadius: 24, ...T.glass, border: `3px solid ${c}`, boxShadow: `0 0 34px rgba(${toneRgb(card.tone)},.35)`,
    opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 40}px) scale(${0.92 + 0.08 * k})`, alignSelf: "flex-start" };
  const title = (
    <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 12 }}>
      {card.logo && <div style={{ width: 48, height: 48, borderRadius: 12, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}><Img src={staticFile(`logos/${card.logo}.svg`)} style={{ width: 36, height: 36, objectFit: "contain" }} /></div>}
      <div style={{ font: `700 28px ${T.mono}`, color: c, letterSpacing: 2 }}>{card.title}</div>
    </div>
  );

  if (card.type === "balance") {
    const from = card.from ?? 0, to = card.to ?? 0;
    const startT = t0 + (card.delay ?? 0.7);
    const v = interpolate(t, [startT, startT + 1.0], [from, to], { ...clamp, easing: Easing.inOut(Easing.cubic) });
    const done = t > startT + 1.0;
    const delta = to - from;
    return (
      <div style={box}>
        {title}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(0,0,0,.35)", borderRadius: 16, padding: "10px 24px" }}>
          <div style={{ font: `800 104px ${T.mono}`, color: done && delta ? (delta < 0 ? T.danger : T.ok) : T.text, fontVariantNumeric: "tabular-nums", textShadow: done && delta ? `0 0 24px ${delta < 0 ? T.danger : T.ok}88` : "none" }}>{inr(v)}</div>
          {done && delta !== 0 && <div style={{ font: `800 40px ${T.mono}`, color: delta < 0 ? T.danger : T.ok }}>{delta < 0 ? "−" : "+"}{inr(Math.abs(delta))}</div>}
        </div>
        {card.note && <div style={{ font: `700 28px ${T.mono}`, color: T.sub, marginTop: 12 }}>{card.note}</div>}
      </div>
    );
  }
  if (card.type === "lookup") {
    const r = interpolate(t, [t0 + 0.9, t0 + 1.3], [0, 1], clamp);
    return (
      <div style={box}>
        {title}
        <div style={{ font: `800 50px ${T.mono}`, color: T.text }}>{card.query}</div>
        <div style={{ font: `700 36px ${T.mono}`, color: T.ok, marginTop: 10, opacity: r, transform: `translateX(${(1 - r) * 30}px)` }}>→ {card.result}</div>
      </div>
    );
  }
  if (card.type === "checklist") {
    return (
      <div style={box}>
        {title}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px 24px" }}>
          {(card.lines ?? []).map((line, i) => {
            const on = t > t0 + 0.4 + i * 0.3;
            return <div key={i} style={{ font: `700 34px ${T.mono}`, color: on ? T.ok : T.muted }}>{on ? "✓" : "○"} {line}</div>;
          })}
        </div>
      </div>
    );
  }
  return (
    <div style={box}>
      {title}
      {(card.lines ?? []).map((line, i) => {
        const k2 = interpolate(t, [t0 + 0.3 + i * 0.25, t0 + 0.6 + i * 0.25], [0, 1], clamp);
        return <div key={i} style={{ font: `700 36px/1.35 ${T.mono}`, color: i === 0 ? T.text : T.sub, opacity: k2, transform: `translateX(${(1 - k2) * 20}px)` }}>{line}</div>;
      })}
    </div>
  );
};
