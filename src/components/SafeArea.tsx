import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";

/**
 * Content frame on 1080×1920.
 * - Sides 120: tall phones (20:9, e.g. 2412×1080) show Shorts filled to the screen height, which crops ~110px off
 *   EACH side of the video (owner saw "What gets hit" lose its W, 14 Nov 2026). Keep text/UI inside x 120…960.
 *   Full-bleed worlds (`upiStory`, `xrayBody`) may run to the edges, but nothing important sits in the outer 120px.
 * - Top 140 (the old 250 wasted space). Bottom: captions are bottom-anchored at 1650, so the body ends at 1490.
 * → content box x 120…960, y 140…1490 (840 × 1350).
 */
export const SAFE = { top: 140, bottom: 430, left: 120, right: 120 } as const;
export const SAFE_BOX = { x: SAFE.left, y: SAFE.top, w: 1080 - SAFE.left - SAFE.right, h: 1920 - SAFE.top - SAFE.bottom } as const;

/** Thumbnail frame: 100px side gutter (tall phones crop the sides), y 140…1370 — YouTube still lays the title over the bottom of a Shorts card. */
export const THUMB_SAFE = { top: SAFE.top, bottom: SAFE.bottom, left: 100, right: 100 } as const;

/** Wrap scene content in this: children lay out inside the 1000 × 1230 content box (as a flex column). */
export const SafeArea: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div data-safe style={{ position: "absolute", left: SAFE.left, top: SAFE.top, width: SAFE_BOX.w, height: SAFE_BOX.h, display: "flex", flexDirection: "column", ...style }}>
    {children}
  </div>
);

/** Studio-only overlay: red = covered by YouTube UI. Turn on with the `safeGuides` prop. Never render it into an upload. */
export const SafeGuides: React.FC = () => {
  const zone: React.CSSProperties = { position: "absolute", background: "rgba(244,63,94,.28)", font: `700 26px ${theme.mono}`, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" };
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 99 }}>
      <div style={{ ...zone, left: 0, right: 0, top: 0, height: SAFE.top }}>status bar · search</div>
      <div style={{ ...zone, left: 0, right: 0, bottom: 0, height: SAFE.bottom }}>captions · channel · sound</div>
      <div style={{ ...zone, right: 0, top: SAFE.top, bottom: SAFE.bottom, width: SAFE.right, writingMode: "vertical-rl" }}>like · comment · share</div>
      <div style={{ ...zone, left: 0, top: SAFE.top, bottom: SAFE.bottom, width: SAFE.left }} />
      <div style={{ position: "absolute", left: SAFE.left, top: SAFE.top, width: SAFE_BOX.w, height: SAFE_BOX.h, outline: "3px dashed #22D3EE" }} />
    </AbsoluteFill>
  );
};

/**
 * Progress bar pinned to the very top edge (top: 0, full width) — YouTube's own red scrubber sits at the bottom,
 * so ours never fights it. `total` = video length in seconds.
 */
export const ProgressBar: React.FC<{ total: number; height?: number; color?: string; at?: "top" | "bottom" }> = ({ total, height = 12, color = theme.accent, at = "bottom" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = Math.min(1, frame / fps / total);
  return (
    <div style={{ position: "absolute", [at]: 0, left: 0, right: 0, height, background: "rgba(255,255,255,.08)", zIndex: 50 }}>
      <div style={{ height: "100%", width: `${p * 100}%`, background: color, boxShadow: `0 0 18px ${color}` }} />
    </div>
  );
};
