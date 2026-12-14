import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type UrlBarEl = Extract<El, { kind: "urlBar" }>;
const TAIL = 30; // characters of the long URL that fit in the bar (40px mono)

/**
 * A browser address bar (the real artifact for link topics): the long URL types in, the bar strains as it overflows,
 * then at `shrink` the long text squeezes out and the short link pops in (accent) with a badge ("7 chars").
 */
export const UrlBar: React.FC<{ el: UrlBarEl; at: number }> = ({ el, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps - at;
  const shrinkAt = el.shrink ?? 1.4;
  const typed = Math.round(interpolate(t, [0, shrinkAt * 0.7], [0, el.long.length], clamp));
  const squeeze = interpolate(t, [shrinkAt, shrinkAt + 0.3], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const pop = spring({ frame: Math.round((t - shrinkAt - 0.25) * fps), fps, config: { damping: 9, stiffness: 190 } });
  const caret = Math.floor(t * 2.5) % 2 === 0 && t < shrinkAt;
  // the bar visibly overflows while the long URL types (that's the problem), then snaps back
  const strain = interpolate(t, [shrinkAt * 0.4, shrinkAt * 0.7], [0, 1], clamp) * (1 - squeeze);
  const isLight = T.mode === "light";
  return (
    <div style={{ position: "relative", width: el.width ?? 880, maxWidth: "100%", height: 150, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: "100%", height: 104, borderRadius: 52, background: isLight ? "#FFFFFF" : "#1F2937", border: `3px solid ${pop > 0.5 ? T.ok : isLight ? "#CBD5E1" : T.line}`,
        boxShadow: pop > 0.5 ? `0 0 40px rgba(74,222,128,.35)` : isLight ? "0 18px 45px rgba(15,23,42,.10), inset 0 1px 0 #fff" : "0 20px 50px rgba(0,0,0,.45)", display: "flex", alignItems: "center", gap: 18, padding: "0 30px",
        overflow: "hidden", transform: `scale(${1 + strain * 0.03 * Math.sin(t * 40)})` }}>
        <svg width="38" height="38" viewBox="0 0 24 24" style={{ flex: "none" }}>
          <path d="M6 10V8a6 6 0 1 1 12 0v2h1v12H5V10h1zm2 0h8V8a4 4 0 1 0-8 0v2z" fill={T.ok} />
        </svg>
        <div style={{ position: "relative", flex: 1, height: 60, overflow: "hidden" }}>
          {/* long URL, typing; once it overflows only the newest characters show (it scrolls, like a real address bar) */}
          <div style={{ position: "absolute", left: 0, top: 4, font: `600 40px ${T.mono}`, color: T.sub, whiteSpace: "nowrap",
            opacity: 1 - squeeze, transform: `scaleX(${1 - squeeze * 0.9})`, transformOrigin: "left center" }}>
            {typed > TAIL ? "…" + el.long.slice(typed - TAIL, typed) : el.long.slice(0, typed)}{caret ? "|" : ""}
          </div>
          {pop > 0 && (
            <div style={{ position: "absolute", left: 0, top: 0, font: `800 48px ${T.mono}`, color: T.text, whiteSpace: "nowrap", opacity: Math.min(1, pop * 2), transform: `scale(${0.6 + 0.4 * pop})`, transformOrigin: "left center" }}>
              {el.short.includes("/") ? (
                <>{el.short.split("/")[0]}/<span style={{ color: T.accent }}>{el.short.split("/").slice(1).join("/")}</span></>
              ) : el.short.includes(".") ? (
                <><span style={{ color: T.accent }}>{el.short.split(".")[0]}</span>.{el.short.split(".").slice(1).join(".")}</>
              ) : (
                <span style={{ color: T.accent }}>{el.short}</span>
              )}
            </div>
          )}
        </div>
      </div>
      {el.badge && pop > 0 && (
        <div style={{ position: "absolute", right: 20, top: -14, font: `700 30px ${T.label}`, color: "#0F172A", background: T.ok, padding: "4px 16px", borderRadius: 10, letterSpacing: 2,
          boxShadow: "0 6px 16px rgba(74,222,128,.4)", transform: `scale(${pop}) rotate(4deg)` }}>{el.badge}</div>
      )}
    </div>
  );
};
