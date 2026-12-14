import React from "react";
import { Audio, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import { Short } from "../types";

type Props = { data: Short; voice: boolean; sfx: boolean; music: boolean; musicVolume: number; sfxVolume: number };

/** Voice (per-line clips or one file), auto-placed SFX, and music that ducks under the voice. */
export const AudioLayer: React.FC<Props> = ({ data, voice, sfx, music, musicVolume, sfxVolume }) => {
  const { fps } = useVideoConfig();
  const f = (s: number) => Math.max(0, Math.round(s * fps));
  const lines = data.scenes.flatMap((s) => s.sentences);
  const perLine = lines.every((l) => l.file);

  // SFX cue list derived from the content, so it re-times itself automatically.
  // One sound per real change, matched to what happens on screen (see .agents/skills/new-short — "Sound").
  const cues: { at: number; src: string; vol: number }[] = [];
  const cue = (at: number, src: string, vol: number) => cues.push({ at, src: `audio/sfx/${src}`, vol });
  data.scenes.forEach((sc, i) => {
    const starts = sc.sentences.map((x) => x.start);
    const abs = (x: { s?: number; at: number }, base: number) => (x.s !== undefined ? starts[x.s] ?? base : base) + x.at;
    if (i > 0) cue(sc.start - 0.28, "whoosh.mp3", 0.38);
    sc.elements.forEach((el) => {
      const at = starts[el.s] + (el.delay ?? 0);
      switch (el.kind) {
        case "stamp":
          cue(at - 1.15, "riser.wav", 0.3);
          cue(at + 0.25, "impact.wav", 0.85);
          break;
        case "title":
          cue(at, "impact.wav", 0.55);
          break;
        case "code":
          cue(at + 0.05, "typing.wav", 0.4);
          break;
        case "person":
          cue(at, "shutter.wav", 0.55);
          break;
        case "image":
          if (el.slide) cue(at, "whoosh.mp3", 0.45);
          else if (el.fit !== "contain") cue(at, "shutter.wav", 0.55);
          break;
        case "warn":
          cue(at + 0.05, "alert.wav", 0.4);
          break;
        case "counter": {
          const dur = el.dur ?? 1.2;
          for (let k = 0; k < 10; k++) cue(at + (dur * k) / 10, "tick.wav", 0.22);
          if (el.danger) cue(at + dur - 0.2, "drop.wav", 0.55);
          break;
        }
        case "stack":
          break;
        case "box":
          if (el.tone === "ok") cue(at + 0.05, "ding.mp3", 0.3);
          break;
        case "body3d":
          if (el.xrayAt) cue(abs(el.xrayAt, at), "whoosh.mp3", 0.5);
          (el.focus ?? []).forEach((f) => cue(abs(f, at), "whoosh.mp3", 0.35));
          (el.damage ?? []).forEach((d) => cue(abs(d, at) + 0.1, "impact.wav", 0.35));
          break;
        case "galaxy":
          cue(at + 0.2, "whoosh.mp3", 0.5);
          break;
        case "marketSplit":
          cue(at, "whoosh.mp3", 0.4);
          break;
        case "valuationTwist":
          cue(at, "whoosh.mp3", 0.35);
          cue(at + 1.2, "ding.mp3", 0.45);
          break;
        case "fundamentalRule":
          cue(at, "whoosh.mp3", 0.35);
          cue(at + 1.4, "impact.wav", 0.4);
          break;
        case "secFiling":
          if (el.stampAt) cue(abs(el.stampAt, at), "impact.wav", 0.65);
          break;
        case "ipoRace":
          cue(at, "whoosh.mp3", 0.35);
          cue(at + 2.4, "ding.mp3", 0.45);
          break;
        case "lineChart":
          cue(at, "whoosh.mp3", 0.35);
          cue(at + 1.5, "drop.wav", 0.45);
          break;
        case "consoleDashboard25D":
          cue(at, "whoosh.mp3", 0.35);
          if (el.clockChangeAt) cue(abs(el.clockChangeAt, at), "tick.wav", 0.45);
          if (el.shakeAt) cue(abs(el.shakeAt, at), "impact.wav", 0.72);
          if (el.xrayAt) cue(abs(el.xrayAt, at), "whoosh.mp3", 0.45);
          if (el.unlockAt) cue(abs(el.unlockAt, at), "ding.mp3", 0.65);
          break;
        case "cdnPushPixi":
          cue(at, "whoosh.mp3", 0.35);
          if (el.crashAt) cue(abs(el.crashAt, at), "ding.mp3", 0.45);
          break;
        case "keyVault3D":
          cue(at + 0.2, "whoosh.mp3", 0.45);
          if (el.verifyAt) cue(abs(el.verifyAt, at), "ding.mp3", 0.5);
          break;
        case "midnightDropSvg": {
          const dropT = el.dropAt ? abs(el.dropAt, at) : at + 1.1;
          cue(dropT, "ding.mp3", 0.6);
          cue(dropT + 0.95, "impact.wav", 0.65);
          break;
        }
        case "drmOutro": {
          cue(at, "ding.mp3", 0.5);
          break;
        }
        case "ipoHookWorld":
          if (el.mode === "hook" && el.alertAt) cue(abs(el.alertAt, at), "alert.wav", 0.45);
          if (el.mode === "outro" && el.tipAt) cue(abs(el.tipAt, at) + 0.85, "ding.mp3", 0.45);
          break;
        case "ipoScale":
          if (el.anthropicAt) cue(abs(el.anthropicAt, at), "whoosh.mp3", 0.42);
          if (el.badgeAt) cue(abs(el.badgeAt, at), "impact.wav", 0.65);
          break;
        case "capitalFlowMap":
          if (el.backersAt) cue(abs(el.backersAt, at), "whoosh.mp3", 0.35);
          if (el.appsAt) cue(abs(el.appsAt, at), "ding.mp3", 0.35);
          break;
        case "bubblePop3D":
          cue(at + 0.15, "whoosh.mp3", 0.35);
          if (el.popAt) cue(abs(el.popAt, at), "impact.wav", 0.78);
          if (el.paytmAt) cue(abs(el.paytmAt, at) + 0.35, "alert.wav", 0.42);
          break;
        case "chinaCrashViz":
          if (el.crashAt) cue(abs(el.crashAt, at) + 0.4, "drop.wav", 0.52);
          if (el.wipeoutAt) cue(abs(el.wipeoutAt, at), "impact.wav", 0.55);
          break;
        case "particles":
        case "locketPendant":
        case "anionSimulation":
        case "pollutionSim":
          cue(at, "whoosh.mp3", 0.35);
          break;
        case "helix":
          cue(at, "whoosh.mp3", 0.4);
          if (el.breakAt !== undefined) cue(at + el.breakAt, "impact.wav", 0.7);
          break;
        case "predict":
          cue(at, "typing.wav", 0.35);
          break;
        case "urlBar":
          cue(at, "typing.wav", 0.35);
          break;
        case "xrayBody":
          if (el.xrayAt) cue(abs(el.xrayAt, at), "riser.wav", 0.25);
          (el.focus ?? []).forEach((f) => cue(abs(f, at), "whoosh.mp3", 0.35));
          if (el.flowAt) cue(abs(el.flowAt, at), "drop.wav", 0.4);
          if (el.pourAt) cue(abs(el.pourAt, at) + 0.2, "drop.wav", 0.45);
          break;
        case "stage":
          el.actors.forEach((a) => { if (a.from) cue(abs(a, at), "whoosh.mp3", 0.3); });
          break;
        case "coachMap":
          (el.free ?? []).forEach((f) => cue(abs(f, at), "ding.mp3", 0.35));
          (el.people ?? []).forEach((p) => { if (p.moveTo && p.moveAt) cue(abs(p.moveAt, at), "whoosh.mp3", 0.35); });
          break;
        case "pnrCard":
          el.rows.forEach((r) => r.status.slice(1).forEach((st) => cue(abs(st, at), st.tone === "danger" ? "alert.wav" : "ding.mp3", 0.35)));
          if (el.stamp) cue(abs(el.stamp, at) + 0.05, "impact.wav", 0.6);
          break;
        case "quotaQueues":
          cue(abs(el.freeAt, at), "whoosh.mp3", 0.35);
          if (el.resultAt) cue(abs(el.resultAt, at), "ding.mp3", 0.4);
          break;
        case "berthGrid":
          break;
        case "stream":
          if (el.tracers) cue(abs(el.tracers, at), "drop.wav", 0.4);
          break;
        case "sqlTables":
          el.tables.forEach((tb) => cue(abs(tb.at ?? { at: 0 }, at), "typing.wav", 0.28));
          break;
        case "screen":
          el.shots.forEach((sh, k) => {
            if (k > 0) cue(abs(sh, at), "whoosh.mp3", 0.22);
            if (sh.click) cue(abs(sh, at) + 1.35, "tick.wav", 0.45);
          });
          break;
        case "dataCard":
          el.cards.forEach((c) => { if (c.from !== undefined && c.to !== undefined && c.from !== c.to) cue(abs(c, at) + (c.delay ?? 0.6), "tick.wav", 0.35); });
          break;
        case "flowMap":
          el.steps.forEach((st, k) => {
            const t0 = abs(st, at);
            if (k > 0 && (st.edges ?? []).length) cue(t0, "whoosh.mp3", 0.28);
            if (st.card?.type === "balance") cue(t0 + (st.card.delay ?? 0.7), "tick.wav", 0.4);
            if (st.card?.type === "lookup") cue(t0 + 0.9, "ding.mp3", 0.3);
          });
          break;
        case "organ":
          el.stages.forEach((st, k) => { if (k > 0 && st.tone === "danger") cue(abs(st, at), "alert.wav", 0.35); });
          (el.regions ?? []).forEach((r) => cue(abs(r, at), r.tone === "danger" ? "alert.wav" : "ding.mp3", 0.25));
          if (el.queue) cue(abs(el.queue, at), "tick.wav", 0.35);
          break;
        case "upiStory":
          if (el.scanAt) cue(abs(el.scanAt, at) + 0.35, "whoosh.mp3", 0.3);
          if (el.payAt) cue(abs(el.payAt, at), "tick.wav", 0.5);
          if (el.dingAt || el.end) cue(el.dingAt ? abs(el.dingAt, at) : at + 0.3, "ding.mp3", 0.55);
          if (el.freezeAt) cue(abs(el.freezeAt, at) + 1.35, "impact.wav", 0.5);
          if (el.zoomAt) cue(abs(el.zoomAt, at), "whoosh.mp3", 0.5);
          break;
        case "upiPhone":
          el.screens.forEach((sc) => {
            if (sc.screen === "success") cue(abs(sc, at) + 0.15, "ding.mp3", 0.45);
            if (sc.screen === "pin") cue(abs(sc, at) + 0.3, "typing.wav", 0.3);
          });
          break;
        case "netSettle":
          if (el.ledgerAt) cue(abs(el.ledgerAt, at), "typing.wav", 0.3);
          if (el.amountsAt) cue(abs(el.amountsAt, at), "tick.wav", 0.4);
          if (el.netAt) cue(abs(el.netAt, at) + 0.5, "impact.wav", 0.5);
          break;
        case "logos":
          if (el.vs) cue(abs({ s: el.items[1]?.s, at: (el.items[1]?.at ?? 0.25) - 0.1 }, at), "impact.wav", 0.4);
          break;
        case "eventLoop":
          el.steps.forEach((st) => {
            if (st.click) cue(abs(st, at), "tick.wav", 0.55);
            if (st.dialog) cue(abs(st, at), "impact.wav", 0.5);
          });
          break;
        case "loopCycle":
          cue(at, "whoosh.mp3", 0.4);
          break;
        case "hoistStage":
          // sparse: a whoosh as the scanner sweeps, an impact on errors; console lines and reads stay silent
          el.steps.forEach((st) => {
            if (st.phase === "scan" && st.scan) cue(abs(st, at), "whoosh.mp3", 0.35);
            if (st.error) cue(abs(st, at), "impact.wav", 0.55);
          });
          break;
        case "browser":
          (el.stages ?? []).forEach((st) => {
            const t0 = abs(st, at);
            if (st.stage === "js") cue(t0 + 0.6, "tick.wav", 0.6);
          });
          if (el.engine) cue(abs(el.engine, at), "whoosh.mp3", 0.5);
          if (el.jit) cue(abs(el.jit, at), "typing.wav", 0.35);
          break;
        case "arch":
          el.nodes.forEach((n) => {
            (n.state ?? []).forEach((st) => {
              const src = st.tone === "down" ? "glitch.wav" : st.tone === "hot" ? "alert.wav" : "ding.mp3";
              cue(abs(st, at), src, st.tone === "ok" ? 0.25 : 0.35);
            });
          });
          break;
        default:
          break;
      }
    });
  });
  // restraint: identical sounds closer than 0.12 s collapse into one (e.g. several nodes going green together)
  cues.sort((a, b) => a.at - b.at);
  const kept = cues.filter((c, i) => !cues.slice(0, i).some((p) => p.src === c.src && c.at - p.at < 0.12 && p.src !== "audio/sfx/tick.wav"));

  // music ducks to 35% while any line is spoken
  const duck = (frame: number) => {
    const t = frame / fps;
    const near = lines.some((l) => t > l.start - 0.15 && t < l.start + l.dur + 0.25);
    return near ? 0.35 : 1;
  };

  return (
    <>
      {voice && perLine && lines.map((l, i) => (
        <Sequence
          key={`v${i}`}
          from={f(l.start)}
          name={`voice ${i + 1}`}
          style={{
            translate: "-4px 0px"
          }}
        >
          <Audio src={staticFile(l.file!)} volume={0.85} />
        </Sequence>
      ))}
      {voice && !perLine && data.audio.voice && <Audio src={staticFile(data.audio.voice)} volume={0.85} />}
      {sfx && kept.map((c, i) => {
        // Micro-pitch variation only for repeated clicks/pops; keep musical & cinematic cues at true pitch
        const canVary = c.src.includes("pop") || c.src.includes("tick");
        const rate = canVary ? 0.97 + ((i * 19) % 7) / 100 : 1.0;
        return (
          <Sequence key={`s${i}`} from={f(c.at)} durationInFrames={f(1.5)} name={c.src}>
            <Audio src={staticFile(c.src)} volume={c.vol * 0.75 * sfxVolume} playbackRate={rate} />
          </Sequence>
        );
      })}
      {music && data.audio.music && (
        <Audio src={staticFile(data.audio.music)} loop volume={(fr) => musicVolume * 0.6 * interpolate(duck(fr), [0, 1], [0, 1])} />
      )}
    </>
  );
};
