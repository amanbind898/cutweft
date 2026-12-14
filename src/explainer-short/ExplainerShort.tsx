import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {theme, STAGE} from './theme';
import {FollowChip, TopHeader} from '../components/Chrome';
import {resolveKeys, bez, prog, sp, type Resolved} from './anim';
import {AstTree, Background, BytecodeBlock, ByteStream, CpuChip, Cylinder, Container, Editor, Lane, Label, Link, Logo, OutroCard, Caret, Dot, ParticleSphere, Screenshot, StageCard, TokenStream, laneSlot} from './primitives';
import {Phone} from './Phone';
import {CodeTicker} from './CodeTicker';
import {Captions} from './Captions';
import {Rich} from './Rich';
import {STUDIO} from '../studio.config';
import type {Entity, LaneEntity, Message, VideoScript} from './types';

const LAYER: Record<Entity['kind'], number> = {
  container: 0,
  lane: 1,
  stageCard: 1,
  link: 2,
  caret: 3,
  cylinder: 4,
  sphere: 4,
  phone: 4,
  logo: 4,
  screenshot: 4,
  editor: 4,
  chip: 4,
  tree: 4,
  tokens: 4,
  bytecode: 4,
  byteStream: 4,
  outro: 5,
  label: 6,
};

/** Main composition: one continuous stage driven by a VideoScript. */
export const ExplainerShort: React.FC<{script: VideoScript; transparent?: boolean}> = ({script, transparent = false}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const now = frame / fps;

  const byId = new Map(script.entities.map((e) => [e.id, e]));
  const res = new Map<string, Resolved>();
  for (const e of script.entities) res.set(e.id, resolveKeys(e.keys, frame, fps));

  // ---- flashes (explicit + implicit on message consumption)
  const flashes = [...(script.flashes ?? [])];
  for (const m of script.messages ?? []) {
    if (m.consumeAt !== undefined && m.consumeTo) flashes.push({t: m.consumeAt + (m.travel ?? 0.7), target: m.consumeTo});
  }
  const flashOf = (id: string) =>
    flashes
      .filter((f) => f.target === id && now >= f.t && now < f.t + 0.8)
      .reduce((acc, f) => Math.max(acc, 1 - (now - f.t) / 0.8), 0);

  // ---- camera (slow, smooth spring chain)
  const cam = (() => {
    const keys = [...(script.camera ?? [{t: 0, x: STAGE.width / 2, y: STAGE.height / 2, zoom: 1}])].sort((a, b) => a.t - b.t);
    let {x, y, zoom} = keys[0];
    for (let i = 1; i < keys.length; i++) {
      const p = sp(frame, fps, keys[i].t, {damping: 26, stiffness: 60, mass: 1});
      x += (keys[i].x - keys[i - 1].x) * p;
      y += (keys[i].y - keys[i - 1].y) * p;
      zoom += (keys[i].zoom - keys[i - 1].zoom) * p;
    }
    return {x, y, zoom};
  })();

  // ---- message slot assignment (auto = next free slot per lane, in time order)
  const msgs = [...(script.messages ?? [])].sort((a, b) => a.t - b.t);
  const counters = new Map<string, number>();
  const slotted = msgs.map((m) => {
    const slot = m.slot ?? counters.get(m.lane) ?? 0;
    counters.set(m.lane, Math.max(counters.get(m.lane) ?? 0, slot + 1));
    return {...m, slot};
  });

  const renderEntity = (e: Entity) => {
    const r = res.get(e.id)!;
    if (r.opacity <= 0.001) return null;
    const flash = flashOf(e.id);
    switch (e.kind) {
      case 'sphere':
        return <ParticleSphere key={e.id} r={r} frame={frame} fps={fps} size={e.size} points={e.points} glyph={e.glyph} label={r.text ?? e.label} flash={flash} seed={e.id.length} />;
      case 'cylinder':
        return <Cylinder key={e.id} r={r} size={e.size} label={r.text ?? e.label} flash={flash} />;
      case 'container':
        return <Container key={e.id} r={r} label={e.label} tag={r.text ?? e.tag} caption={e.caption} />;
      case 'lane':
        return <Lane key={e.id} r={r} index={e.index} label={r.text ?? e.label} spacing={e.spacing} />;
      case 'label':
        return <Label key={e.id} r={r} text={r.text ?? e.text} font={e.font} size={e.size} />;
      case 'phone':
        return <Phone key={e.id} e={e} r={r} frame={frame} fps={fps} />;
      case 'logo':
        return <Logo key={e.id} r={r} src={e.src} size={e.size} label={r.text ?? e.label} framed={e.framed} flash={flash} />;
      case 'screenshot':
        return <Screenshot key={e.id} e={e} r={r} />;
      case 'editor':
        return <Editor key={e.id} e={e} r={r} frame={frame} fps={fps} />;
      case 'chip':
        return <CpuChip key={e.id} e={e} r={r} flash={flash} />;
      case 'tree':
        return <AstTree key={e.id} e={e} r={r} />;
      case 'tokens':
        return <TokenStream key={e.id} e={e} r={r} frame={frame} fps={fps} startSec={e.keys[0]?.t ?? 0} />;
      case 'stageCard':
        return <StageCard key={e.id} e={e} r={r} />;
      case 'bytecode':
        return <BytecodeBlock key={e.id} e={e} r={r} frame={frame} fps={fps} />;
      case 'byteStream':
        return <ByteStream key={e.id} e={e} r={r} frame={frame} fps={fps} />;
      case 'outro':
        return <OutroCard key={e.id} e={e} r={r} frame={frame} fps={fps} />;
      case 'link': {
        const a = res.get(e.from),
          b = res.get(e.to);
        return a && b ? <Link key={e.id} a={a} b={b} r={r} /> : null;
      }
      case 'caret': {
        const lane = byId.get(e.lane) as LaneEntity | undefined;
        const lr = res.get(e.lane);
        if (!lane || !lr) return null;
        const p = laneSlot(lr, r.x, lane.index !== undefined, lane.spacing);
        return <Caret key={e.id} x={p.x} y={lr.y + (lr.h || 64) / 2 + 8} opacity={r.opacity * lr.opacity} />;
      }
    }
  };

  const renderMessage = (m: Message & {slot: number}, i: number) => {
    if (now < m.t) return null;
    const lane = byId.get(m.lane);
    const lr = res.get(m.lane);
    const src = res.get(m.from);
    if (!lane || !lr || !src) return null;
    const travel = m.travel ?? 0.7;
    const target =
      lane.kind === 'lane' ? laneSlot(lr, m.slot, lane.index !== undefined, lane.spacing) : {x: lr.x, y: lr.y};
    let pos = target;
    let size = 8;
    let opacity = 1;
    const trail: {x: number; y: number}[] = [];

    const pIn = prog(frame, fps, m.t, m.t + travel);
    const path = (p: number) => bez(src, {x: (src.x + target.x) / 2, y: Math.min(src.y, target.y) - 90}, target, p);
    if (pIn < 1) {
      pos = path(pIn);
      for (let k = 1; k <= 3; k++) trail.push(path(Math.max(0, prog(frame - k * 2, fps, m.t, m.t + travel))));
    }
    // newest-is-brightest: arrival pulse, then settle dimmer when a newer dot arrives in the same lane
    const arrive = m.t + travel;
    const pulse = interpolate(now - arrive, [0, 0.5], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    const newer = slotted.some((o) => o !== m && o.lane === m.lane && o.t > m.t && now >= o.t + (o.travel ?? 0.7));
    size = 8 + pulse * 6 + (newer ? 0 : 2);
    opacity = newer ? 0.6 : 1;

    if (m.consumeAt !== undefined && now >= m.consumeAt) {
      const dst = m.consumeTo ? res.get(m.consumeTo) : undefined;
      const pOut = prog(frame, fps, m.consumeAt, m.consumeAt + travel);
      if (pOut >= 1) return null;
      if (dst) pos = bez(target, {x: (target.x + dst.x) / 2, y: Math.min(target.y, dst.y) - 60}, dst, pOut);
      opacity = 1;
      size = 9 * (1 - pOut * 0.6);
    }
    if (m.until !== undefined) {
      opacity *= interpolate(now, [m.until, m.until + 0.3], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      if (now > m.until + 0.3) return null;
    }
    opacity *= lr.opacity;
    const tagEnd = m.tagUntil ?? (m.consumeAt !== undefined ? m.consumeAt + travel : Infinity);
    const showTag = m.tag && now < tagEnd;
    const tagFade = Number.isFinite(tagEnd)
      ? interpolate(now, [m.t, m.t + 0.2, Math.max(m.t + 0.21, tagEnd - 0.2), Math.max(m.t + 0.22, tagEnd)], [0, 1, 1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : interpolate(now, [m.t, m.t + 0.2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    return (
      <React.Fragment key={`m${i}`}>
        {trail.map((t, k) => (
          <Dot key={k} x={t.x} y={t.y} size={size * (0.7 - k * 0.15)} opacity={opacity * (0.45 - k * 0.12)} accent={m.accent} />
        ))}
        <Dot x={pos.x} y={pos.y} size={size} opacity={opacity} accent={m.accent} />
        {showTag ? (
          <div
            style={{
              position: 'absolute',
              left: pos.x,
              top: pos.y - 44,
              transform: 'translateX(-50%)',
              fontFamily: theme.mono,
              fontSize: 24,
              color: theme.fg,
              whiteSpace: 'pre',
              opacity: opacity * tagFade,
            }}
          >
            <Rich text={m.tag!} />
          </div>
        ) : null}
      </React.Fragment>
    );
  };

  const ordered = [...script.entities].sort((a, b) => LAYER[a.kind] - LAYER[b.kind]);
  const f = (s: number) => Math.max(0, Math.round(s * fps));

  // ---- Voice clips (from timing.json) + music ducking
  const voiceLines = (script.timing?.scenes ?? []).flatMap((s) => s.sentences).filter((l) => l.file);
  const duck = (fr: number) => {
    const sec = fr / fps;
    const near = voiceLines.some((l) => sec > l.start - 0.15 && sec < l.start + l.dur + 0.25);
    return near ? 0.35 : 1;
  };

  // ---- Auto-derived SFX cues (same 0.12s restraint rule as AudioLayer.tsx)
  const autoCues: { t: number; src: string; volume: number }[] = [];
  if (script.autoSfx ?? true) {
    (script.camera ?? []).forEach((c, i) => {
      if (i > 0) autoCues.push({ t: c.t, src: 'audio/sfx/whoosh.mp3', volume: 0.28 });
    });
    (script.messages ?? []).forEach((m) => {
      autoCues.push({ t: m.t, src: 'audio/sfx/tick.wav', volume: 0.22 });
    });
    (script.code ?? []).forEach((c) => {
      if (!('clear' in c)) autoCues.push({ t: c.t + 0.05, src: 'audio/sfx/typing.wav', volume: 0.25 });
    });
    script.entities.forEach((e) => {
      if (e.kind === 'editor') {
        (e.actions ?? []).forEach((a) => {
          if (a.type === 'run') autoCues.push({ t: a.t, src: a.error ? 'audio/sfx/alert.wav' : 'audio/sfx/ding.mp3', volume: 0.38 });
        });
      }
    });
    (script.flashes ?? []).forEach((fl) => {
      autoCues.push({ t: fl.t, src: 'audio/sfx/tick.wav', volume: 0.22 });
    });
  }
  const allSfx = [...autoCues, ...(script.sfx ?? []).map((s) => ({ t: s.t, src: s.src, volume: s.volume ?? 0.4 }))]
    .filter((s) => s.t >= 0 && s.t < script.duration)
    .sort((a, b) => a.t - b.t);
  const keptSfx = allSfx.filter(
    (c, i) => !allSfx.slice(0, i).some((p) => p.src === c.src && c.t - p.t < 0.12 && p.src !== 'audio/sfx/tick.wav')
  );

  return (
    <AbsoluteFill style={{background: transparent ? 'transparent' : theme.bgMid, overflow: 'hidden'}}>
      {!transparent && <Background frame={frame} width={width} height={height} />}
      {/* camera stage */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: STAGE.width,
          height: STAGE.height,
          transformOrigin: '0 0',
          transform: `translate(${width / 2}px, ${height / 2}px) scale(${cam.zoom}) translate(${-cam.x}px, ${-cam.y}px)`,
        }}
      >
        {ordered.filter((e) => LAYER[e.kind] < 6).map(renderEntity)}
        {slotted.map(renderMessage)}
        {ordered.filter((e) => LAYER[e.kind] >= 6).map(renderEntity)}
      </div>
      {/* overlays (not affected by camera) */}
      <CodeTicker items={script.code ?? []} frame={frame} fps={fps} />
      {(script.titles ?? []).map((t, i) => {
        const o = interpolate(now, [t.t, t.t + 0.4, t.until - 0.4, t.until], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        if (o <= 0) return null;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: t.y ?? 300,
              textAlign: 'center',
              fontFamily: theme.sans,
              fontWeight: 600,
              fontSize: 68,
              letterSpacing: 0,
              color: theme.fg,
              opacity: o,
              transform: `translateY(${(1 - o) * 12}px)`,
            }}
          >
            {t.text}
          </div>
        );
      })}
      {/* captions: very bottom, outside the camera */}
      <Captions script={script} frame={frame} fps={fps} />
      {!script.meta?.hideHeader && script.meta ? (
        <TopHeader
          handle={script.meta.handle ?? STUDIO.handle}
          category={script.meta.category}
          accentColor={theme.accent}
        />
      ) : null}
      {script.meta?.followChip !== false && <FollowChip total={script.duration} at="bottom" />}
      {voiceLines.map((l, i) => (
        <Sequence key={`v${i}`} from={f(l.start)} name={`voice ${i + 1}`}>
          <Audio src={staticFile(l.file!)} volume={0.85} />
        </Sequence>
      ))}
      {!voiceLines.length && script.voiceover ? <Audio src={staticFile(script.voiceover)} volume={0.85} /> : null}
      {script.music ? (
        <Audio src={staticFile(script.music)} loop volume={(fr) => 0.3 * duck(fr)} />
      ) : null}
      {keptSfx.map((s, i) => {
        const canVary = s.src.includes('pop') || s.src.includes('tick');
        const rate = canVary ? 0.97 + ((i * 19) % 7) / 100 : 1.0;
        return (
          <Sequence key={`s${i}`} from={f(s.t)} durationInFrames={f(1.5)} name={s.src}>
            <Audio src={staticFile(s.src)} volume={s.volume * 0.75} playbackRate={rate} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

/** Helper for Root.tsx registration. */
export const explainerShortMeta = (script: VideoScript) => ({
  fps: script.fps ?? 30,
  width: STAGE.width,
  height: STAGE.height,
  durationInFrames: Math.ceil(script.duration * (script.fps ?? 30)),
});
