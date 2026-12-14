import {loadFont as loadSpaceGrotesk} from '@remotion/google-fonts/SpaceGrotesk';
import {loadFont as loadMono} from '@remotion/google-fonts/JetBrainsMono';

const offline = Boolean(process.env.REMOTION_OFFLINE_FONTS);
const sans = offline
  ? {fontFamily: 'Space Grotesk'}
  : loadSpaceGrotesk('normal', {weights: ['500', '600', '700'], subsets: ['latin']});
const mono = offline
  ? {fontFamily: 'JetBrains Mono'}
  : loadMono('normal', {weights: ['400', '600'], subsets: ['latin']});

export const theme = {
  bgEdge: '#040404',
  bgMid: '#0b0b0b',
  bgCenter: '#1a1a1a',
  fg: '#f2f2f2',
  fgDim: 'rgba(242,242,242,0.42)',
  fgFaint: 'rgba(242,242,242,0.18)',
  accent: '#7aa7ff',
  accentSoft: 'rgba(122,167,255,0.35)',
  uiBlue: '#0a7cff', // only inside the phone mockup
  sans: `${sans.fontFamily}, "Space Grotesk", system-ui, sans-serif`,
  mono: `${mono.fontFamily}, "JetBrains Mono", "Geist Mono", ui-monospace, monospace`,
  // Dotted stroke: round caps + zero-length dashes = dots.
  dotStroke: {strokeDasharray: '0 7', strokeLinecap: 'round' as const, strokeWidth: 2.6},
  dotStrokeFaint: {strokeDasharray: '0 6', strokeLinecap: 'round' as const, strokeWidth: 1.6},
  glow: 'drop-shadow(0 0 6px rgba(255,255,255,0.9)) drop-shadow(0 0 14px rgba(255,255,255,0.45))',
  glowAccent: 'drop-shadow(0 0 6px rgba(122,167,255,0.95)) drop-shadow(0 0 16px rgba(122,167,255,0.5))',
};

export const STAGE = {width: 1080, height: 1920};

/** Default motion constants (frames @30fps). */
export const motion = {
  spring: {damping: 18, stiffness: 120, mass: 0.8},
  enterFrames: 12,
  messageTravel: 0.7, // s
  typingCps: 30,
  sphereRadPerSec: 0.35,
};
