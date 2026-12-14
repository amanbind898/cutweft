import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme as T } from "../theme";
import type { ArchTime, HoistStageEl, HoistMem, HoistOut } from "../types";

/**
 * Hoisting, visualized as the engine's TWO PASSES over the same code (one focus per scene, EventStage look):
 *   PHASE 1 · MEMORY    — a scanner beam sweeps the code; each declaration flies out of its line into the MEMORY
 *                         table at the exact frame the beam crosses it (var → undefined, let/const → TDZ, fn → ƒ).
 *   PHASE 2 · EXECUTION — a run cursor steps line by line; a glowing dot carries each READ from the line to its
 *                         memory row; values flip in place; console lines type out; errors shake the world.
 * `steps` are FULL states on a timeline (latest started wins); `mem`, `out`, `line`, `phase` are sticky.
 * `stage: "cheat"` = the recap table (row i lands at steps[i]).
 * Everything is derived from the frame (no CSS transitions) so renders are deterministic.
 */
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const W = 840;
const LINE_H = 76;
const CODE_BAR = 56;
const ROW_H = 100;
const MEM_HEAD = 74;
const GAP = 26;
const BLUE = "#38BDF8";
const RED = "#F43F5E";
const GREEN = "#4ADE80";
const GREY = "#94A3B8";

const memTone = (m: HoistMem) => (m.kind === "tdz" ? RED : m.kind === "fn" ? BLUE : m.kind === "val" ? T.accent : GREY);
const memText = (m: HoistMem) => (m.kind === "tdz" ? "<uninitialized>" : m.kind === "undef" ? "undefined" : m.val ?? "");

export const HoistStage: React.FC<{ el: HoistStageEl; at: number; starts: number[] }> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const abs = (x: ArchTime) => (x.s !== undefined ? starts[x.s] ?? at : at) + x.at;
  const sp = (from: number, damping = 14) => spring({ frame: Math.round((t - from) * fps), fps, config: { damping, stiffness: 150 } });
  const pulse = 0.5 + 0.5 * Math.sin(t * 8);

  const steps = el.steps.map((x) => ({ ...x, t0: abs(x) }));
  let k = -1;
  steps.forEach((st, i) => { if (t >= st.t0) k = i; });
  const sticky = <K extends keyof (typeof steps)[number]>(idx: number, key: K) => {
    for (let i = idx; i >= 0; i--) if (steps[i][key] !== undefined) return { v: steps[i][key], i };
    return undefined;
  };
  const cur = k >= 0 ? steps[k] : undefined;
  const since = cur ? t - cur.t0 : 0;

  // ================= CHEAT SHEET =================
  if (el.stage === "cheat") {
    const rows = el.cheat ?? [];
    return (
      <div style={{ width: W, display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ display: "grid", gridTemplateColumns: "350px 1fr", padding: "0 30px", font: `700 24px ${T.label}`, letterSpacing: 2, color: T.muted }}>
          <span>DECLARATION</span><span>IN MEMORY BEFORE IT RUNS</span>
        </div>
        {rows.map((r, i) => {
          const st = steps[i];
          const t0 = st ? st.t0 : at + i * 0.4;
          const k2 = sp(t0, 13);
          const on = cur && k === i;
          const c = r.tone === "error" ? RED : r.tone === "ok" ? BLUE : GREY;
          return (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "350px 1fr", alignItems: "center", padding: "30px 30px", borderRadius: 24, ...T.glass,
              border: `3px solid ${on ? c : `${c}66`}`, boxShadow: on ? `0 0 ${24 + 18 * pulse}px ${c}88` : "0 18px 40px rgba(0,0,0,.45)",
              opacity: k2, transform: `translateX(${(1 - k2) * -80}px) scale(${on ? 1.03 : 1})` }}>
              <span style={{ font: `800 ${Math.min(40, Math.floor(320 / (0.6 * r.code.length)))}px ${T.mono}`, color: T.text, whiteSpace: "nowrap" }}>{r.code}</span>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <span style={{ alignSelf: "flex-start", font: `800 34px ${T.mono}`, color: r.tone === "error" ? "#FFE4E8" : T.text, background: `${c}33`, border: `2px solid ${c}`,
                  borderRadius: 14, padding: "6px 18px", whiteSpace: "nowrap" }}>{r.result}</span>
                <span style={{ font: `700 24px ${T.font}`, color: T.sub, whiteSpace: "nowrap" }}>{r.note}</span>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // ================= WORLD: code · memory · console =================
  const code = el.code ?? [];
  const showPhases = el.show?.phases ?? true;
  const showMem = el.show?.memory ?? true;
  const showOut = el.show?.console ?? true;
  const maxRows = Math.max(1, ...steps.map((s) => s.mem?.length ?? 0));
  const maxOutH = Math.max(1, ...steps.map((s) => (s.out ?? []).reduce((h, o) => h + (o.tone === "error" ? 124 : 66), 0)));

  // vertical layout
  let y = 0;
  const phaseY = y; if (showPhases) y += 68 + GAP;
  const codeY = y; const codeH = CODE_BAR + code.length * LINE_H + 22; y += codeH + GAP;
  const memY = y; const memH = MEM_HEAD + maxRows * ROW_H + 14; if (showMem) y += memH + GAP;
  const outY = y; const outH = 60 + maxOutH + 16; if (showOut) y += outH;
  const H = y;
  const lineMid = (ln: number) => codeY + CODE_BAR + 10 + (ln - 1) * LINE_H + LINE_H / 2;
  const rowTop = (i: number) => memY + MEM_HEAD + i * ROW_H;

  // phase + scan beam
  const phaseS = k >= 0 ? sticky(k, "phase") : undefined;
  const phase = (phaseS?.v as "scan" | "run" | undefined) ?? undefined;
  const scanStep = phaseS && phase === "scan" ? steps[phaseS.i] : undefined;
  const scanDur = scanStep?.scan ?? 1.4;
  const beamP = scanStep ? interpolate(t, [scanStep.t0, scanStep.t0 + scanDur], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) }) : 0;
  const beamY = codeY + CODE_BAR + 10 + beamP * code.length * LINE_H;
  const beamOn = scanStep ? interpolate(t, [scanStep.t0, scanStep.t0 + 0.15, scanStep.t0 + scanDur, scanStep.t0 + scanDur + 0.3], [0, 1, 1, 0], clamp) : 0;
  /** when the beam crosses the middle of line `ln` (for a scan step starting at t0) */
  const crossT = (st: { t0: number; scan?: number }, ln: number) => {
    const d = st.scan ?? 1.4;
    // invert the easeInOut(quad) sweep numerically: find p where progress hits the line's middle
    const target = (ln - 0.5) / Math.max(1, code.length);
    let lo = 0, hi = 1;
    for (let i = 0; i < 20; i++) { const mid = (lo + hi) / 2; (Easing.inOut(Easing.quad)(mid) < target ? (lo = mid) : (hi = mid)); }
    return st.t0 + lo * d;
  };

  // current line (run cursor)
  const lineS = k >= 0 ? sticky(k, "line") : undefined;
  const line = (lineS?.v as number | undefined) ?? 0;
  const prevLineS = lineS && lineS.i > 0 ? sticky(lineS.i - 1, "line") : undefined;
  const prevLine = (prevLineS?.v as number | undefined) ?? line;
  const lineK = lineS ? sp(steps[lineS.i].t0, 18) : 1;
  const cursorY = interpolate(lineK, [0, 1], [lineMid(prevLine || line || 1), lineMid(line || 1)]);
  const runOn = phase === "run" && line > 0;

  // memory (sticky) + previous memory for change detection
  const memS = k >= 0 ? sticky(k, "mem") : undefined;
  const mem = (memS?.v as HoistMem[] | undefined) ?? [];
  const memStep = memS ? steps[memS.i] : undefined;
  const prevMemS = memS && memS.i > 0 ? sticky(memS.i - 1, "mem") : undefined;
  const prevMem = (prevMemS?.v as HoistMem[] | undefined) ?? [];

  // console (sticky)
  const outS = k >= 0 ? sticky(k, "out") : undefined;
  const out = (outS?.v as HoistOut[] | undefined) ?? [];
  const outStep = outS ? steps[outS.i] : undefined;
  const prevOutS = outS && outS.i > 0 ? sticky(outS.i - 1, "out") : undefined;
  const prevOutLen = ((prevOutS?.v as HoistOut[] | undefined) ?? []).length;

  // error shake (whole world) + red flash
  const errStep = cur?.error ? cur : undefined;
  const shake = errStep ? Math.sin(since * 70) * 12 * Math.exp(-since * 7) : 0;
  const flash = errStep ? interpolate(since, [0, 0.08, 0.6], [0, 0.5, 0], clamp) : 0;

  // read packet: a glowing dot from the current line down to the memory row being read
  const readName = cur?.read;
  const readIdx = readName ? mem.findIndex((m) => m.name === readName) : -1;
  const readP = readIdx >= 0 && cur ? interpolate(since, [0, 0.45], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }) : 0;
  const readFrom = lineMid(line || 1);
  const readTo = readIdx >= 0 ? rowTop(readIdx) + ROW_H / 2 - 4 : 0;
  const rowHit = (i: number) => (i === readIdx ? interpolate(since, [0.4, 0.55, 1.4], [0, 1, 0.35], clamp) : 0);

  // ---------- pieces ----------
  const phasePill = (label: string, sub: string, on: boolean, color: string) => {
    const kk = on ? 1 : 0;
    return (
      <div style={{ flex: 1, height: 68, borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center", gap: 12, whiteSpace: "nowrap",
        background: on ? `${color}2E` : "rgba(15,23,42,.6)", border: `3px solid ${on ? color : T.line}`,
        boxShadow: on ? `0 0 ${18 + 16 * pulse}px ${color}77` : "none", opacity: 0.45 + 0.55 * kk }}>
        <span style={{ font: `800 28px ${T.label}`, letterSpacing: 2, color: on ? color : T.muted }}>{label}</span>
        <span style={{ font: `900 32px ${T.font}`, color: on ? T.text : T.muted }}>{sub}</span>
      </div>
    );
  };

  const memRow = (m: HoistMem, i: number) => {
    const before = prevMem.find((p) => p.name === m.name);
    const isNew = !before && memStep !== undefined;
    const changed = before && (before.kind !== m.kind || before.val !== m.val);
    // arrival: flies out of its code line when the beam crosses it (scan) — else pops in at the step
    const arriveT = isNew && memStep ? (memStep.phase === "scan" && m.line ? crossT(memStep, m.line) : memStep.t0 + 0.1) : -1;
    const fly = isNew ? sp(arriveT, 15) : 1;
    const visible = !isNew || t >= arriveT;
    if (!visible) return null;
    const fromX = 90, fromY = m.line ? lineMid(m.line) - ROW_H / 2 + 6 : rowTop(i) - 40;
    const x = interpolate(fly, [0, 1], [fromX, 24]);
    const yy = interpolate(fly, [0, 1], [fromY, rowTop(i)]) - Math.sin(Math.min(1, fly) * Math.PI) * 40;
    const w = interpolate(fly, [0, 1], [420, W - 48]);
    const flip = changed && memStep ? sp(memStep.t0 + 0.05, 11) : 1;
    const c = memTone(m);
    const hit = rowHit(i);
    const tdz = m.kind === "tdz";
    const tdzHot = tdz && (cur?.tdz || hit > 0);
    return (
      <div key={m.name} style={{ position: "absolute", left: x, top: yy, width: w, height: ROW_H - 12, borderRadius: 18, display: "flex", alignItems: "center", gap: 18, padding: "0 22px",
        background: tdz ? `repeating-linear-gradient(135deg, rgba(244,63,94,.16) 0 18px, rgba(15,23,42,.92) 18px 36px)` : "rgba(15,23,42,.92)",
        backgroundPosition: tdz ? `${(t * 40) % 51}px 0` : undefined,
        border: `3px solid ${hit > 0 || tdzHot ? c : `${c}88`}`, boxShadow: `0 12px 30px rgba(0,0,0,.45), 0 0 ${10 + 34 * Math.max(hit, tdzHot ? pulse : 0)}px ${c}${hit > 0 || tdzHot ? "AA" : "33"}`,
        transform: `scale(${1 + 0.05 * hit})`, zIndex: 5 }}>
        <span style={{ font: `800 40px ${T.mono}`, color: T.text, minWidth: 170, whiteSpace: "nowrap" }}>{m.name}</span>
        <span style={{ font: `700 36px ${T.font}`, color: T.muted }}>→</span>
        <span style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 10 }}>
          {changed && flip < 1 && before && (
            <span style={{ position: "absolute", left: 0, font: `800 38px ${T.mono}`, color: memTone(before), whiteSpace: "nowrap", opacity: 1 - flip, transform: `translateY(${-flip * 30}px)` }}>{memText(before)}</span>
          )}
          <span style={{ font: `800 38px ${T.mono}`, color: tdz ? "#FFC2CC" : c, whiteSpace: "nowrap", opacity: changed ? flip : 1, transform: `translateY(${(1 - flip) * 30}px) scale(${changed ? 0.9 + 0.1 * flip + 0.12 * Math.sin(Math.min(1, flip) * Math.PI) : 1})` }}>
            {memText(m)}
          </span>
        </span>
        {tdz && <span style={{ marginLeft: "auto", font: `800 26px ${T.label}`, letterSpacing: 2, color: "#fff", background: RED, borderRadius: 999, padding: "4px 16px" }}>TDZ</span>}
        {m.kind === "fn" && <span style={{ marginLeft: "auto", font: `800 26px ${T.label}`, letterSpacing: 2, color: "#0B1220", background: BLUE, borderRadius: 999, padding: "4px 16px" }}>READY</span>}
      </div>
    );
  };

  const outLine = (o: HoistOut, i: number) => {
    const isNew = i >= prevOutLen && outStep !== undefined;
    const t0 = isNew && outStep ? outStep.t0 : -99;
    const typed = isNew ? Math.round(interpolate(t, [t0, t0 + 0.35], [0, o.text.length], clamp)) : o.text.length;
    const pop = isNew ? sp(t0, 13) : 1;
    const err = o.tone === "error";
    const c = err ? RED : o.tone === "warn" ? T.accent : GREEN;
    return (
      <div key={i} style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 2, minHeight: err ? 114 : 58, padding: err ? "10px 16px" : "0 16px", borderRadius: 14,
        background: err ? "rgba(244,63,94,.16)" : "transparent", border: err ? `2px solid ${RED}` : "none", opacity: pop, transform: `translateX(${(1 - pop) * -24}px)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, font: `800 ${err ? 38 : 42}px ${T.mono}`, color: c, whiteSpace: "nowrap" }}>
          <span style={{ color: err ? RED : T.muted }}>{err ? "✖" : "›"}</span>{o.text.slice(0, typed)}
        </div>
        {o.sub && <div style={{ font: `600 26px ${T.mono}`, color: "#FFC2CC", whiteSpace: "nowrap", opacity: interpolate(t, [t0 + 0.3, t0 + 0.6], [0, 1], clamp), paddingLeft: 36 }}>{o.sub}</div>}
      </div>
    );
  };

  return (
    <div style={{ width: W, height: H, position: "relative", transform: `translateX(${shake}px)` }}>
      {/* PHASE PILLS */}
      {showPhases && (
        <div style={{ position: "absolute", left: 0, top: phaseY, width: W, display: "flex", gap: 16 }}>
          {phasePill("PHASE 1", "MEMORY", phase === "scan", BLUE)}
          {phasePill("PHASE 2", "EXECUTION", phase === "run", T.accent)}
        </div>
      )}

      {/* CODE CARD */}
      <div style={{ position: "absolute", left: 0, top: codeY, width: W, height: codeH, borderRadius: 26, ...T.glass, border: `3px solid ${runOn ? `rgba(${T.accentRgb},.6)` : T.line}`, overflow: "hidden" }}>
        <div style={{ height: CODE_BAR, background: "rgba(15,23,42,.9)", display: "flex", alignItems: "center", gap: 10, padding: "0 22px" }}>
          {["#F43F5E", "#FBBF24", "#4ADE80"].map((c) => <span key={c} style={{ width: 13, height: 13, borderRadius: 7, background: c }} />)}
          <span style={{ marginLeft: 12, font: `700 24px ${T.mono}`, color: T.muted }}>{el.file ?? "game.js"}</span>
        </div>
        {code.map((ln, i) => {
          const n = i + 1;
          const on = runOn && line === n;
          const scanned = scanStep && beamP * code.length >= n - 0.5;
          return (
            <div key={i} style={{ position: "absolute", left: 0, right: 0, top: CODE_BAR + 10 + i * LINE_H, height: LINE_H, display: "flex", alignItems: "center", whiteSpace: "pre",
              background: on ? `rgba(${T.accentRgb},${errStep ? 0 : 0.16})` : undefined, borderLeft: `6px solid ${on ? (errStep ? RED : T.accent) : "transparent"}` }}>
              <span style={{ width: 78, textAlign: "right", paddingRight: 24, font: `700 28px ${T.mono}`, color: on ? T.accent : T.muted }}>{n}</span>
              <span style={{ font: `800 42px ${T.mono}`, color: on ? T.text : scanned ? "#E2E8F0" : T.sub }}>{ln}</span>
            </div>
          );
        })}
        {/* run cursor */}
        {runOn && (
          <div style={{ position: "absolute", left: 8, top: cursorY - codeY - 20, font: `900 36px ${T.font}`, color: errStep ? RED : T.accent, filter: `drop-shadow(0 0 10px ${errStep ? RED : T.accent})` }}>▶</div>
        )}
        {/* scanner beam */}
        {beamOn > 0 && (
          <>
            <div style={{ position: "absolute", left: 0, right: 0, top: beamY - codeY - 60, height: 60, opacity: beamOn, background: `linear-gradient(180deg, transparent, ${BLUE}33)` }} />
            <div style={{ position: "absolute", left: 0, right: 0, top: beamY - codeY - 2, height: 4, opacity: beamOn, background: BLUE, boxShadow: `0 0 22px 6px ${BLUE}` }} />
          </>
        )}
        {errStep && <div style={{ position: "absolute", inset: 0, background: RED, opacity: flash * 0.5 }} />}
      </div>

      {/* MEMORY TABLE */}
      {showMem && (
        <div style={{ position: "absolute", left: 0, top: memY, width: W, height: memH, borderRadius: 26, ...T.glass, border: `3px solid ${phase === "scan" ? BLUE : `${BLUE}55`}`,
          boxShadow: phase === "scan" ? `0 0 ${20 + 16 * pulse}px ${BLUE}55` : (T.glass as { boxShadow: string }).boxShadow }}>
          <div style={{ position: "absolute", left: 26, top: 16, display: "flex", alignItems: "center", gap: 14, whiteSpace: "nowrap" }}>
            <span style={{ font: `900 38px ${T.font}`, color: T.text, letterSpacing: 1 }}>MEMORY</span>
            <span style={{ font: `800 24px ${T.label}`, letterSpacing: 2, color: "#0B1220", background: BLUE, borderRadius: 999, padding: "4px 16px" }}>BEFORE ANY LINE RUNS</span>
          </div>
          {!mem.length && (
            <div style={{ position: "absolute", left: 24, right: 24, top: MEM_HEAD, height: ROW_H - 12, borderRadius: 18, border: `3px dashed ${T.dim}`, display: "flex", alignItems: "center", justifyContent: "center",
              font: `700 24px ${T.label}`, letterSpacing: 2, color: T.muted }}>EMPTY</div>
          )}
        </div>
      )}

      {/* CONSOLE */}
      {showOut && (
        <div style={{ position: "absolute", left: 0, top: outY, width: W, height: outH, borderRadius: 26, background: "rgba(2,6,23,.88)", border: `3px solid ${errStep ? RED : T.line}`,
          boxShadow: errStep ? `0 0 ${30 * flash + 10}px ${RED}` : "0 20px 50px rgba(0,0,0,.5)", overflow: "hidden" }}>
          <div style={{ height: 50, display: "flex", alignItems: "center", padding: "0 22px", gap: 16, background: "rgba(15,23,42,.9)" }}>
            <span style={{ font: `700 24px ${T.mono}`, color: T.text, borderBottom: `3px solid ${T.accent}`, paddingBottom: 3 }}>Console</span>
          </div>
          <div style={{ padding: "8px 10px", display: "flex", flexDirection: "column", gap: 6 }}>
            {out.map(outLine)}
            {!out.length && <div style={{ font: `600 26px ${T.mono}`, color: T.muted, padding: "8px 16px", opacity: 0.5 + 0.5 * pulse }}>{"> _"}</div>}
          </div>
        </div>
      )}

      {/* memory rows (absolute over everything, so they can fly out of the code card) */}
      {showMem && mem.map(memRow)}

      {/* read packet */}
      {readIdx >= 0 && readP > 0 && readP < 1 && (
        <div style={{ position: "absolute", left: 30 - 11, top: interpolate(readP, [0, 1], [readFrom, readTo]) - 11, width: 22, height: 22, borderRadius: 11,
          background: "#fff", boxShadow: `0 0 18px 6px ${memTone(mem[readIdx])}`, zIndex: 9 }} />
      )}
      {readIdx >= 0 && (
        <div style={{ position: "absolute", left: 30, top: readFrom, width: 3, height: Math.max(0, (readTo - readFrom) * readP), background: `linear-gradient(180deg, transparent, ${memTone(mem[readIdx])})`,
          opacity: interpolate(since, [0.45, 1.0], [0.9, 0], clamp), zIndex: 8 }} />
      )}
      {readIdx >= 0 && (
        <div style={{ position: "absolute", right: 26, top: rowTop(readIdx) - 30, font: `800 20px ${T.label}`, letterSpacing: 2, color: memTone(mem[readIdx]), opacity: rowHit(readIdx), zIndex: 9 }}>READ</div>
      )}
    </div>
  );
};
