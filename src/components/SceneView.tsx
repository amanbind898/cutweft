import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { Scene } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";
import { SceneEdit } from "../edit";
import { Element } from "./Elements";
import { SafeArea } from "./SafeArea";

const IN = { slide: 0.3, zoom: 0.35, whip: 0.24, wipe: 0.32, flash: 0.2, glitch: 0.26 } as const;
const OUT = 0.2;
const pinned = (el: Scene["elements"][number]) => el.kind === "sticker" && (el.place === "right" || el.place === "left");

/**
 * One scene: tag, heading, timed elements. Cuts in with its transition, exits matching the next scene's cut,
 * and the "camera" moves slowly across it with a small punch-in on every new line.
 */
export const SceneView: React.FC<{ scene: Scene; first: boolean; last: boolean; edit: SceneEdit; tagTop?: number; safe?: boolean }> = ({ scene, first, last, edit, tagTop = 62, safe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < scene.start - 0.01 || t >= scene.end) return null;

  // --- cut in ---
  const kind = edit.transition;
  const p = first ? 1 : interpolate(t, [scene.start, scene.start + IN[kind]], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  let inTransform = "";
  let inFilter = "";
  let clip: string | undefined;
  let opacity = 1;
  switch (kind) {
    case "slide": inTransform = `translateX(${(1 - p) * 140}px)`; opacity = p; break;
    case "zoom": inTransform = `scale(${1.35 - 0.35 * p})`; inFilter = `blur(${(1 - p) * 10}px)`; opacity = p; break;
    case "whip": inTransform = `translateX(${(1 - p) * 1080}px)`; inFilter = `blur(${(1 - p) * 26}px)`; break;
    case "wipe": clip = `inset(0 0 0 ${Math.max(0, 1080 - p * 1220)}px)`; break;
    case "flash": inTransform = `scale(${1.06 - 0.06 * p})`; break;
    case "glitch": {
      const k = 1 - p;
      inTransform = `translateX(${Math.sin(t * 95) * 18 * k}px)`;
      inFilter = k > 0.01 ? `drop-shadow(${8 * k}px 0 0 rgba(244,63,94,.85)) drop-shadow(${-8 * k}px 0 0 rgba(34,211,238,.85))` : "";
      opacity = t - scene.start < 0.06 ? 0.4 : 1;
      break;
    }
  }

  // --- cut out, matched to how the next scene comes in ---
  const q = last ? 0 : interpolate(t, [scene.end - OUT, scene.end], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  let outTransform = "";
  let outFilter = "";
  if (edit.next === "whip") { outTransform = `translateX(${-q * 1080}px)`; outFilter = `blur(${q * 26}px)`; }
  else if (edit.next === "zoom") { outTransform = `scale(${1 + q * 0.3})`; outFilter = `blur(${q * 8}px)`; opacity *= 1 - q; }
  else opacity *= 1 - q;

  // --- camera ---
  const k = interpolate(t, [scene.start, scene.end], [0, 1], clamp);
  let cam = "";
  if (edit.camera === "push") cam = `scale(${1 + 0.04 * k})`;
  else if (edit.camera === "pull") cam = `scale(${1.04 - 0.04 * k})`;
  else if (edit.camera === "drift") cam = `translateY(${-24 * k}px) scale(1.02)`;
  // punch-in on each new line (not the first): +2.5%, settles in ~0.4 s
  const punch = edit.camera === "still" ? 0 : scene.sentences.slice(1).reduce((acc, s) => acc + (t >= s.start ? 0.025 * Math.exp(-(t - s.start) * 7) : 0), 0);

  const center = scene.layout === "center";
  return (
    <AbsoluteFill style={{
      opacity, clipPath: clip,
      transform: `${inTransform} ${outTransform} ${cam} scale(${1 + punch})`,
      filter: [inFilter, outFilter].filter(Boolean).join(" ") || undefined,
      transformOrigin: "50% 45%",
    }}>
      {safe ? <SafeBody scene={scene} center={center} /> : <>
      {scene.tag && <div style={{ position: "absolute", top: tagTop, right: T.gutter, font: `700 ${T.type.tag}px ${T.label}`, color: T.bg, background: T.accent, padding: "6px 22px 4px", borderRadius: T.radius.s, letterSpacing: 2.5 }}>{scene.tag}</div>}
      {/* Heading and body share one column so a wrapping heading pushes the body down instead of overlapping it. */}
      <div style={{
        position: "absolute", left: T.gutter, right: T.gutter, top: scene.heading ? 200 : 300,
        display: "flex", flexDirection: "column",
        ...(center ? { bottom: 560, justifyContent: "center" } : {}),
      }}>
        {scene.heading && (() => {
          // a long heading next to a pinned sticker: smaller + keeps clear of it (short headings render as before)
          const pin = scene.elements.find(pinned);
          const crowded = !!pin && scene.heading.length > 14;
          const clear = crowded && pin.kind === "sticker" ? (pin.size ?? 200) * 0.85 : 0;
          return (
          <div style={{ minHeight: center ? undefined : 190, marginBottom: 40 }}>
            {scene.label && <div style={{ font: `700 36px ${T.mono}`, color: T.accent, letterSpacing: 4 }}>{scene.label}</div>}
            <div data-heading style={{ fontFamily: T.font, fontSize: crowded ? 84 : scene.heading.length > 18 ? 80 : 104, fontWeight: 800, letterSpacing: -3, lineHeight: 1.05, marginTop: 10, color: T.text, [pin?.kind === "sticker" && pin.place === "left" ? "paddingLeft" : "paddingRight"]: clear }}>{scene.heading}</div>
          </div>
          );
        })()}
        <div data-els style={{ display: "flex", flexDirection: "column", gap: 34, alignItems: center ? "center" : undefined, textAlign: center ? "center" : undefined }}>
          {scene.elements.map((el, i) => (pinned(el) ? null :
            <Element key={i} el={el} at={scene.sentences[el.s].start + (el.delay ?? 0)} starts={scene.sentences.map((x) => x.start)} />
          ))}
        </div>
      </div>
      {/* stickers pinned beside the heading live at scene level (element wrappers are transformed, which would re-anchor them) */}
      {scene.elements.map((el, i) => (!pinned(el) || el.kind !== "sticker" ? null :
        <div data-pin key={`pin${i}`} style={{ position: "absolute", top: scene.heading ? 130 : 250, [el.place === "left" ? "left" : "right"]: 40, zIndex: 2 }}>
          <Element el={{ ...el, place: "inline" }} at={scene.sentences[el.s].start + (el.delay ?? 0)} starts={scene.sentences.map((x) => x.start)} />
        </div>
      ))}
      </>}
    </AbsoluteFill>
  );
};

/**
 * Framed layout: everything inside the content box (1000 × 1230 at 40,140): heading → body.
 * Pinned stickers sit at the box's right edge beside the heading.
 */
const SafeBody: React.FC<{ scene: Scene; center: boolean }> = ({ scene, center }) => {
  const starts = scene.sentences.map((x) => x.start);
  const pin = scene.elements.find(pinned);
  const clear = pin && pin.kind === "sticker" ? (pin.size ?? 200) * 0.8 : 0;
  return (
    <SafeArea>
      {scene.tag && <div style={{ alignSelf: "flex-start", font: `700 ${T.type.tag}px ${T.label}`, color: T.bg, background: T.accent, padding: "4px 18px 2px", borderRadius: T.radius.s, letterSpacing: 2.5, textTransform: "uppercase" }}>{scene.tag}</div>}
      {scene.heading && (
        <div data-heading style={{ fontFamily: T.font, fontSize: scene.heading.length > 18 ? 60 : scene.heading.length > 14 ? T.type.headingLong : T.type.heading, fontWeight: 800, letterSpacing: -2, lineHeight: 1.05, marginTop: scene.tag ? 22 : 0, color: T.text, paddingRight: clear }}>
          {scene.label && <div style={{ font: `700 ${T.type.tag}px ${T.label}`, color: T.accent, letterSpacing: 4, marginBottom: 8 }}>{scene.label}</div>}
          {scene.heading}
        </div>
      )}
      <div data-els style={{ display: "flex", flexDirection: "column", gap: 30, marginTop: scene.heading ? 40 : 30,
        ...(center ? { flex: 1, justifyContent: "center", alignItems: "center", textAlign: "center" } : {}) }}>
        {scene.elements.map((el, i) => (pinned(el) ? null : <Element key={i} el={el} at={starts[el.s] + (el.delay ?? 0)} starts={starts} />))}
      </div>
      {scene.elements.map((el, i) => (!pinned(el) || el.kind !== "sticker" ? null :
        <div data-pin key={`pin${i}`} style={{ position: "absolute", top: scene.heading ? 40 : 0, [el.place === "left" ? "left" : "right"]: 0, zIndex: 2 }}>
          <Element el={{ ...el, place: "inline" }} at={starts[el.s] + (el.delay ?? 0)} starts={starts} />
        </div>
      ))}
    </SafeArea>
  );
};

/** Full-frame overlays that sell a cut (clean transitions without harsh beams). */
export const CutOverlays: React.FC<{ scenes: Scene[]; edits: SceneEdit[] }> = ({ scenes, edits }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <>
      {scenes.map((sc, i) => {
        if (i === 0) return null;
        const e = edits[i].transition;
        if (e === "flash") {
          const a = interpolate(t, [sc.start - 0.05, sc.start, sc.start + 0.2], [0, 0.4, 0], clamp);
          return a > 0 ? <AbsoluteFill key={i} style={{ background: "#fff", opacity: a }} /> : null;
        }
        return null;
      })}
    </>
  );
};
