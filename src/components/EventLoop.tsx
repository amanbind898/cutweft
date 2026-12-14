import { STUDIO } from "../studio.config";
import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ArchTime, El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type EventLoopEl = Extract<El, { kind: "eventLoop" }>;
type LoopCycleEl = Extract<El, { kind: "loopCycle" }>;
type Step = EventLoopEl["steps"][number];
type Zone = "page" | "code" | "stack" | "apis" | "micro" | "task";
type Lane = "stack" | "apis" | "micro" | "task";

/**
 * One persistent JS-runtime world, 840 × 1060:
 *   page | console (left) + code (right)          y 0…330
 *   CALL STACK (left) + WEB APIs (right)          y 350…790
 *   EVENT LOOP ring | MICROTASK QUEUE strip       y 810…925
 *                   | TASK QUEUE strip           y 940…1055
 */
const W = 840;
const H = 1060;
const Z: Record<Zone, { x: number; y: number; w: number; h: number }> = {
  page: { x: 0, y: 0, w: 400, h: 330 },
  code: { x: 420, y: 0, w: 420, h: 330 },
  stack: { x: 0, y: 350, w: 400, h: 440 },
  apis: { x: 420, y: 350, w: 420, h: 440 },
  micro: { x: 170, y: 810, w: 670, h: 115 },
  task: { x: 170, y: 940, w: 670, h: 115 },
};
const API_BLUE = "#38BDF8";
const MICRO_PINK = "#F472B6";
const TASK_VIOLET = "#A78BFA";
const RENDER_GREEN = "#4ADE80";
const laneColor = (z: Lane) => (z === "stack" ? T.accent : z === "apis" ? API_BLUE : z === "micro" ? MICRO_PINK : TASK_VIOLET);
const PHASE: Record<"task" | "micro" | "render", { label: string; color: string }> = {
  task: { label: "TASK", color: TASK_VIOLET },
  micro: { label: "MICROTASKS", color: MICRO_PINK },
  render: { label: "RENDER", color: RENDER_GREEN },
};

const slotOf = (st: Step | undefined, id: string): { zone: Lane; i: number } | null => {
  if (!st) return null;
  for (const zone of ["stack", "apis", "micro", "task"] as Lane[]) {
    const i = st[zone]?.indexOf(id) ?? -1;
    if (i >= 0) return { zone, i };
  }
  return null;
};
const itemBox = (zone: Lane, i: number) => {
  if (zone === "stack") return { x: 30, y: Z.stack.y + Z.stack.h - 26 - 72 - i * 82, w: 340, h: 72 };
  if (zone === "apis") return { x: Z.apis.x + 30, y: Z.apis.y + 86 + i * 92, w: 360, h: 72 };
  return { x: Z[zone].x + 20 + i * 200, y: Z[zone].y + 48, w: 188, h: 56 };
};

const Spinner: React.FC<{ size: number; t: number; color: string; frozen?: boolean }> = ({ size, t, color, frozen }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ transform: `rotate(${frozen ? 40 : t * 400}deg)`, flexShrink: 0 }}>
    <circle cx="20" cy="20" r="15" fill="none" stroke="rgba(100,116,139,.25)" strokeWidth="5" />
    <path d="M20 5 A15 15 0 0 1 35 20" fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" />
  </svg>
);

/**
 * JavaScript runtime world. `steps` is a timeline of FULL states (latest started wins); chips are matched by their
 * text, so a chip that moves stack → Web APIs → queue → stack flies between zones. Zones not in `zones` stay as dashed
 * ghosts (the map unlocks as the story goes). Left panel: `left: "page"` (Like button: `click` lands at the step's
 * start, comments `loading`/`loaded`, `frozen`, `dialog` = Page Unresponsive) or `"console"` (sticky `console` lines).
 * `phase` lights the event-loop ring's current phase and its queue; `render` flashes a paint on the page.
 */
export const EventLoop: React.FC<{ el: EventLoopEl; at: number; starts: number[] }> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const abs = (x: ArchTime) => (x.s !== undefined ? starts[x.s] ?? at : at) + x.at;
  // 0.91 by default: keeps full 840 px world safely inside the 120…960 safe side lines even during camera punch-ins
  const scale = el.scale ?? 0.91;
  const left = el.left ?? "page";

  const steps = el.steps.map((x) => ({ ...x, t0: abs(x) }));
  let k = 0;
  steps.forEach((st, i) => { if (t >= st.t0) k = i; });
  const cur = steps[k];
  const prev = k > 0 ? steps[k - 1] : undefined;
  const since = t - cur.t0;
  const move = prev && t >= cur.t0 ? spring({ frame: Math.round(since * fps), fps, config: { damping: 16, stiffness: 150 } }) : 1;
  const stickyAt = <K extends keyof Step>(idx: number, key: K): Step[K] | undefined => {
    for (let i = idx; i >= 0; i--) if (steps[i][key] !== undefined) return steps[i][key];
    return undefined;
  };
  const likes = (stickyAt(k, "likes") as number | undefined) ?? 41;
  const prevLikes = k > 0 ? ((stickyAt(k - 1, "likes") as number | undefined) ?? likes) : likes;
  const comments = (stickyAt(k, "comments") as Step["comments"]) ?? "none";
  const consoleLines = (stickyAt(k, "console") as string[] | undefined) ?? [];
  const prevConsole = k > 0 ? ((stickyAt(k - 1, "console") as string[] | undefined) ?? []) : [];
  const frozen = !!cur.frozen;
  const phase = cur.phase;

  const zoneT = (z: Zone) => (el.zones ? (el.zones[z] ? abs(el.zones[z] as ArchTime) : null) : at);
  const zoneK = (z: Zone) => { const zt = zoneT(z); return zt === null ? 0 : spring({ frame: frame - Math.round(zt * fps), fps, config: { damping: 15 } }); };
  const pulse = 0.5 + 0.5 * Math.sin(t * 8);

  // ---------- zone shell ----------
  const shell = (z: Zone, color: string, children?: React.ReactNode, header?: { label: string; badge?: string; active?: boolean }) => {
    const r = Z[z];
    const lit = zoneK(z);
    const small = z === "micro" || z === "task";
    const hx = small ? 20 : 30;
    const hy = small ? 10 : 22;
    const headerRow = (op: number, ghost: boolean) => header && (
      <div style={{ position: "absolute", left: hx, top: hy, display: "flex", gap: 12, alignItems: "center", whiteSpace: "nowrap", opacity: op }}>
        <span style={{ font: `700 ${small ? 28 : 34}px ${T.label}`, letterSpacing: 2, color: ghost ? T.muted : T.text }}>{header.label}</span>
        {header.badge && !ghost && <span style={{ font: `700 ${small ? 18 : 22}px ${T.label}`, letterSpacing: 1.2, color: T.bg, background: color, borderRadius: 999, padding: "2px 12px" }}>{header.badge}</span>}
      </div>
    );
    return (
      <div style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: small ? 18 : 24, border: `3px dashed ${T.dim}`, opacity: 0.45 * (1 - lit) }} />
        {headerRow(0.55 * Math.max(0, 1 - lit * 2), true)}
        <div style={{ position: "absolute", inset: 0, borderRadius: small ? 18 : 24, ...T.glass, opacity: lit, transform: `scale(${0.96 + 0.04 * lit})`, overflow: "hidden",
          border: `3px solid ${header?.active ? color : `${color}55`}`, boxShadow: header?.active ? `0 0 ${18 + 22 * pulse}px ${color}88` : (T.glass as { boxShadow: string }).boxShadow }}>
          {headerRow(1, false)}
          {children}
        </div>
      </div>
    );
  };

  // ---------- page mock ----------
  const BTN = { x: 26, y: 140, w: 150, h: 60 };
  const clickT = cur.click ? cur.t0 : null;
  const cursorK = clickT !== null ? interpolate(t, [clickT - 0.5, clickT], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }) : 1;
  const restPos = { x: 330, y: 280 };
  const btnPos = { x: BTN.x + BTN.w * 0.62, y: BTN.y + BTN.h * 0.6 };
  const anyClickBefore = steps.slice(0, k + 1).some((s) => s.click);
  const cursor = clickT !== null
    ? { x: interpolate(cursorK, [0, 1], [restPos.x, btnPos.x]), y: interpolate(cursorK, [0, 1], [restPos.y, btnPos.y]) }
    : anyClickBefore ? btnPos : { x: restPos.x + Math.sin(t * 2.2) * 8, y: restPos.y + Math.cos(t * 1.7) * 6 };
  const afterClick = clickT !== null ? t - clickT : -1;
  const press = afterClick >= 0 ? 1 - 0.12 * Math.exp(-afterClick * 9) * Math.cos(afterClick * 28) : 1;
  const ripple = afterClick >= 0 && afterClick < 0.6 ? afterClick / 0.6 : -1;
  const flip = likes !== prevLikes ? interpolate(t, [cur.t0 + 0.05, cur.t0 + 0.3], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) }) : 1;
  const dialogK = cur.dialog ? spring({ frame: Math.round(since * fps), fps, config: { damping: 13 } }) : 0;
  const shake = frozen && afterClick >= 0 ? Math.sin(afterClick * 50) * 5 * Math.exp(-afterClick * 6) : 0;
  const paint = phase === "render" ? interpolate(since, [0, 0.12, 0.9], [0, 1, 0.25], clamp) : 0;

  const browserBar = (title: string) => (
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 46, background: "rgba(15,23,42,.9)", display: "flex", alignItems: "center", gap: 8, padding: "0 14px", whiteSpace: "nowrap" }}>
      {["#F87171", "#FBBF24", "#4ADE80"].map((c) => <span key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c, flexShrink: 0 }} />)}
      <span style={{ marginLeft: 10, flex: 1, font: `500 18px ${T.mono}`, color: T.sub, background: "rgba(255,255,255,.08)", borderRadius: 999, padding: "4px 14px" }}>{title}</span>
    </div>
  );

  const firstLoaded = steps.findIndex((s) => s.comments === "loaded");
  const pagePanel = (
    <>
      {browserBar("likes.app/post")}
      <div style={{ position: "absolute", left: 0, right: 0, top: 46, bottom: 0, background: "#F8FAFC", transform: `translateX(${shake}px)` }}>
        <div style={{ position: "absolute", left: 26, top: 18, font: `800 26px ${T.font}`, color: "#0F172A", whiteSpace: "nowrap" }}>Snake game in JS</div>
        <div style={{ position: "absolute", left: 26, top: 54, font: `500 18px ${T.font}`, color: "#64748B", whiteSpace: "nowrap" }}>by {STUDIO.handle}</div>
        <div style={{ position: "absolute", left: BTN.x, top: BTN.y - 46, width: BTN.w, height: BTN.h, borderRadius: 999, background: "#E11D48",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 10, color: "#fff", font: `800 30px ${T.font}`, transform: `scale(${frozen ? 1 : press})`,
          boxShadow: "0 8px 20px rgba(225,29,72,.35)" }}>
          <span>♥</span>
          <span style={{ display: "inline-block", height: "1.15em", overflow: "hidden", lineHeight: "1.15em" }}>
            <span style={{ display: "block", transform: `translateY(${-flip * 50}%)` }}>
              <span style={{ display: "block" }}>{likes !== prevLikes ? prevLikes : likes}</span>
              <span style={{ display: "block" }}>{likes}</span>
            </span>
          </span>
        </div>
        <div style={{ position: "absolute", left: 26, right: 26, top: 166, borderTop: "2px solid #E2E8F0", paddingTop: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, font: `800 22px ${T.font}`, color: "#0F172A" }}>
            Comments
            {comments === "loading" && <Spinner size={28} t={t} color="#E11D48" frozen={frozen} />}
          </div>
          {comments === "loading" && [0.9, 0.7].map((w, i) => (
            <div key={i} style={{ marginTop: 12, height: 16, width: `${w * 100}%`, borderRadius: 8,
              background: `linear-gradient(90deg, #E2E8F0 ${frozen ? 40 : ((t * 70 + i * 20) % 140) - 40}%, #F1F5F9 ${frozen ? 50 : ((t * 70 + i * 20) % 140) - 20}%, #E2E8F0 ${frozen ? 60 : (t * 70 + i * 20) % 140}%)` }} />
          ))}
          {comments === "loaded" && [["R", "Riya", "Loved the snake!"], ["K", "Kabir", "Share the repo?"]].map(([a, n, m], i) => {
            const ck = spring({ frame: frame - Math.round(((steps[firstLoaded]?.t0 ?? at) + i * 0.15) * fps), fps, config: { damping: 14 } });
            return (
              <div key={n} style={{ marginTop: 8, display: "flex", gap: 10, alignItems: "center", opacity: ck, transform: `translateY(${(1 - ck) * 14}px)`, whiteSpace: "nowrap" }}>
                <span style={{ width: 30, height: 30, borderRadius: 15, background: i ? "#0EA5E9" : "#F59E0B", color: "#fff", font: `800 16px ${T.font}`, display: "flex", alignItems: "center", justifyContent: "center" }}>{a}</span>
                <span style={{ font: `700 18px ${T.font}`, color: "#0F172A" }}>{n} <span style={{ fontWeight: 500, color: "#475569" }}>{m}</span></span>
              </div>
            );
          })}
        </div>
        {frozen && <div style={{ position: "absolute", inset: 0, background: "rgba(15,23,42,.28)" }} />}
        {ripple >= 0 && (
          <div style={{ position: "absolute", left: btnPos.x - 46 * ripple - 10, top: btnPos.y - 46 - 46 * ripple - 10, width: 20 + 92 * ripple, height: 20 + 92 * ripple, borderRadius: "50%",
            border: `4px solid ${frozen ? "#EF4444" : "#E11D48"}`, opacity: 1 - ripple }} />
        )}
        {cur.dialog && (
          <>
            <div style={{ position: "absolute", inset: 0, background: "rgba(15,23,42,.65)", backdropFilter: "blur(6px)", zIndex: 5, opacity: dialogK }} />
            <div style={{ position: "absolute", left: 18, right: 18, top: 40, background: "#fff", borderRadius: 14, padding: "16px 18px", boxShadow: "0 16px 40px rgba(0,0,0,.55)",
              opacity: dialogK, transform: `scale(${0.85 + 0.15 * dialogK})`, zIndex: 6 }}>
              <div style={{ font: `800 24px ${T.font}`, color: "#0F172A" }}>Page Unresponsive</div>
              <div style={{ marginTop: 6, font: `500 15px ${T.font}`, color: "#475569", lineHeight: 1.35 }}>You can wait for it to become responsive or exit the page.</div>
              <div style={{ marginTop: 12, display: "flex", justifyContent: "flex-end", gap: 10 }}>
                <span style={{ font: `700 16px ${T.font}`, color: "#1D4ED8", border: "2px solid #CBD5E1", borderRadius: 999, padding: "5px 14px" }}>Exit page</span>
                <span style={{ font: `700 16px ${T.font}`, color: "#fff", background: "#1D4ED8", borderRadius: 999, padding: "5px 16px" }}>Wait</span>
              </div>
            </div>
          </>
        )}
        {/* paint flash: the frame the browser just rendered */}
        {paint > 0 && <div style={{ position: "absolute", inset: 0, border: `6px solid ${RENDER_GREEN}`, opacity: paint, background: `rgba(74,222,128,${0.12 * paint})` }} />}
      </div>
      {paint > 0 && (
        <div style={{ position: "absolute", right: 14, top: 9, font: `700 20px ${T.label}`, letterSpacing: 1.5, color: T.bg, background: RENDER_GREEN, borderRadius: 999, padding: "2px 12px", opacity: Math.min(1, paint * 2) }}>PAINT</div>
      )}
      {zoneK("page") > 0.5 && (
        <svg width="34" height="44" viewBox="0 0 17 22" style={{ position: "absolute", left: cursor.x, top: cursor.y, filter: "drop-shadow(0 3px 4px rgba(0,0,0,.4))" }}>
          <path d="M1 1 L1 17 L5 13 L8 20 L11 19 L8 12 L14 12 Z" fill="#fff" stroke="#0F172A" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      )}
    </>
  );

  // ---------- console ----------
  const consolePanel = (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 46, background: "rgba(15,23,42,.9)", display: "flex", alignItems: "center", padding: "0 18px", gap: 14, whiteSpace: "nowrap" }}>
        <span style={{ font: `700 20px ${T.mono}`, color: T.text, borderBottom: `3px solid ${T.accent}`, paddingBottom: 4 }}>Console</span>
        <span style={{ font: `500 18px ${T.mono}`, color: T.muted }}>Network</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 50, bottom: 0, background: "rgba(2,6,23,.75)", padding: "4px 20px" }}>
        {consoleLines.map((ln, i) => {
          const isNew = i >= prevConsole.length && consoleLines.length > prevConsole.length;
          const nk = isNew ? spring({ frame: Math.round(since * fps), fps, config: { damping: 13 } }) : 1;
          return (
            <div key={i} style={{ height: 52, display: "flex", alignItems: "center", gap: 12, whiteSpace: "nowrap",
              font: `700 30px ${T.mono}`, color: T.text, borderBottom: "1px solid rgba(148,163,184,.15)",
              opacity: nk, transform: `translateX(${(1 - nk) * -30}px)`, background: isNew ? `rgba(${T.accentRgb},${0.2 * (1 - Math.min(1, since))})` : undefined }}>
              <span style={{ color: T.muted }}>›</span>{ln}
            </div>
          );
        })}
        {!consoleLines.length && <div style={{ font: `500 24px ${T.mono}`, color: T.muted, marginTop: 12 }}>{"> _"}</div>}
      </div>
    </>
  );

  // ---------- code panel ----------
  const lines = el.code ?? [];
  const line = cur.line ?? 0;
  const longest = Math.max(1, ...lines.map((l) => l.length));
  const lineH = Math.min(50, Math.floor(264 / Math.max(1, lines.length)));
  const codeFont = Math.min(28, Math.floor(lineH * 0.62), Math.floor(384 / (0.6 * longest)));
  const codePanel = (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 46, background: "rgba(15,23,42,.9)", display: "flex", alignItems: "center", padding: "0 18px", font: `700 20px ${T.mono}`, color: T.sub }}>app.js</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 56 }}>
        {lines.map((ln, i) => {
          const on = line === i + 1;
          return (
            <div key={i} style={{ height: lineH, display: "flex", alignItems: "center", padding: "0 12px", whiteSpace: "pre",
              font: `700 ${codeFont}px ${T.mono}`, color: on ? T.text : line ? T.muted : T.sub, background: on ? `rgba(${T.accentRgb},.18)` : undefined,
              borderLeft: `6px solid ${on ? (cur.hot?.length ? T.danger : T.accent) : "transparent"}` }}>
              {ln}
            </div>
          );
        })}
      </div>
    </>
  );

  // ---------- event loop ring + phase ----------
  const loopLit = Math.max(zoneK("micro"), zoneK("task"));
  const ph = phase ? PHASE[phase] : null;
  const active = !!(cur.loop || phase);
  const ring = (
    <div style={{ position: "absolute", left: 0, top: Z.micro.y, width: 155, height: 245, opacity: loopLit }}>
      <svg width="116" height="116" viewBox="0 0 100 100" style={{ position: "absolute", left: 20, top: 10, transform: `rotate(${t * (active ? 330 : 120)}deg)`,
        filter: active ? `drop-shadow(0 0 ${8 + 10 * pulse}px ${ph?.color ?? T.accent})` : undefined }}>
        <circle cx="50" cy="50" r="38" fill="none" stroke={`rgba(${T.accentRgb},.18)`} strokeWidth="8" />
        <path d="M50 12 A38 38 0 1 1 15 36" fill="none" stroke={ph?.color ?? T.accent} strokeWidth="8" strokeLinecap="round" />
        <path d="M6 30 L16 40 L24 27 Z" fill={ph?.color ?? T.accent} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 132, textAlign: "center", font: `700 20px ${T.label}`, letterSpacing: 1.5, color: T.text, whiteSpace: "nowrap" }}>EVENT LOOP</div>
      {ph && (
        <div style={{ position: "absolute", left: 6, right: 6, top: 168, textAlign: "center", font: `700 ${ph.label.length > 6 ? 16 : 20}px ${T.label}`, letterSpacing: 1.2, color: T.bg,
          background: ph.color, borderRadius: 999, padding: "5px 0", whiteSpace: "nowrap", transform: `scale(${0.9 + 0.1 * Math.min(1, since * 4)})` }}>
          {ph.label}
        </div>
      )}
      {cur.loop && !ph && (
        <div style={{ position: "absolute", left: 6, right: 6, top: 168, textAlign: "center", font: `700 16px ${T.label}`, letterSpacing: 1, color: T.accent,
          border: `2px solid ${T.accent}`, borderRadius: 999, padding: "4px 0", whiteSpace: "nowrap" }}>STACK EMPTY?</div>
      )}
    </div>
  );

  // ---------- chips ----------
  const lanes: Lane[] = ["stack", "apis", "micro", "task"];
  const ids = Array.from(new Set([...(prev ? lanes.flatMap((z) => prev[z] ?? []) : []), ...lanes.flatMap((z) => cur[z] ?? [])]));
  const chips = ids.map((id) => {
    const from = slotOf(prev, id);
    const to = slotOf(cur, id);
    const fb = from ? itemBox(from.zone, from.i) : null;
    const tb = to ? itemBox(to.zone, to.i) : null;
    let x: number, y: number, w: number, h: number, op = 1, sc = 1;
    if (fb && tb) {
      const cross = from!.zone !== to!.zone;
      const m = Math.min(1, move);
      x = interpolate(move, [0, 1], [fb.x, tb.x]);
      y = interpolate(move, [0, 1], [fb.y, tb.y]) - (cross ? Math.sin(m * Math.PI) * 70 : 0);
      w = interpolate(move, [0, 1], [fb.w, tb.w]);
      h = interpolate(move, [0, 1], [fb.h, tb.h]);
      sc = cross ? 1 + 0.12 * Math.sin(m * Math.PI) : 1;
    } else if (tb) {
      x = tb.x; y = tb.y - (1 - move) * 50; w = tb.w; h = tb.h; op = Math.min(1, move * 1.6); sc = 0.8 + 0.2 * move;
    } else {
      x = fb!.x; y = fb!.y - move * 60; w = fb!.w; h = fb!.h; op = Math.max(0, 1 - move * 1.4); sc = 1 + 0.08 * move;
    }
    const zone = (to ?? from)!.zone;
    const hot = cur.hot?.includes(id);
    const color = hot ? T.danger : laneColor(zone);
    const hp = hot ? pulse : 0;
    const small = zone === "micro" || zone === "task";
    const fs = small ? Math.min(23, Math.floor(150 / (0.6 * id.length))) : Math.min(30, Math.floor(280 / (0.6 * id.length)));
    return (
      <div key={id} style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: op, transform: `scale(${sc})`, borderRadius: 14,
        background: `linear-gradient(140deg, ${color}38, rgba(15,23,42,.94))`, border: `3px solid ${color}`, boxShadow: `0 10px 26px rgba(0,0,0,.4), 0 0 ${10 + 26 * hp}px ${color}${hot ? "AA" : "55"}`,
        display: "flex", alignItems: "center", gap: 10, padding: "0 14px", font: `700 ${fs}px ${T.mono}`, color: T.text, whiteSpace: "nowrap", overflow: "hidden" }}>
        {zone === "apis" && <Spinner size={28} t={t} color={API_BLUE} />}
        {id}
      </div>
    );
  });

  const stackEmpty = !(cur.stack?.length) && zoneK("stack") > 0.5;
  const emptyK = stackEmpty ? interpolate(since, [0.25, 0.6], [0, 1], clamp) : 0;
  const stackOk = cur.loop && stackEmpty;

  return (
    <div style={{ width: W * scale, height: H * scale, position: "relative" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
        {shell("page", T.line, left === "console" ? consolePanel : pagePanel)}
        {shell("code", T.line, codePanel)}
        {shell("stack", T.accent, (
          <div style={{ position: "absolute", left: 30, right: 30, bottom: 26, height: 72, borderRadius: 16, border: `3px dashed ${stackOk ? T.ok : T.dim}`,
            display: "flex", alignItems: "center", justifyContent: "center", font: `700 26px ${T.label}`, letterSpacing: 2, color: stackOk ? T.ok : T.muted, opacity: emptyK }}>
            {stackOk ? "EMPTY ✓" : "EMPTY"}
          </div>
        ), { label: "CALL STACK", badge: "1 THREAD" })}
        {shell("apis", API_BLUE, undefined, { label: "WEB APIs", badge: "BROWSER" })}
        {shell("micro", MICRO_PINK, undefined, { label: "MICROTASK QUEUE", badge: "PROMISES · VIP", active: phase === "micro" })}
        {shell("task", TASK_VIOLET, undefined, { label: "TASK QUEUE", badge: "TIMERS · EVENTS", active: phase === "task" })}
        {ring}
        {chips}
      </div>
    </div>
  );
};

/**
 * The event-loop algorithm as one big ring: 1 TASK (the oldest) → MICROTASKS (all of them) → RENDER (if it's time).
 * A glowing runner travels clockwise to each `steps[].phase` station; `spin: true` = it keeps lapping (repeat forever).
 */
export const LoopCycle: React.FC<{ el: LoopCycleEl; at: number; starts: number[] }> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const abs = (x: ArchTime) => (x.s !== undefined ? starts[x.s] ?? at : at) + x.at;
  const S = 800;
  const C = S / 2;
  const R = 300;
  const stations = [
    { phase: "task" as const, ang: -90, label: "1 TASK", sub: "the oldest one" },
    { phase: "micro" as const, ang: 30, label: "MICROTASKS", sub: "all of them" },
    { phase: "render" as const, ang: 150, label: "RENDER", sub: "if it's time" },
  ];
  const steps = el.steps.map((x) => ({ ...x, t0: abs(x) }));
  let k = -1;
  steps.forEach((st, i) => { if (t >= st.t0) k = i; });
  const cur = k >= 0 ? steps[k] : undefined;
  const angOf = (p?: "task" | "micro" | "render") => stations.find((s) => s.phase === p)?.ang ?? -90;
  let runner = -210;
  if (cur) {
    const prevAng = k > 0 ? angOf(steps[k - 1].phase) : -210;
    let target = angOf(cur.phase);
    while (target <= prevAng) target += 360;
    const kk = interpolate(t, [cur.t0, cur.t0 + 0.7], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
    runner = prevAng + (target - prevAng) * kk;
    if (cur.spin) runner += Math.max(0, t - cur.t0 - 0.7) * 420;
  }
  const rad = (a: number) => (a * Math.PI) / 180;
  const trail = Array.from({ length: 14 }, (_, i) => runner - i * 5);
  const onPhase = cur && !cur.spin ? cur.phase : cur?.spin ? (["task", "micro", "render"] as const)[Math.floor((((runner + 90) % 360) + 360) % 360 / 120)] : undefined;

  return (
    <div style={{ width: S, height: S, position: "relative" }}>
      <svg width={S} height={S} style={{ position: "absolute", inset: 0 }}>
        <circle cx={C} cy={C} r={R} fill="none" stroke={`rgba(${T.accentRgb},.14)`} strokeWidth="26" />
        <circle cx={C} cy={C} r={R} fill="none" stroke={`rgba(${T.accentRgb},.5)`} strokeWidth="3" strokeDasharray="10 16" strokeDashoffset={-t * 60} />
        {cur && trail.map((a, i) => (
          <circle key={i} cx={C + R * Math.cos(rad(a))} cy={C + R * Math.sin(rad(a))} r={16 - i} fill={T.accent} opacity={(1 - i / 14) * 0.55} />
        ))}
        {cur && <circle cx={C + R * Math.cos(rad(runner))} cy={C + R * Math.sin(rad(runner))} r="20" fill="#fff" style={{ filter: `drop-shadow(0 0 16px ${T.accent})` }} />}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: C - 118, textAlign: "center", whiteSpace: "nowrap" }}>
        <div style={{ font: `900 64px ${T.font}`, color: T.text, letterSpacing: -1 }}>EVENT</div>
        <div style={{ font: `900 64px ${T.font}`, color: T.accent, letterSpacing: -1, marginTop: -8 }}>LOOP</div>
        <div style={{ font: `700 24px ${T.label}`, letterSpacing: 3, color: T.sub, marginTop: 4 }}>REPEAT FOREVER</div>
      </div>
      {stations.map((st, i) => {
        const x = C + R * Math.cos(rad(st.ang));
        const y = C + R * Math.sin(rad(st.ang));
        const on = onPhase === st.phase;
        const appear = spring({ frame: frame - Math.round((at + i * 0.15) * fps), fps, config: { damping: 14 } });
        const color = PHASE[st.phase].color;
        const glow = on ? 0.6 + 0.4 * Math.sin(t * 8) : 0;
        return (
          <div key={st.phase} style={{ position: "absolute", left: x - 135, top: y - 62, width: 270, height: 124, borderRadius: 26, ...T.glass,
            border: `4px solid ${on ? color : `${color}66`}`, boxShadow: on ? `0 0 ${24 + 30 * glow}px ${color}AA` : (T.glass as { boxShadow: string }).boxShadow,
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: appear, transform: `scale(${(0.7 + 0.3 * appear) * (on ? 1.06 : 1)})` }}>
            <div style={{ font: `800 ${st.label.length > 8 ? 34 : 40}px ${T.font}`, color: on ? color : T.text, whiteSpace: "nowrap" }}>{st.label}</div>
            <div style={{ font: `700 24px ${T.label}`, letterSpacing: 1.5, color: T.sub, whiteSpace: "nowrap", textTransform: "uppercase" }}>{st.sub}</div>
          </div>
        );
      })}
    </div>
  );
};
