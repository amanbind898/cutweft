import React from "react";
import { Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ArchEdge, ArchNode, ArchTime, El } from "../types";
import { theme as T } from "../theme";
import { clamp, enter, fade } from "../anim";
import { Icon } from "./Icons";

type ArchEl = Extract<El, { kind: "arch" }>;

const W = 840; // = the content box width (SafeArea: x 120…960)
const CARD_W = 180;
const CARD_H = 150;
const LABEL_H = 60; // label line under the card
const ROW_H = 330; // card + label + room for an edge

const toneColor = { ok: T.ok, hot: T.warn, down: T.danger } as const;


/**
 * A mini architecture diagram: icon nodes on a grid, edges that draw in, request pulses that travel along them,
 * and node states (ok / hot / down) that change over time. Times are seconds after the element appears.
 */
export const Arch: React.FC<{ el: ArchEl; at: number; starts: number[] }> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  /** absolute time (s) of a timeline moment: relative to the diagram, or to sentence `s` */
  const abs = (x: ArchTime) => (x.s !== undefined ? starts[x.s] ?? at : at) + x.at;
  /** latest timeline entry that has started */
  const latest = <X extends ArchTime>(list: X[] | undefined) => list?.filter((x) => t >= abs(x)).pop();
  const cellW = W / el.cols;
  const rowH = el.rowH ?? ROW_H;
  const rows = Math.max(...el.nodes.map((n) => n.row)) + 1;
  const height = rows * rowH - 60;
  const center = (n: ArchNode) => ({ x: (n.col + 0.5) * cellW, y: n.row * rowH + CARD_H / 2 });
  const byId = Object.fromEntries(el.nodes.map((n) => [n.id, n]));

  const edge = (e: ArchEdge, i: number) => {
    const a = byId[e.from];
    const b = byId[e.to];
    if (!a || !b) return null;
    const p1 = center(a);
    const p2 = center(b);
    const GAP = 10;
    let s: { x: number; y: number };
    let f: { x: number; y: number };
    if (a.row === b.row) {
      // same row: horizontal, card side to card side
      const dir = Math.sign(p2.x - p1.x);
      s = { x: p1.x + dir * (CARD_W / 2 + GAP), y: p1.y };
      f = { x: p2.x - dir * (CARD_W / 2 + GAP), y: p2.y };
    } else {
      // between rows: leave from under the upper node's label, arrive at the lower card's top
      const down = b.row > a.row;
      const bottom = (n: ArchNode) => n.row * rowH + CARD_H + LABEL_H;
      const top = (n: ArchNode) => n.row * rowH - GAP;
      s = { x: p1.x, y: down ? bottom(a) : top(a) };
      f = { x: p2.x, y: down ? top(b) : bottom(b) };
    }
    const dx = f.x - s.x;
    const dy = f.y - s.y;
    const segLen = Math.max(1, Math.hypot(dx, dy));
    const start = abs({ s: e.s, at: e.delay ?? 0 });
    const draw = interpolate(t, [start, start + 0.45], [0, 1], clamp);
    if (draw <= 0) return null;
    const mode = latest(e.flow)?.mode ?? "calm";
    const flood = mode === "flood";
    const n = mode === "none" ? 0 : flood ? 6 : 2;
    const speed = flood ? 1.8 : 0.7; // trips per second
    const since = t - (start + 0.45);
    const color = flood ? T.danger : T.accent;
    return (
      <g key={i}>
        <line
          x1={s.x} y1={s.y} x2={f.x} y2={f.y}
          stroke={flood ? T.danger : T.line} strokeWidth={5} strokeLinecap="round"
          strokeDasharray={e.dashed ? "4 14" : `${segLen} ${segLen}`}
          strokeDashoffset={e.dashed ? 0 : segLen * (1 - draw)}
          opacity={e.dashed ? draw : 1}
        />
        {draw >= 1 &&
          Array.from({ length: n }, (_, k) => {
            const q = (((since * speed + k / n) % 1) + 1) % 1;
            return <circle key={k} cx={s.x + (f.x - s.x) * q} cy={s.y + (f.y - s.y) * q} r={flood ? 9 : 10} fill={color} style={{ filter: `drop-shadow(0 0 8px ${color})` }} />;
          })}
        {e.label && (() => {
          // horizontal: above the line; otherwise beside it, on the side the line leans away from
          const mx = (s.x + f.x) / 2;
          const my = (s.y + f.y) / 2;
          const flat = Math.abs(dy) < 1;
          const left = !flat && dx < 0;
          // a flat label must fit between the two cards: scale font size so it sits nicely above the line without escaping
          const fitSize = flat ? Math.max(16, Math.min(26, Math.floor((segLen - 6) / (0.55 * e.label.length)))) : 26;
          return (
            <text x={flat ? mx : mx + (left ? -22 : 22)} y={flat ? my - 16 : my + 10}
              fill={T.sub} fontFamily={T.mono} fontSize={fitSize} fontWeight={700} opacity={draw}
              textAnchor={flat ? "middle" : left ? "end" : "start"}>
              {e.label}
            </text>
          );
        })()}
      </g>
    );
  };

  return (
    <div style={{
      position: "relative", width: W, height,
      transform: el.scale ? `scale(${el.scale})` : undefined,
      transformOrigin: "center top",
    }}>
      <svg width={W} height={height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {el.edges.map(edge)}
      </svg>
      {el.nodes.map((n) => {
        const appear = abs({ s: n.s, at: n.delay ?? 0 });
        const p = enter(frame, fps, appear);
        const st = latest(n.state);
        const tone = st ? toneColor[st.tone] : T.accent;
        const sinceState = st ? t - abs(st) : 0;
        const shake = st?.tone === "down" ? Math.sin(sinceState * 60) * interpolate(sinceState, [0, 0.8], [16, 0], clamp) : 0;
        const pulse = st?.tone === "hot" || st?.tone === "down" ? 30 + 20 * Math.sin(t * 8) : 24;
        const c = center(n);
        const labelSize = n.label.length > 20 ? 24 : n.label.length > 14 ? 28 : 34;
        return (
          <div key={n.id} style={{
            position: "absolute", left: c.x - CARD_W / 2, top: n.row * rowH, width: CARD_W,
            opacity: fade(frame, fps, appear), transform: `translate(${shake}px, ${(1 - p) * 40}px) scale(${0.85 + 0.15 * p})`,
          }}>
            <div style={{
              width: CARD_W, height: CARD_H, borderRadius: 26, ...T.glass, ...(st?.tone === "down" ? { background: "rgba(244,63,94,.14)" } : {}),
              border: `4px solid ${tone}`, boxShadow: st ? `0 0 ${pulse}px ${tone}66` : T.glow, display: "flex", alignItems: "center", justifyContent: "center", position: "relative",
            }}>
              {n.logo
                // light app-icon tile (DESIGN.md): dark brand colours and wide wordmarks (NPCI, Yes Bank) stay readable
                ? <div style={{ width: CARD_W - 30, height: CARD_H - 30, borderRadius: 18, background: "linear-gradient(160deg, #FFFFFF 0%, #E2E8F0 100%)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Img src={staticFile(`logos/${n.logo}.svg`)} style={{ width: CARD_W - 54, height: CARD_H - 54, objectFit: "contain" }} />
                  </div>
                : <Icon name={n.icon} size={92} color={st ? tone : T.text} />}
              {st?.badge && (
                <div style={{ position: "absolute", top: -22, right: -26, font: `800 28px ${T.mono}`, color: T.bg, background: tone, padding: "4px 12px", borderRadius: 10, whiteSpace: "nowrap" }}>{st.badge}</div>
              )}
            </div>
            <div style={{ marginTop: 12, marginLeft: -60, marginRight: -60, textAlign: "center", font: `700 ${labelSize}px ${T.font}`, color: T.sub, whiteSpace: "nowrap" }}>{n.label}</div>
          </div>
        );
      })}
    </div>
  );
};
