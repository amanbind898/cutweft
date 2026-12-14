import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";
import { loadFont as loadMarker } from "@remotion/google-fonts/PermanentMarker";

export const TITLE_FONT = loadBebas().fontFamily; // fallback: '@remotion/google-fonts/Anton'
export const TAG_FONT = loadMarker().fontFamily;

export const SAFE = { left: 120, right: 960, top: 140, bottom: 1490 };

// Colours sampled from the reference
export const WORLDS = {
  teal: { base: "#10858b", edge: "#0e6c6f" },
  mustard: { base: "#daad2a", edge: "#b4861a" },
  blue: { base: "#427aa3", edge: "#2d5b7e" },
  micro: { base: "#99551c", edge: "#451d07" },
  darkSlate: { base: "#0f172a", edge: "#020617" },
} as const;
export type World = keyof typeof WORLDS;

// Line-2 gradients and their meanings (see SKILL.md §3)
export const GRAD = {
  gold: ["#FFE9A8", "#F2B33D"], // myth / food / surprise fact
  pink: ["#FFC2DD", "#F0559A"], // the condition / emotional key fact
  violet: ["#E6D4FF", "#A47BFF"], // spread / scale
  cyan: ["#E4FDFF", "#4FD6F0"], // body / immune / science
  green: ["#E9FFD0", "#7ED957"], // nutrition / health / certified
  peri: ["#E3E9FF", "#7C93FF"], // look-alike / microbe
  red: ["#FFAAAA", "#EF4444"], // danger / scam / failure
} as const;
export type Grad = keyof typeof GRAD;

export const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
