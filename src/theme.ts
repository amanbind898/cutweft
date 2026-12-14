import { loadFont as loadDisplay } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadLabel } from "@remotion/google-fonts/Rajdhani";

/*
 * Channel design system — see DESIGN.md for the rules. Three typefaces, one job each:
 *   display  Montserrat 700–900   hooks, headings, captions, tile labels (ExtraBold 800 is the default voice)
 *   mono     JetBrains Mono       code, diagrams, numbers-as-data
 *   label    Rajdhani 600–700     tags / badges / chips — short UPPERCASE only (it's condensed)
 */

// Set REMOTION_OFFLINE_FONTS=1 to skip Google Fonts (uses system fonts instead).
const offline = Boolean(process.env.REMOTION_OFFLINE_FONTS);
const display = offline ? { fontFamily: "Montserrat" } : loadDisplay("normal", { weights: ["600", "700", "800", "900"], subsets: ["latin"] });
const label = offline ? { fontFamily: "Rajdhani" } : loadLabel("normal", { weights: ["600", "700"], subsets: ["latin"] });
const mono = offline ? { fontFamily: "JetBrains Mono" } : loadMono("normal", { weights: ["500", "700"], subsets: ["latin"] });

/** Change these to restyle every Short. */
export const theme = {
  mode: "dark" as "light" | "dark",
  bg: "#0B1220",
  panel: "#111C33",
  /** stepped neutral slate surfaces for nested/layered cards (zero multi-color glow clutter) */
  slate0: "#0B1220",
  slate1: "#111A2E",
  slate2: "#17223B",
  borderDim: "rgba(148, 163, 184, 0.35)",
  line: "#1E3A5F",
  dim: "#334155",
  text: "#F1F5F9",
  sub: "#CBD5E1",
  muted: "#64748B",
  accent: "#22D3EE",
  /** caption keyword colour — must stay bright against the caption's dark outline (light palettes: a lighter tint) */
  captionKey: "#22D3EE",
  /** accent as "r,g,b" for rgba() — always use `rgba(${T.accentRgb},a)`, never a hard-coded cyan */
  accentRgb: "34,211,238",
  ok: "#4ADE80",
  danger: "#F43F5E",
  warn: "#F59E0B",
  /** frosted-glass card surface (used for every panel: boxes, code, quotes, diagram nodes…) */
  glass: {
    background: "linear-gradient(140deg, rgba(56,189,248,.16), rgba(17,28,51,.55) 45%, rgba(17,28,51,.72))" as string,
    backdropFilter: "blur(16px) saturate(140%)",
    boxShadow: "inset 0 1px 0 rgba(255,255,255,.16), inset 0 0 0 1px rgba(255,255,255,.04), 0 24px 60px rgba(0,0,0,.45)",
  },
  /** big-text fill: subtle vertical gradient (titles, stats) */
  textFill: "linear-gradient(180deg, #FFFFFF 0%, #CFE9F5 100%)",
  accentFill: "linear-gradient(180deg, #67E8F9 0%, #22D3EE 55%, #0EA5C6 100%)",
  /** texture layers */
  leak1: "rgba(251,191,36,.55)",
  leak2: "rgba(34,211,238,.5)",
  /** second glow colour for the "aurora" background */
  glow2: "rgba(99,102,241,.18)",
  font: `${display.fontFamily}, 'Montserrat', sans-serif`,
  mono: `${mono.fontFamily}, 'DejaVu Sans Mono', monospace`,
  label: `${label.fontFamily}, 'Rajdhani', sans-serif`,
  /** standard glows (one look everywhere): cards/nodes and big accent text */
  glow: "0 0 20px rgba(34,211,238,.55)",
  textGlow: "0 0 20px rgba(34,211,238,.6)",
  /** type scale (px on the 1080-wide frame). New code uses these instead of raw sizes. */
  type: { hook: 112, heading: 84, headingLong: 72, title: 68, stat: 150, body: 44, caption: 52, small: 32, tag: 34, code: 34 },
  /** spacing scale (px) */
  space: { xs: 8, s: 16, m: 24, l: 40, xl: 64 },
  radius: { s: 10, m: 18, l: 28, pill: 999 },
  /** px from left/right edge */
  gutter: 80,
};

/**
 * Per-video colour palettes (`look.palette`). ShortVideo calls applyPalette() before anything renders, so every
 * component that reads theme tokens follows. "cyan" = the channel default.
 */
const PALETTES = {
  cyan: {
    mode: "dark" as const,
    bg: "#0B1220", panel: "#111C33", line: "#1E3A5F", accent: "#22D3EE", accentRgb: "34,211,238",
    accentFill: "linear-gradient(180deg, #67E8F9 0%, #22D3EE 55%, #0EA5C6 100%)",
    glass: "linear-gradient(140deg, rgba(56,189,248,.16), rgba(17,28,51,.55) 45%, rgba(17,28,51,.72))",
    glow2: "rgba(99,102,241,.18)", glowA: 0.55,
  },
  /** soft violet on deep indigo, low glow — calmer, "AI" feel */
  violet: {
    mode: "dark" as const,
    bg: "#0C0A1D", panel: "#161231", line: "#2D2754", accent: "#A78BFA", accentRgb: "167,139,250",
    accentFill: "linear-gradient(180deg, #EDE9FE 0%, #C4B5FD 50%, #8B5CF6 100%)",
    glass: "linear-gradient(140deg, rgba(167,139,250,.14), rgba(22,18,49,.6) 45%, rgba(22,18,49,.78))",
    glow2: "rgba(244,114,182,.14)", glowA: 0.28,
  },
  /** warm amber on near-black — news / "breaking" feel */
  amber: {
    mode: "dark" as const,
    bg: "#0F0D0A", panel: "#1C1710", line: "#3A2F1C", accent: "#FBBF24", accentRgb: "251,191,36",
    accentFill: "linear-gradient(180deg, #FEF3C7 0%, #FCD34D 50%, #F59E0B 100%)",
    glass: "linear-gradient(140deg, rgba(251,191,36,.12), rgba(28,23,16,.6) 45%, rgba(28,23,16,.78))",
    glow2: "rgba(239,68,68,.14)", glowA: 0.3,
  },
  /** emerald on deep green-navy — security / "it works" feel */
  emerald: {
    mode: "dark" as const,
    bg: "#08130F", panel: "#0F1F19", line: "#1D3B30", accent: "#34D399", accentRgb: "52,211,153",
    accentFill: "linear-gradient(180deg, #D1FAE5 0%, #6EE7B7 50%, #10B981 100%)",
    glass: "linear-gradient(140deg, rgba(52,211,153,.13), rgba(15,31,25,.6) 45%, rgba(15,31,25,.78))",
    glow2: "rgba(56,189,248,.14)", glowA: 0.3,
  },
  /** clinical light bio-lab — clean slate/white/medical blue for science and health */
  clinical: {
    mode: "light" as const,
    bg: "#F8FAFC", panel: "#FFFFFF", line: "#CBD5E1", dim: "#94A3B8",
    text: "#0F172A", sub: "#334155", muted: "#64748B",
    accent: "#0284C7", accentRgb: "2,132,199", danger: "#EF4444",
    accentFill: "linear-gradient(180deg, #38BDF8 0%, #0284C7 55%, #0369A1 100%)",
    textFill: "linear-gradient(180deg, #0F172A 0%, #1E3A8A 100%)",
    glass: "linear-gradient(140deg, #FFFFFF, #F1F5F9)",
    glassBoxShadow: "0 18px 40px rgba(15,23,42,.10), inset 0 1px 0 rgba(255,255,255,.9)",
    glow2: "rgba(2,132,199,.12)", glowA: 0.15,
  },
  /** Light indigo palette for product demos. */
  indigoLight: {
    mode: "light" as const,
    bg: "#F7F8FC", panel: "#FFFFFF", line: "#E2E5F0", dim: "#94A3B8",
    text: "#0F172A", sub: "#334155", muted: "#64748B",
    accent: "#4F46E5", accentRgb: "79,70,229", danger: "#E11D48",
    captionKey: "#4F46E5",
    accentFill: "linear-gradient(180deg, #6366F1 0%, #4F46E5 55%, #4338CA 100%)",
    textFill: "linear-gradient(180deg, #0F172A 0%, #1E1B4B 100%)",
    glass: "linear-gradient(140deg, #FFFFFF, #F4F5FB)",
    glassBoxShadow: "0 18px 40px rgba(15,23,42,.10), inset 0 1px 0 rgba(255,255,255,.9)",
    glow2: "rgba(79,70,229,.10)", glowA: 0.12,
  },

} as const;
export type PaletteName = keyof typeof PALETTES;

export function applyPalette(name: PaletteName = "cyan") {
  const p = (PALETTES[name] ?? PALETTES.cyan) as any;
  const isLight = p.mode === "light";
  theme.mode = isLight ? "light" : "dark";
  Object.assign(theme, {
    bg: p.bg,
    panel: p.panel,
    line: p.line,
    dim: p.dim ?? (isLight ? "#94A3B8" : "#334155"),
    text: p.text ?? (isLight ? "#0F172A" : "#F1F5F9"),
    sub: p.sub ?? (isLight ? "#334155" : "#CBD5E1"),
    muted: p.muted ?? "#64748B",
    accent: p.accent,
    captionKey: p.captionKey ?? (isLight ? "#38BDF8" : p.accent),
    accentRgb: p.accentRgb,
    danger: p.danger ?? (isLight ? "#EF4444" : "#F43F5E"),
    accentFill: p.accentFill,
    textFill: p.textFill ?? (isLight ? "linear-gradient(180deg,#0F172A,#1E3A8A)" : "linear-gradient(180deg, #FFFFFF 0%, #CFE9F5 100%)"),
    glow2: p.glow2,
  });
  theme.glass.background = p.glass;
  theme.glass.boxShadow = p.glassBoxShadow ?? (isLight ? "0 18px 40px rgba(15,23,42,.10), inset 0 1px 0 rgba(255,255,255,.9)" : "inset 0 1px 0 rgba(255,255,255,.16), inset 0 0 0 1px rgba(255,255,255,.04), 0 24px 60px rgba(0,0,0,.45)");
  theme.leak2 = `rgba(${p.accentRgb},.5)`;
  theme.glow = p.glowA > 0.2 ? `0 0 20px rgba(${p.accentRgb},${p.glowA})` : "none";
  theme.textGlow = p.glowA > 0.4 ? `0 0 20px rgba(${p.accentRgb},.6)` : "none";
}
