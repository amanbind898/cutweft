import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Sentence } from "../types";
import { theme } from "../theme";
import { SAFE } from "./SafeArea";

/** YouTube's bottom UI starts at y = 1536; the caption's last line ends just above it and grows upward. */
const SAFE_BOTTOM = 1650; // lowered 14 Nov 2026 (owner) to give visuals more room

/** A word written in CAPS in `text` (e.g. "REDIS", "10 LAKH" → "LAKH") is the line's keyword. */
const isKey = (w: string) => {
  const letters = w.replace(/[^A-Za-z]/g, "");
  return letters.length >= 2 && letters === letters.toUpperCase();
};

/**
 * Burned-in caption of the current sentence.
 * - "words" (default): karaoke — the whole line shows (dimmed), each word lights up and pops as it's
 *   (approximately) spoken, white with a dark outline; the CAPS keyword turns accent and stays a little bigger. Word times are estimated from character length across the
 *   voice clip (no word timestamps from the TTS), so they lead slightly rather than lag.
 * - "line": the whole line at once in a dark box.
 */
export const Caption: React.FC<{ sentences: Sentence[]; mode?: "pop" | "words" | "line"; safe?: boolean }> = ({ sentences, mode = "pop", safe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const s = sentences.find((x) => t >= x.start && t < x.start + x.dur + 0.15);
  if (!s) return null;
  const p = spring({ frame: frame - Math.round(s.start * fps), fps, config: { damping: 12, stiffness: 200 } });
  const words = s.text.split(" ");
  const wrap: React.CSSProperties = { position: "absolute", left: safe ? SAFE.left : 60, right: safe ? SAFE.right : 60, bottom: 1920 - SAFE_BOTTOM, textAlign: "center", transformOrigin: "50% 100%" };

  if (mode === "line") {
    const size = s.text.length > 40 ? 46 : 52;
    return (
      <div data-caption style={{ ...wrap, opacity: Math.min(1, p * 1.5), transform: `scale(${0.92 + 0.08 * p})` }}>
        <span style={{ font: `800 ${size}px/1.42 ${theme.font}`, background: "rgba(2,6,23,.82)", color: "#fff", padding: "8px 18px", borderRadius: 14, WebkitBoxDecorationBreak: "clone", boxDecorationBreak: "clone" }}>
          {words.map((w, i) => (
            <React.Fragment key={i}>
              {i > 0 && " "}
              {isKey(w) ? <span style={{ color: theme.captionKey }}>{w}</span> : w}
            </React.Fragment>
          ))}
        </span>
      </div>
    );
  }

  if (mode === "pop") {
    // whole line at once (our captions summarise the voice, so no fake word timing); keyword gets a second, later pop
    const k = spring({ frame: frame - Math.round((s.start + 0.12) * fps), fps, config: { damping: 8, stiffness: 220, mass: 0.6 } });
    const size = s.text.length > 40 ? 56 : 64;
    return (
      <div data-caption style={{ ...wrap, opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * 26}px) scale(${0.88 + 0.12 * p})` }}>
        <div style={{ font: `900 ${size}px/1.28 ${theme.font}`, letterSpacing: -1 }}>
          {words.map((w, i) => {
            const key = isKey(w);
            return (
              <span key={i} style={{
                display: "inline-block", margin: "0 0.2em",
                transform: key ? `scale(${0.85 + 0.15 * k})` : undefined,
                // light palettes (brand ads): dark text with a white outline; dark palettes: white text, dark outline
                color: key ? theme.captionKey : theme.mode === "light" ? theme.text : "#fff",
                WebkitTextStroke: theme.mode === "light" ? "8px #fff" : "7px rgba(2,6,23,.92)", paintOrder: "stroke fill",
                textShadow: theme.mode === "light" ? "0 6px 16px rgba(15,23,42,.12)" : "0 6px 18px rgba(0,0,0,.55)",
              }}>{w}</span>
            );
          })}
        </div>
      </div>
    );
  }

  // karaoke — word reveal times: spread over ~85% of the clip, weighted by length (+1 so short words still get time)
  const weights = words.map((w) => w.length + 1);
  const total = weights.reduce((a, b) => a + b, 0);
  let acc = 0;
  const startsAt = weights.map((w) => {
    const at = s.start + (acc / total) * s.dur * 0.85;
    acc += w;
    return at;
  });
  const size = s.text.length > 40 ? 56 : 64;
  return (
    <div data-caption style={wrap}>
      <div style={{ font: `900 ${size}px/1.28 ${theme.font}`, letterSpacing: -1 }}>
        {words.map((w, i) => {
          const q = spring({ frame: frame - Math.round(startsAt[i] * fps), fps, config: { damping: 11, stiffness: 260, mass: 0.6 } });
          const key = isKey(w);
          const spoken = t >= startsAt[i];
          const current = spoken && (i === words.length - 1 || t < startsAt[i + 1]);
          return (
            <span key={i} style={{
              display: "inline-block",
              margin: "0 0.2em",
              // karaoke: whole line visible (stays centred), unspoken words dimmed, the spoken one pops
              opacity: spoken ? 1 : 0.38,
              transform: `scale(${current ? 1 + 0.12 * (1 - q) : 1})`, // pop only while being spoken, so neighbours never collide
              color: key && spoken ? theme.captionKey : "#fff",
              WebkitTextStroke: "7px rgba(2,6,23,.92)",
              paintOrder: "stroke fill",
              textShadow: "0 6px 18px rgba(0,0,0,.55)",
            }}>{w}</span>
          );
        })}
      </div>
    </div>
  );
};
