import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type PredictEl = Extract<El, { kind: "predict" }>;

/**
 * Phone keyboard predicting the next word (the running example for language-model topics):
 * the prompt types into the text field, the suggestion strip shows candidate words with their probability,
 * then the top one lights up and drops into the sentence.
 */
export const Predict: React.FC<{ el: PredictEl; at: number }> = ({ el, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps - at;
  const typeEnd = 0.9;
  const pickAt = el.pick ?? 2.2;
  const typed = Math.round(interpolate(t, [0, typeEnd], [0, el.prompt.length], clamp));
  const picked = t >= pickAt;
  const drop = spring({ frame: Math.round((t - pickAt) * fps), fps, config: { damping: 11, stiffness: 180 } });
  const caret = Math.floor(t * 2.5) % 2 === 0;
  const best = el.options[0];
  return (
    <div style={{ width: 880, maxWidth: "100%", borderRadius: 40, padding: 26, background: "#111827", border: `3px solid ${T.line}`, boxShadow: "0 30px 70px rgba(0,0,0,.5)", position: "relative" }}>
      {el.note && <div style={{ position: "absolute", top: -18, right: 30, font: `700 26px ${T.label}`, color: T.bg, background: T.warn, padding: "2px 14px", borderRadius: 8, letterSpacing: 2, textTransform: "uppercase" }}>{el.note}</div>}
      {/* text field */}
      <div style={{ minHeight: 110, borderRadius: 26, background: "#1F2937", padding: "22px 28px", font: `700 46px ${T.font}`, color: T.text, lineHeight: 1.25 }}>
        {el.prompt.slice(0, typed)}
        {picked && <span style={{ color: T.accent, display: "inline-block", transform: `translateY(${(1 - drop) * 70}px)`, opacity: Math.min(1, drop * 2) }}>&nbsp;{best.word}</span>}
        {caret && <span style={{ color: T.accent }}>|</span>}
      </div>
      {/* suggestion strip */}
      <div style={{ display: "flex", gap: 16, marginTop: 22 }}>
        {el.options.map((o, i) => {
          const k = spring({ frame: Math.round((t - typeEnd - 0.15 - i * 0.18) * fps), fps, config: { damping: 12, stiffness: 190 } });
          const win = i === 0 && picked;
          const bar = interpolate(t, [typeEnd + 0.3 + i * 0.18, typeEnd + 0.9 + i * 0.18], [0, o.p], { ...clamp, easing: Easing.out(Easing.cubic) });
          return (
            <div key={o.word} style={{ flex: 1, borderRadius: 22, padding: "16px 10px 14px", textAlign: "center", opacity: Math.min(1, k * 2) * (picked && !win ? 0.45 : 1),
              transform: `translateY(${(1 - k) * 30}px) scale(${win ? 1 + 0.08 * Math.max(0, 1 - (t - pickAt) * 3) : 1})`,
              background: win ? `rgba(${T.accentRgb},.18)` : "#1F2937", border: `3px solid ${win ? T.accent : "transparent"}`, boxShadow: win ? `0 0 30px rgba(${T.accentRgb},.45)` : "none" }}>
              <div style={{ font: `800 40px ${T.font}`, color: win ? T.accent : T.text }}>{o.word}</div>
              <div style={{ height: 10, borderRadius: 5, background: "rgba(255,255,255,.08)", margin: "12px 14px 6px" }}>
                <div style={{ height: "100%", width: `${bar}%`, borderRadius: 5, background: i === 0 ? T.accent : T.muted }} />
              </div>
              <div style={{ font: `700 28px ${T.mono}`, color: T.sub }}>{Math.round(bar)}%</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
