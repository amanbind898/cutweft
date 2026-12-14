import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

export const TITLE_FONT = loadBebas().fontFamily;
export const MONO_FONT = loadMono().fontFamily;
export const BODY_FONT = loadInter().fontFamily;

export const SAFE = {
  left: 120,
  right: 960,
  top: 140,
  bottom: 1490,
  w: 840,
  h: 1350,
} as const;

export const COLORS = {
  bgDark: "#090D16",
  cardBg: "rgba(15, 23, 42, 0.85)",
  cardBorder: "rgba(148, 163, 184, 0.22)",
  hazardRed: "#EF4444",
  hazardRedBg: "rgba(239, 68, 68, 0.15)",
  hazardRedBorder: "rgba(239, 68, 68, 0.5)",
  safetyGreen: "#10B981",
  safetyGreenBg: "rgba(16, 185, 129, 0.15)",
  safetyGreenBorder: "rgba(16, 185, 129, 0.5)",
  laserCyan: "#06B6D4",
  laserCyanBg: "rgba(6, 182, 212, 0.15)",
  laserCyanBorder: "rgba(6, 182, 212, 0.4)",
  warningAmber: "#F59E0B",
  highlightYellow: "#FACC15",
  highlightYellowBg: "rgba(250, 204, 21, 0.92)",
  textMain: "#FFFFFF",
  textMuted: "#94A3B8",
} as const;

export const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
