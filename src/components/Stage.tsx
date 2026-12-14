import React from "react";
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ArchTime, El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type StageEl = Extract<El, { kind: "stage" }>;

/**
 * An illustrated scene built from LAYERS: a `plate` (background art, cover-fit, slow camera push, faded edges) +
 * `actors` (transparent character PNGs) that walk/slide in, swap images on a timeline (mood changes), breathe/bob,
 * and can say something (`bubble`). Positions are in stage px: `x` = actor centre (0…1080), `y` = feet from the top.
 */
export const Stage: React.FC<{ el: StageEl; at: number; starts: number[] }> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const abs = (x: ArchTime | undefined) => (x ? (x.s !== undefined ? starts[x.s] ?? at : at) + x.at : at);
  const H = el.height ?? 800;
  const lt = t - at;
  const appear = interpolate(t, [at - 0.1, at + 0.4], [0, 1], clamp);
  const push = 1.04 + 0.05 * Math.min(1, lt / 10); // slow camera push
  const FADE = "linear-gradient(to bottom, transparent 0%, #000 7%, #000 90%, transparent 100%)";

  return (
    <div data-bleed style={{ position: "relative", width: 1080, height: H, flex: "none", overflow: "hidden", opacity: appear, WebkitMaskImage: FADE, maskImage: FADE }}>
      {el.plate && (
        <Img src={staticFile(el.plate)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: el.platePos ?? "50% 50%",
          transform: `scale(${push})`, filter: el.dimPlate ? `brightness(${1 - el.dimPlate})` : undefined }} />
      )}
      {el.actors.map((a, i) => {
        const t0 = abs(a);
        const enter = spring({ frame: frame - Math.round(t0 * fps), fps, config: { damping: 15, stiffness: 110, mass: 0.9 } });
        if (enter <= 0.001) return null;
        const dir = a.from === "left" ? -1 : a.from === "right" ? 1 : 0;
        const dx = dir * (1 - enter) * 700;
        const dy = a.from === "bottom" ? (1 - enter) * 300 : 0;
        // walking bob while entering, gentle breathing after
        const walking = dir !== 0 && enter < 0.97;
        const bob = walking ? -Math.abs(Math.sin((t - t0) * 9)) * 14 : 0;
        const breathe = 1 + 0.012 * Math.sin((t - t0) * 2.1 + i);
        // image timeline (mood / pose changes)
        const states = [{ src: a.src, t0: -1e9 }, ...(a.states ?? []).map((s) => ({ src: s.src, t0: abs(s) }))];
        const cur = states.filter((s) => t >= s.t0).pop()!;
        const swapF = cur.t0 > 0 ? Math.min(90, frame - Math.round(cur.t0 * fps)) : 90; // never spring over a huge frame range
        const swap = spring({ frame: swapF, fps, config: { damping: 10, stiffness: 200 } });
        const pop = cur.t0 > 0 ? 1 + 0.06 * Math.sin(Math.min(1, swap) * Math.PI) : 1;
        const b = a.bubble;
        const bk = b ? spring({ frame: frame - Math.round(abs(b) * fps), fps, config: { damping: 11, stiffness: 190 } }) : 0;
        return (
          <div key={i} style={{ position: "absolute", left: a.x + dx, top: a.y + dy + bob, transform: "translate(-50%, -100%)", zIndex: a.z ?? i + 1 }}>
            <Img src={staticFile(cur.src)} style={{ height: a.h, display: "block", transformOrigin: "50% 100%",
              transform: `scaleX(${a.flip ? -1 : 1}) scale(${breathe * pop})`, filter: "drop-shadow(0 18px 22px rgba(0,0,0,.45))" }} />
            {b && bk > 0.01 && (
              <div style={{ position: "absolute", left: "50%", top: -14, transform: `translate(-50%, -100%) scale(${bk})`, transformOrigin: "50% 100%", whiteSpace: "nowrap",
                padding: "12px 26px", borderRadius: 26, background: "#fff", border: `5px solid ${b.tone === "danger" ? T.danger : b.tone === "ok" ? T.ok : T.accent}`,
                font: `900 44px ${T.font}`, color: "#0F172A", boxShadow: "0 14px 28px rgba(0,0,0,.35)" }}>
                {b.text}
                <div style={{ position: "absolute", left: "50%", bottom: -22, transform: "translateX(-50%)", borderLeft: "16px solid transparent", borderRight: "16px solid transparent",
                  borderTop: `22px solid ${b.tone === "danger" ? T.danger : b.tone === "ok" ? T.ok : T.accent}` }} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
