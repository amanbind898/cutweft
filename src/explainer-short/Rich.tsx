import React from 'react';
import {theme} from './theme';
import type {RichText} from './types';

type Seg = {text: string; accent: boolean};

export const parseRich = (t: RichText): Seg[] => {
  const segs: Seg[] = [];
  const re = /\[\[(.*?)\]\]/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(t))) {
    if (m.index > last) segs.push({text: t.slice(last, m.index), accent: false});
    segs.push({text: m[1], accent: true});
    last = m.index + m[0].length;
  }
  if (last < t.length) segs.push({text: t.slice(last), accent: false});
  return segs;
};

/** Renders RichText; `chars` limits visible characters (typewriter). */
export const Rich: React.FC<{text: RichText; chars?: number; accentColor?: string}> = ({
  text,
  chars,
  accentColor = theme.accent,
}) => {
  let budget = chars ?? Infinity;
  return (
    <>
      {parseRich(text).map((s, i) => {
        if (budget <= 0) return null;
        const shown = s.text.slice(0, Math.max(0, budget));
        budget -= s.text.length;
        return (
          <span key={i} style={s.accent ? {color: accentColor} : undefined}>
            {shown}
          </span>
        );
      })}
    </>
  );
};
