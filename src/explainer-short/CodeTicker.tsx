import React from 'react';
import {interpolate} from 'remotion';
import {theme} from './theme';
import {plain} from './anim';
import {Rich} from './Rich';
import type {CodeClear, CodeLine} from './types';

/**
 * Code overlay at the top of the frame (outside the camera).
 * Newest line types out, bold, with a blue bar on the left; older lines dim. Max 3 visible.
 */
export const CodeTicker: React.FC<{items: (CodeLine | CodeClear)[]; frame: number; fps: number; top?: number}> = ({
  items,
  frame,
  fps,
  top = 230,
}) => {
  const now = frame / fps;
  const sorted = [...items].sort((a, b) => a.t - b.t).filter((i) => i.t <= now);
  let lines: CodeLine[] = [];
  let clearAt = -1;
  for (const it of sorted) {
    if ('clear' in it) {
      lines = [];
      clearAt = it.t;
    } else lines.push(it);
  }
  const visible = lines.slice(-3);
  // fade the old block out briefly after a clear
  const clearFade = clearAt >= 0 ? interpolate(now - clearAt, [0, 0.25], [0, 1], {extrapolateRight: 'clamp'}) : 1;
  return (
    <div style={{position: 'absolute', left: 110, right: 80, top, opacity: clearFade}}>
      {visible.map((l, i) => {
        const current = i === visible.length - 1;
        const chars = Math.floor((now - l.t) * (l.cps ?? 30));
        const typingDone = chars >= plain(l.text).length;
        return (
          <div key={l.t} style={{position: 'relative', marginBottom: 10}}>
            {current ? (
              <div style={{position: 'absolute', left: -26, top: 4, bottom: 4, width: 3, background: theme.accent, borderRadius: 2}} />
            ) : null}
            <div
              style={{
                fontFamily: theme.mono,
                fontSize: 30,
                lineHeight: 1.35,
                whiteSpace: 'pre-wrap',
                color: current ? theme.fg : theme.fgDim,
                fontWeight: current ? 600 : 400,
              }}
            >
              <Rich text={l.text} chars={current ? chars : undefined} accentColor={current ? theme.accent : 'rgba(122,167,255,0.5)'} />
              {current && !typingDone ? <span style={{color: theme.accent}}>▍</span> : null}
            </div>
          </div>
        );
      })}
    </div>
  );
};
