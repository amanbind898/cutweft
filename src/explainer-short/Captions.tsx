import React from 'react';
import {interpolate} from 'remotion';
import {theme} from './theme';
import type {VideoScript} from './types';

/**
 * Minimal burned-in captions for the dotted explainer.
 * - Text = each sentence's `text` from the ShortDef (Roman Hinglish, one CAPS keyword).
 * - Timing = script.timing (from `npm run voice` / placeholder), so captions follow the real voice.
 * - Rendered OUTSIDE the camera stage: camera zooms/pans never move or scale them.
 * - Pinned to the very bottom, centred, max width 840 (x 120…960; tall phones crop the outer ~110 px).
 * - A word containing 2+ capitals ("PUSH", "Array.PROTOTYPE") is the keyword: accent blue, bolder.
 */
export const Captions: React.FC<{script: VideoScript; frame: number; fps: number}> = ({script, frame, fps}) => {
  const cfg = script.captions;
  const timing = script.timing;
  if (!cfg || !timing) return null;
  const now = frame / fps;

  // Flatten text + times in order. If a scene/line count doesn't match timing, skip the missing ones.
  const lines: {text: string; start: number; end: number}[] = [];
  cfg.source.scenes.forEach((scene, si) => {
    scene.sentences.forEach((s, li) => {
      const t = timing.scenes[si]?.sentences[li];
      if (t && s.text) lines.push({text: s.text, start: t.start, end: t.start + t.dur});
    });
  });
  // Hold each line a little past its audio, but never into the next line (no flicker, no overlap).
  for (let i = 0; i < lines.length; i++) {
    const next = lines[i + 1]?.start ?? Infinity;
    lines[i].end = Math.min(lines[i].end + 0.35, next - 0.02);
  }

  const cur = lines.find((l) => now >= l.start - 0.05 && now < l.end);
  const bottom = cfg.bottom ?? 56;
  const size = cfg.size ?? 40;

  const scrim = cfg.scrim === false ? null : (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: bottom + size * 2.6 + 60,
        // same colour as the flat stage background: invisible over empty space, only softens dots passing behind the text
        background: `linear-gradient(to bottom, transparent 0%, ${theme.bgMid}cc 55%, ${theme.bgMid} 100%)`,
        pointerEvents: 'none',
      }}
    />
  );
  if (!cur) return scrim;

  const fade = interpolate(now, [cur.start - 0.05, cur.start + 0.12, cur.end - 0.12, cur.end], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const words = cur.text.split(/\s+/);

  return (
    <>
      {scrim}
      <div
        style={{
          position: 'absolute',
          left: 120,
          right: 120,
          bottom,
          display: 'flex',
          justifyContent: 'center',
          opacity: fade,
          transform: `translateY(${(1 - fade) * 8}px)`,
        }}
      >
        <div
          style={{
            maxWidth: 840,
            textAlign: 'center',
            fontFamily: theme.sans,
            fontWeight: 600,
            fontSize: size,
            lineHeight: 1.25,
            letterSpacing: -0.2,
            color: theme.fg,
            textShadow: '0 2px 10px rgba(0,0,0,0.85), 0 0 2px rgba(0,0,0,0.9)',
          }}
        >
          {words.map((w, i) => {
            const key = /[A-Z]{2,}/.test(w);
            return (
              <span key={i} style={key ? {color: theme.accent, fontWeight: 700} : undefined}>
                {w}
                {i < words.length - 1 ? ' ' : ''}
              </span>
            );
          })}
        </div>
      </div>
    </>
  );
};
