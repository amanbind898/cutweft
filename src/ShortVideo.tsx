import { AbsoluteFill, continueRender, delayRender } from "remotion";
import React, { useEffect, useState } from "react";
import { z } from "zod";
import { Chrome, FollowChip } from "./components/Chrome";
import { Caption } from "./components/Caption";
import { CutOverlays, SceneView } from "./components/SceneView";
import { planEdit } from "./edit";
import { LightLeaks, Vignette } from "./components/Texture";
import { AudioLayer } from "./components/AudioLayer";
import { SafeGuides } from "./components/SafeArea";
import { TabletopVideo } from "./tabletop/TabletopVideo";
import { InvestigativeVideo } from "./investigative/InvestigativeVideo";
import { shorts } from "./data";
import { applyPalette } from "./theme";

export const schema = z.object({
  /** Which entry in src/data/index.ts to render */
  short: z.string(),
  voice: z.boolean(),
  sfx: z.boolean(),
  music: z.boolean(),
  captions: z.boolean(),
  musicVolume: z.number().min(0).max(1),
  sfxVolume: z.number().min(0).max(1),
  /** set by `npm run check`: logs where the scene body ends vs the caption, for overlap checks */
  layoutProbe: z.boolean().optional(),
  /** Studio only: shade the areas YouTube's UI covers */
  safeGuides: z.boolean().optional(),
});
export type Props = z.infer<typeof schema>;

export const ShortVideo: React.FC<Props> = (p) => {
  const data = shorts[p.short];

  // Standalone Tabletop Explainer Video (no chrome grid, full-frame flatlay boards, top-left keyword titles)
  if (data.look?.style === "tabletop") {
    return (
      <TabletopVideo
        short={data}
        voice={p.voice}
        music={p.music}
        sfx={p.sfx}
        musicVolume={p.musicVolume}
        sfxVolume={p.sfxVolume}
      />
    );
  }

  // Standalone Investigative Explainer Video (Vox + Veritasium style)
  if (data.look?.style === "investigative") {
    return (
      <InvestigativeVideo
        short={data}
        voice={p.voice}
        music={p.music}
        sfx={p.sfx}
        musicVolume={p.musicVolume}
        sfxVolume={p.sfxVolume}
      />
    );
  }

  applyPalette(data.look?.palette ?? "cyan"); // before any child reads theme tokens
  const edit = planEdit(data);
  const chip = data.look?.followChip ?? true;
  const safe = data.look?.safe ?? false;
  const bar = data.look?.progress ?? "bottom";
  return (
    <AbsoluteFill>
      <Chrome handle={data.handle} total={data.total} background={edit.background} category={data.look?.category} />
      {data.scenes.map((s, i) => (
        <SceneView key={i} scene={s} first={i === 0} last={i === data.scenes.length - 1} edit={edit.scenes[i]} tagTop={chip && bar === "top" ? 92 : 62} safe={safe} />
      ))}
      <CutOverlays scenes={data.scenes} edits={edit.scenes} />
      {/* no progress bar (owner, 14 Nov 2026) — the Follow chip still slides along the bottom on its own */}
      {chip && <FollowChip total={data.total} at={bar} />}
      <Vignette />
      {p.captions && <Caption sentences={data.scenes.flatMap((s) => s.sentences)} mode={edit.captions} safe={safe} />}
      {p.safeGuides && <SafeGuides />}
      {p.layoutProbe && <LayoutProbe />}
      <AudioLayer data={data} voice={p.voice} sfx={p.sfx} music={p.music} musicVolume={p.musicVolume} sfxVolume={p.sfxVolume} />
    </AbsoluteFill>
  );
};

/** Logs `LAYOUT {"body":<px>,"caption":<px|null>}` — lowest edge of the scene's elements and top of the caption. */
const LayoutProbe: React.FC = () => {
  const [handle] = useState(() => delayRender("layout probe"));
  useEffect(() => {
    document.fonts.ready.then(() => requestAnimationFrame(() => {
      // full-bleed worlds (data-bleed) are allowed to reach the frame edges; headings count too (they get cropped first)
      const els = [...document.querySelectorAll("[data-els] > *, [data-heading]")].filter((e) => !e.querySelector("[data-bleed]")).map((e) => e.getBoundingClientRect()).filter((r) => r.height > 0);
      const cap = document.querySelector("[data-caption] > *")?.getBoundingClientRect();
      const scale = window.innerWidth / 1080; // renders may be scaled
      // text wider than its own box (e.g. a table cell spilling into the next column)
      const overflow = [...document.querySelectorAll("[data-els] *")].filter((e) => e.children.length === 0 && e.clientWidth > 0 && e.scrollWidth > e.clientWidth + 4).map((e) => (e.textContent ?? "").slice(0, 30));
      const body = els.length ? Math.round(Math.max(...els.map((r) => r.bottom)) / scale) : 0;
      const right = els.length ? Math.round(Math.max(...els.map((r) => r.right)) / scale) : 0;
      const top = els.length ? Math.round(Math.min(...els.map((r) => r.top)) / scale) : 0;
      const left = els.length ? Math.round(Math.min(...els.map((r) => r.left)) / scale) : 0;
      console.log("LAYOUT " + JSON.stringify({ body, right, left, top, caption: cap ? Math.round(cap.top / scale) : null, overflow }));
      continueRender(handle);
    }));
  }, [handle]);
  return null;
};
