import React from "react";
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ArchTime, El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type OrganEl = Extract<El, { kind: "organ" }>;
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const toneCol = (tone?: string) => (tone === "danger" ? T.danger : tone === "warn" ? T.warn : tone === "ok" ? T.ok : T.accent);
const toneRgb = (tone?: string) => (tone === "danger" ? "244,63,94" : tone === "warn" ? "245,158,11" : tone === "ok" ? "74,222,128" : T.accentRgb);

/**
 * A real organ/science image (owner's PNGs) that changes over time — no card around it:
 * - `stages`: images that cross-fade on their time (healthy → fatty → cirrhosis), each with an optional label pill;
 *   `shrink` animates that stage down to a scale (brain shrinking).
 * - `regions`: glowing spots on the image (`x`,`y`,`r` in image px of `nat`) with a label — the newest one is lit.
 * - `flow`: glowing ethanol drops streaming left → right through the middle band (blood vessel).
 * - `queue`: whiskey glasses lined up under the organ; every `step` s the first one goes in, the rest wait.
 * - `insets`: a picture under the organ that changes (the person's reaction), soft-faded edges.
 */
export const Organ: React.FC<{ el: OrganEl; at: number; starts: number[] }> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const abs = (x: ArchTime) => (x.s !== undefined ? starts[x.s] ?? at : at) + x.at;
  const W = el.width ?? 840; // content box width
  const H = el.height ?? 640;
  const [nw, nh] = el.nat;
  const sc = Math.min(W / nw, H / nh);
  const iw = nw * sc, ih = nh * sc;
  const ox = (W - iw) / 2, oy = (H - ih) / 2;

  const appear = spring({ frame: frame - Math.round(at * fps), fps, config: { damping: 14, stiffness: 120 } });
  const stT = el.stages.map(abs);
  let cur = 0;
  stT.forEach((x, i) => { if (t >= x) cur = i; });
  const curStage = el.stages[cur];
  const pill = spring({ frame: frame - Math.round((stT[cur] + 0.3) * fps), fps, config: { damping: 12, stiffness: 170 } });
  const regs = (el.regions ?? []).map((r) => ({ ...r, t0: abs(r) }));
  const liveReg = regs.filter((r) => t >= r.t0).pop();
  const float = Math.sin((t - at) * 1.6) * 6;

  const insets = (el.insets ?? []).map((x) => ({ ...x, t0: abs(x) }));
  const insetH = el.insetH ?? 420;
  const q = el.queue;
  const qH = q ? 190 : 0;

  return (
    // wider than the 840 content box (big wide organs): centre it over the box; only the image edges reach the phone-crop zone
    <div {...(W > 840 ? { "data-bleed": true } : {})} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: Math.min(1, appear * 1.4), width: W, marginLeft: W > 840 ? (840 - W) / 2 : undefined }}>
      <div style={{ position: "relative", width: W, height: H, transform: `translateY(${(1 - appear) * 60 + float}px) scale(${0.9 + 0.1 * appear})` }}>
        {el.stages.map((st, i) => {
          if (i < cur - 1 || i > cur) return null;
          const kIn = (j: number) => (j === 0 ? 1 : interpolate(t, [stT[j], stT[j] + 0.7], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }));
          // the newest stage fades in while the one before it fades out (no two organs stacked)
          const op = i === cur ? kIn(i) : 1 - kIn(cur);
          const shrink = st.shrink ? interpolate(t, [stT[i] + 0.4, stT[i] + 2.2], [1, st.shrink], { ...clamp, easing: Easing.inOut(Easing.cubic) }) : 1;
          const pop = i === cur && i > 0 ? 1 + 0.06 * Math.sin(Math.min(1, (t - stT[i]) / 0.6) * Math.PI) : 1;
          const fitS = st.nat ? Math.min(W / st.nat[0], H / st.nat[1]) : sc;
          const w = (st.nat?.[0] ?? nw) * fitS, h = (st.nat?.[1] ?? nh) * fitS;
          // in-image motion (a living organ never sits frozen): breathe, heartbeat, 3D turn, sway, light sweep
          const m = st.motion ?? [];
          const lt = t - stT[i];
          const breathe = m.includes("breathe") ? 1 + 0.022 * Math.sin(lt * 1.7) : 1;
          const beatPh = (lt * 1.15) % 1; // ~69 bpm: two quick bumps (lub-dub) then rest
          const beat = m.includes("beat") ? 1 + 0.045 * Math.exp(-(((beatPh - 0.08) / 0.05) ** 2)) + 0.025 * Math.exp(-(((beatPh - 0.26) / 0.05) ** 2)) : 1;
          const turn = m.includes("turn") ? `perspective(1400px) rotateY(${Math.sin(lt * 0.9) * 14}deg)` : "";
          const sway = m.includes("sway") ? `rotate(${Math.sin(lt * 1.1) * 2.2}deg)` : "";
          const sweepX = ((lt * 0.45) % 1.6) - 0.3; // light band position (0..1 across the image), with a pause
          return (
            <div key={i} style={{ position: "absolute", left: (W - w) / 2, top: (H - h) / 2, width: w, height: h, opacity: op,
              transform: `${turn} ${sway} scale(${shrink * pop * breathe * beat})` }}>
              <Img src={staticFile(st.src)} style={{ width: w, height: h, display: "block",
                filter: `drop-shadow(0 24px 40px rgba(0,0,0,.55)) drop-shadow(0 0 40px rgba(${toneRgb(st.tone)},${st.tone ? 0.35 : 0.2}))` }} />
              {m.includes("sweep") && (
                // the light band is masked by the image itself, so it only ever touches the organ, never the background
                <div style={{ position: "absolute", inset: 0, mixBlendMode: "screen",
                  background: `linear-gradient(105deg, transparent ${(sweepX - 0.12) * 100}%, rgba(255,255,255,.55) ${sweepX * 100}%, transparent ${(sweepX + 0.12) * 100}%)`,
                  WebkitMaskImage: `url(${staticFile(st.src)})`, maskImage: `url(${staticFile(st.src)})`, WebkitMaskSize: "100% 100%", maskSize: "100% 100%" }} />
              )}
            </div>
          );
        })}
        {/* signals travelling along paths over the image (nerve impulse, a route): bright head + fading tail */}
        {(el.traces ?? []).map((tr, k) => {
          const t0 = abs(tr);
          if (t < t0) return null;
          const pts = tr.points.map(([x, y]) => [ox + x * sc, oy + y * sc]);
          const segs = pts.slice(1).map((p, j) => Math.hypot(p[0] - pts[j][0], p[1] - pts[j][1]));
          const total = segs.reduce((a, b) => a + b, 0);
          const at = (d: number) => {
            let rest = Math.max(0, Math.min(total, d));
            for (let j = 0; j < segs.length; j++) {
              if (rest <= segs[j]) { const f = segs[j] ? rest / segs[j] : 0; return [pts[j][0] + (pts[j + 1][0] - pts[j][0]) * f, pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f]; }
              rest -= segs[j];
            }
            return pts[pts.length - 1];
          };
          const dur = tr.dur ?? 1.4, every = tr.every ?? 2.2, col = toneCol(tr.tone);
          const path = "M " + pts.map((p) => p.join(" ")).join(" L ");
          return (
            <svg key={`tr${k}`} width={W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
              <path d={path} fill="none" stroke={col} strokeOpacity={0.22} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 6px ${col})` }} />
              {Array.from({ length: tr.count ?? 1 }).map((_, n) => {
                const lt = t - t0 - n * (every / (tr.count ?? 1));
                if (lt < 0) return null;
                const ph = (lt % every) / dur;
                if (ph > 1) return null;
                const head = Easing.inOut(Easing.quad)(ph) * total;
                return (
                  <g key={n}>
                    {/* comet: bright head, a long glowing tail behind it (24 dots over ~16% of the path) */}
                    {Array.from({ length: 24 }).map((__, q) => {
                      const [x, y] = at(head - q * total * 0.007);
                      return <circle key={q} cx={x} cy={y} r={q === 0 ? 16 : Math.max(3, 13 - q * 0.45)} fill={q === 0 ? "#fff" : col}
                        opacity={(1 - q / 24) * Math.sin(Math.min(1, ph * 1.15) * Math.PI)}
                        style={q < 3 ? { filter: `drop-shadow(0 0 18px ${col}) drop-shadow(0 0 6px #fff)` } : undefined} />;
                    })}
                  </g>
                );
              })}
            </svg>
          );
        })}
        {/* glowing regions */}
        {regs.map((r, i) => {
          if (t < r.t0) return null;
          const live = r === liveReg;
          const k = interpolate(t, [r.t0, r.t0 + 0.4], [0, 1], clamp) * (live ? 1 : 0.25);
          const R = r.r * sc;
          const cx = ox + r.x * sc, cy = oy + r.y * sc;
          return (
            <div key={i} style={{ position: "absolute", left: cx - R, top: cy - R, width: R * 2, height: R * 2, borderRadius: "50%", opacity: k * (0.75 + 0.25 * Math.sin((t - r.t0) * 5)),
              background: `radial-gradient(circle, rgba(${toneRgb(r.tone)},.75) 0%, rgba(${toneRgb(r.tone)},.35) 45%, transparent 70%)`, mixBlendMode: "screen" }} />
          );
        })}
        {/* chemical messengers crossing the live region (e.g. at a synapse) */}
        {liveReg?.dots && Array.from({ length: liveReg.dots }).map((_, i) => {
          const R = liveReg.r * sc * 0.8;
          const cx = ox + liveReg.x * sc, cy = oy + liveReg.y * sc;
          const p = (((t - liveReg.t0) * (0.35 + rnd(i) * 0.25) + rnd(i + 7)) % 1);
          const x = cx - R + p * 2 * R, y = cy + (rnd(i + 3) - 0.5) * R * 0.9 + Math.sin((t - liveReg.t0) * 3 + i) * 6;
          return <div key={`d${i}`} style={{ position: "absolute", left: x - 8, top: y - 8, width: 16, height: 16, borderRadius: 8, background: "#fff",
            boxShadow: `0 0 14px 4px ${toneCol(liveReg.tone)}`, opacity: Math.sin(p * Math.PI) * interpolate(t, [liveReg.t0, liveReg.t0 + 0.4], [0, 1], clamp) }} />;
        })}
        {liveReg?.label && (() => {
          const k = spring({ frame: frame - Math.round((liveReg.t0 + 0.2) * fps), fps, config: { damping: 12, stiffness: 170 } });
          const cx = ox + liveReg.x * sc, cy = oy + liveReg.y * sc;
          // big regions (most of the image) → label pinned at the top so it never meets the stage pill at the bottom
          const big = liveReg.r * sc > H * 0.4;
          const above = big || cy - liveReg.r * sc - 30 > 40;
          const top = big ? 0 : above ? cy - liveReg.r * sc * 0.7 : cy + liveReg.r * sc * 0.7;
          return (
            <div style={{ position: "absolute", left: big ? W / 2 : Math.max(150, Math.min(W - 150, cx)), top,
              transform: `translate(-50%, ${above && !big ? "-100%" : "0"}) scale(${k})`, padding: "10px 24px", borderRadius: 999, background: "rgba(11,18,32,.88)",
              border: `3px solid ${toneCol(liveReg.tone)}`, font: `800 38px ${T.font}`, color: T.text, whiteSpace: "nowrap", boxShadow: `0 0 30px rgba(${toneRgb(liveReg.tone)},.45)`,
              ...(liveReg.sub ? { borderRadius: 22, textAlign: "center" as const } : {}) }}>
              {liveReg.label}
              {liveReg.sub && <div style={{ font: `700 28px ${T.mono}`, color: toneCol(liveReg.tone), marginTop: 4 }}>{liveReg.sub}</div>}
            </div>
          );
        })()}
        {/* ethanol through the vessel */}
        {el.flow && t > abs(el.flow) && Array.from({ length: 16 }).map((_, i) => {
          const t0 = abs(el.flow!);
          const p = (((t - t0) / 2.6 + i / 16) % 1);
          if (t - t0 < (i / 16) * 2.6) return null;
          const y = oy + ih * (0.36 + rnd(i) * 0.3 + 0.05 * Math.sin((t - t0) * 2 + i));
          const x = ox + iw * (0.05 + p * 0.9);
          const r = 12 + rnd(i + 5) * 9;
          return <div key={i} style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%",
            background: "radial-gradient(circle, #FDE68A, #F59E0B 60%, rgba(245,158,11,0))", boxShadow: "0 0 24px #F59E0B", opacity: Math.sin(p * Math.PI) }} />;
        })}
        {curStage?.label && pill > 0.01 && (
          <div style={{ position: "absolute", left: "50%", bottom: -6, transform: `translateX(-50%) scale(${pill})`, padding: "10px 26px", borderRadius: 999,
            background: "rgba(11,18,32,.88)", border: `3px solid ${toneCol(curStage.tone)}`, font: `800 40px ${T.font}`, color: toneCol(curStage.tone), whiteSpace: "nowrap",
            boxShadow: `0 0 30px rgba(${toneRgb(curStage.tone)},.4)` }}>{curStage.label}</div>
        )}
      </div>

      {q && (() => {
        const t0 = abs(q);
        const step = q.step ?? 1.4;
        const gone = Math.max(0, Math.floor((t - t0) / step));
        const inK = ((t - t0) % step) / step;
        return (
          <div style={{ position: "relative", width: W, height: qH }}>
            {Array.from({ length: q.count }).map((_, i) => {
              if (t < t0 - 0.3 || i < gone - 0) { /* already processed */ }
              const idx = i - gone; // position in the line (0 = next in)
              if (idx < 0 || idx > 5) return null;
              const entering = idx === 0 && t > t0;
              const ent = entering ? interpolate(inK, [0.55, 1], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) }) : 0;
              const shift = idx === 0 ? 0 : interpolate(inK, [0.55, 1], [0, 1], clamp) * (t > t0 ? 1 : 0);
              const pos = idx - shift;
              const pop = spring({ frame: frame - Math.round((t0 - 0.4 + i * 0.12) * fps), fps, config: { damping: 12, stiffness: 160 } });
              return (
                <Img key={i} src={staticFile("sharab-peene-se-kya-hota-hai/whiskey-glass.png")} style={{ position: "absolute", left: W / 2 - 70 + (pos - 2) * 165, top: 20 - ent * 260, height: 150,
                  opacity: Math.min(1, pop * 1.5) * (1 - ent), transform: `scale(${(0.6 + 0.4 * pop) * (1 - ent * 0.5)})`,
                  filter: idx === 0 ? `drop-shadow(0 0 22px rgba(${T.accentRgb},.8))` : "drop-shadow(0 10px 18px rgba(0,0,0,.5)) saturate(.7)" }} />
              );
            })}
          </div>
        );
      })()}

      {insets.length > 0 && (
        <div style={{ position: "relative", width: W, height: insetH }}>
          {insets.map((x, i) => {
            const k = interpolate(t, [x.t0, x.t0 + 0.5], [0, 1], clamp);
            const out = insets[i + 1] ? interpolate(t, [insets[i + 1].t0, insets[i + 1].t0 + 0.5], [1, 0], clamp) : 1;
            if (k <= 0 || out <= 0) return null;
            return (
              <Img key={i} src={staticFile(x.src)} style={{ position: "absolute", left: "50%", top: 0, height: insetH, transform: `translateX(-50%) translateY(${(1 - k) * 40}px)`, opacity: k * out,
                WebkitMaskImage: "linear-gradient(to bottom, #000 75%, transparent 100%)", maskImage: "linear-gradient(to bottom, #000 75%, transparent 100%)" }} />
            );
          })}
        </div>
      )}
    </div>
  );
};
