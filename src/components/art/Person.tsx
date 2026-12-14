import React from "react";

/**
 * Code-drawn flat illustrated people (our own art — no external generator). One SVG character, fully parametric:
 * skin, hair style/colour, outfit, glasses, moustache, mood (face) and pose (arms/legs). Drawn on a 200×420 canvas
 * (feet at y≈410); `t` (seconds) drives blink + breathing so a still character never looks frozen.
 */
export type Mood = "neutral" | "happy" | "sad" | "shocked" | "yawn" | "worried" | "stern";
export type Pose = "stand" | "phone" | "cheer" | "headhand" | "sit" | "point";
export type Look = {
  skin: string; hair: "short" | "curly" | "long" | "bun" | "bald" | "side"; hairColor: string;
  outfit: "shirt" | "hoodie" | "kurta" | "saree" | "coat" | "tshirt"; top: string; bottom: string;
  glasses?: boolean; moustache?: boolean; beard?: boolean; bag?: string; badge?: boolean; shawl?: string;
};

export const PRESETS: Record<string, Look> = {
  you: { skin: "#C68A5E", hair: "short", hairColor: "#1F1310", outfit: "shirt", top: "#2563EB", bottom: "#1E293B", glasses: true, bag: "#0F766E" },
  friend: { skin: "#B5764B", hair: "curly", hairColor: "#20140F", outfit: "hoodie", top: "#7C3AED", bottom: "#334155", beard: true },
  cousin: { skin: "#D29A72", hair: "long", hairColor: "#2A1A12", outfit: "kurta", top: "#DB2777", bottom: "#F5F5F4" },
  uncle: { skin: "#B98058", hair: "bald", hairColor: "#E7E5E4", outfit: "kurta", top: "#F5F5F4", bottom: "#E7E5E4", moustache: true, glasses: true, shawl: "#57534E" },
  tc: { skin: "#A86F48", hair: "side", hairColor: "#1F1310", outfit: "coat", top: "#111827", bottom: "#111827", moustache: true, badge: true },
  neha: { skin: "#C98B62", hair: "bun", hairColor: "#24160F", outfit: "tshirt", top: "#0D9488", bottom: "#1E3A8A" },
};

const SKINS = ["#8D5A3B", "#A86F48", "#B98058", "#C68A5E", "#D29A72", "#E0B08A"];
const HAIRS = ["#1F1310", "#2A1A12", "#3B2A1E", "#4A3426", "#9CA3AF"];
const TOPS = ["#2563EB", "#DC2626", "#16A34A", "#F59E0B", "#7C3AED", "#0891B2", "#DB2777", "#EA580C", "#4B5563", "#65A30D"];
const BOTTOMS = ["#1E293B", "#334155", "#1E3A8A", "#3F3F46", "#78350F"];
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** a different everyday passenger for every seed */
export const crowd = (seed: number): Look => {
  const female = rnd(seed) > 0.55;
  const outfits: Look["outfit"][] = female ? ["saree", "kurta", "tshirt"] : ["shirt", "tshirt", "kurta", "hoodie"];
  const hairs: Look["hair"][] = female ? ["long", "bun"] : ["short", "curly", "side", "bald"];
  const pick = <X,>(a: X[], k: number) => a[Math.floor(rnd(seed * 7 + k) * a.length)];
  return {
    skin: pick(SKINS, 1), hair: pick(hairs, 2), hairColor: pick(HAIRS, 3), outfit: pick(outfits, 4), top: pick(TOPS, 5), bottom: pick(BOTTOMS, 6),
    glasses: rnd(seed + 9) > 0.7, moustache: !female && rnd(seed + 11) > 0.6, bag: rnd(seed + 13) > 0.7 ? pick(TOPS, 8) : undefined,
  };
};

const OUT = "#1A1220"; // outline colour
const SW = 4; // outline width

const Face: React.FC<{ L: Look; mood: Mood; blink: boolean }> = ({ L, mood, blink }) => {
  const eyeY = 86;
  const closed = blink || mood === "yawn";
  const eye = (x: number) => {
    if (closed) return <path d={`M ${x - 7} ${eyeY} q 7 5 14 0`} stroke={OUT} strokeWidth={3.5} fill="none" strokeLinecap="round" />;
    if (mood === "happy") return <path d={`M ${x - 7} ${eyeY + 2} q 7 -9 14 0`} stroke={OUT} strokeWidth={4} fill="none" strokeLinecap="round" />;
    const r = mood === "shocked" ? 7 : 5;
    return <g><ellipse cx={x} cy={eyeY} rx={r} ry={r + 1} fill="#fff" stroke={OUT} strokeWidth={2} /><circle cx={x} cy={eyeY + 1} r={r - 2.2} fill={OUT} /></g>;
  };
  const brow = (x: number, side: -1 | 1) => {
    const y = eyeY - 15;
    if (mood === "sad" || mood === "worried") return <path d={`M ${x - 9} ${y + (side < 0 ? 4 : -2)} L ${x + 9} ${y + (side < 0 ? -2 : 4)}`} stroke={L.hairColor === "#E7E5E4" ? "#78716C" : OUT} strokeWidth={4} strokeLinecap="round" />;
    if (mood === "stern") return <path d={`M ${x - 9} ${y + (side < 0 ? -2 : 4)} L ${x + 9} ${y + (side < 0 ? 4 : -2)}`} stroke={OUT} strokeWidth={5} strokeLinecap="round" />;
    if (mood === "shocked") return <path d={`M ${x - 9} ${y - 5} q 9 -6 18 0`} stroke={OUT} strokeWidth={4} fill="none" strokeLinecap="round" />;
    return <path d={`M ${x - 9} ${y} q 9 -4 18 0`} stroke={OUT} strokeWidth={4} fill="none" strokeLinecap="round" />;
  };
  const mouth = (() => {
    switch (mood) {
      case "happy": return <path d="M 84 106 q 16 18 32 0 Z" fill="#7F1D1D" stroke={OUT} strokeWidth={3} strokeLinejoin="round" />;
      case "sad": return <path d="M 88 112 q 12 -10 24 0" stroke={OUT} strokeWidth={4} fill="none" strokeLinecap="round" />;
      case "worried": return <path d="M 88 110 q 6 -4 12 0 q 6 4 12 0" stroke={OUT} strokeWidth={3.5} fill="none" strokeLinecap="round" />;
      case "shocked": return <ellipse cx={100} cy={110} rx={7} ry={9} fill="#7F1D1D" stroke={OUT} strokeWidth={3} />;
      case "yawn": return <ellipse cx={100} cy={110} rx={10} ry={13} fill="#7F1D1D" stroke={OUT} strokeWidth={3} />;
      case "stern": return <path d="M 90 109 L 110 109" stroke={OUT} strokeWidth={4} strokeLinecap="round" />;
      default: return <path d="M 90 107 q 10 6 20 0" stroke={OUT} strokeWidth={3.5} fill="none" strokeLinecap="round" />;
    }
  })();
  return (
    <g>
      {eye(84)}{eye(116)}{brow(84, -1)}{brow(116, 1)}
      <path d="M 100 92 q -4 8 2 10" stroke="#00000055" strokeWidth={3} fill="none" strokeLinecap="round" />
      {L.moustache && <path d="M 86 101 q 14 -8 28 0 q -14 4 -28 0 Z" fill={L.hairColor === "#E7E5E4" ? "#D6D3D1" : OUT} />}
      {mouth}
      {(mood === "happy" || mood === "shocked") && <><circle cx={74} cy={100} r={6} fill="#F43F5E33" /><circle cx={126} cy={100} r={6} fill="#F43F5E33" /></>}
      {L.glasses && <g fill="none" stroke={OUT} strokeWidth={3}><rect x={72} y={77} width={24} height={18} rx={6} /><rect x={104} y={77} width={24} height={18} rx={6} /><path d="M 96 85 L 104 85" /></g>}
    </g>
  );
};

const HairBack: React.FC<{ L: Look }> = ({ L }) => {
  if (L.hair === "long") return <path d="M 58 70 Q 54 150 66 170 L 134 170 Q 146 150 142 70 Z" fill={L.hairColor} stroke={OUT} strokeWidth={SW} />;
  if (L.hair === "bun") return <circle cx={100} cy={36} r={16} fill={L.hairColor} stroke={OUT} strokeWidth={SW} />;
  return null;
};
const HairFront: React.FC<{ L: Look }> = ({ L }) => {
  const c = L.hairColor;
  switch (L.hair) {
    case "curly": return <g fill={c} stroke={OUT} strokeWidth={3}>{[[66, 66], [78, 52], [94, 46], [110, 46], [124, 52], [135, 66], [70, 80], [131, 80]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={14} />)}</g>;
    case "long": return <path d="M 58 84 Q 56 40 100 40 Q 144 40 142 84 Q 128 62 100 60 Q 72 62 58 84 Z" fill={c} stroke={OUT} strokeWidth={SW} />;
    case "bun": return <path d="M 58 82 Q 58 44 100 44 Q 142 44 142 82 Q 126 64 100 62 Q 74 64 58 82 Z" fill={c} stroke={OUT} strokeWidth={SW} />;
    case "bald": return <g fill={c} stroke={OUT} strokeWidth={3}><path d="M 58 92 Q 56 72 66 64 L 70 92 Z" /><path d="M 142 92 Q 144 72 134 64 L 130 92 Z" /></g>;
    case "side": return <path d="M 58 84 Q 58 42 102 42 Q 144 44 142 82 L 136 70 Q 110 58 84 66 Q 70 70 58 84 Z" fill={c} stroke={OUT} strokeWidth={SW} />;
    default: return <path d="M 58 82 Q 58 42 100 42 Q 142 42 142 82 Q 132 60 112 64 Q 92 54 74 66 Q 64 70 58 82 Z" fill={c} stroke={OUT} strokeWidth={SW} />;
  }
};

/** head only (for avatars) — same drawing, cropped by the caller's viewBox (0 0 200 170) */
export const HeadParts: React.FC<{ L: Look; mood?: Mood; blink?: boolean }> = ({ L, mood = "neutral", blink = false }) => (
  <g>
    <HairBack L={L} />
    <rect x={88} y={118} width={24} height={22} fill={L.skin} stroke={OUT} strokeWidth={SW} />
    <circle cx={57} cy={92} r={9} fill={L.skin} stroke={OUT} strokeWidth={SW} />
    <circle cx={143} cy={92} r={9} fill={L.skin} stroke={OUT} strokeWidth={SW} />
    <ellipse cx={100} cy={86} rx={43} ry={46} fill={L.skin} stroke={OUT} strokeWidth={SW} />
    {L.beard && <path d="M 62 96 Q 66 134 100 136 Q 134 134 138 96 Q 128 118 100 120 Q 72 118 62 96 Z" fill={L.hairColor} opacity={0.85} />}
    <HairFront L={L} />
    <Face L={L} mood={mood} blink={blink} />
  </g>
);

export const Person: React.FC<{ L: Look; mood?: Mood; pose?: Pose; t?: number; seed?: number; width?: number; phoneColor?: string }> = ({ L, mood = "neutral", pose = "stand", t = 0, seed = 0, width = 200, phoneColor }) => {
  const blink = ((t + seed * 0.37) % 3.4) < 0.12;
  const breathe = 1 + 0.012 * Math.sin(t * 2.2 + seed);
  const sitting = pose === "sit";
  const torsoBottom = L.outfit === "kurta" || L.outfit === "coat" ? 300 : 272;
  const sleeve = L.outfit === "tshirt" ? L.skin : L.top;
  // arm = [shoulder → elbow → hand]
  const arms: Record<Pose, [number, number][][]> = {
    stand: [[[64, 148], [52, 205], [54, 258]], [[136, 148], [148, 205], [146, 258]]],
    phone: [[[64, 148], [52, 205], [54, 258]], [[136, 148], [154, 215], [120, 196]]],
    cheer: [[[64, 148], [38, 112], [42, 62]], [[136, 148], [162, 112], [158, 62]]],
    headhand: [[[64, 148], [52, 205], [54, 258]], [[136, 148], [160, 112], [134, 62]]],
    sit: [[[64, 148], [58, 200], [86, 236]], [[136, 148], [142, 200], [114, 236]]],
    point: [[[64, 148], [52, 205], [54, 258]], [[136, 148], [170, 160], [196, 150]]],
  };
  const H = sitting ? 330 : 420;
  return (
    <svg viewBox={`0 0 200 ${H}`} width={width} height={(width * H) / 200} style={{ overflow: "visible", display: "block" }}>
      <ellipse cx={100} cy={H - 6} rx={58} ry={9} fill="#00000040" />
      <g transform={`translate(100 ${H}) scale(1 ${breathe}) translate(-100 ${-H})`}>
        {/* legs */}
        {sitting ? (
          <path d="M 44 286 Q 100 250 156 286 Q 160 316 100 318 Q 40 316 44 286 Z" fill={L.bottom} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
        ) : L.outfit === "saree" ? (
          <path d="M 62 260 L 138 260 L 146 400 L 54 400 Z" fill={L.top} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
        ) : (
          <g stroke={OUT} strokeWidth={SW} strokeLinejoin="round">
            <path d="M 68 262 L 98 262 L 96 398 L 70 398 Z" fill={L.bottom} />
            <path d="M 102 262 L 132 262 L 130 398 L 104 398 Z" fill={L.bottom} />
            <ellipse cx={80} cy={404} rx={20} ry={8} fill="#111" /><ellipse cx={120} cy={404} rx={20} ry={8} fill="#111" />
          </g>
        )}
        {/* bag strap behind */}
        {L.bag && !sitting && <rect x={128} y={150} width={34} height={70} rx={10} fill={L.bag} stroke={OUT} strokeWidth={SW} />}
        {/* torso */}
        <path d={`M 62 152 Q 62 134 82 132 L 118 132 Q 138 134 138 152 L ${L.outfit === "saree" ? 140 : 144} ${sitting ? 282 : torsoBottom} L ${L.outfit === "saree" ? 60 : 56} ${sitting ? 282 : torsoBottom} Z`}
          fill={L.top} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
        {L.outfit === "saree" && <path d="M 76 136 L 132 250 L 116 254 L 66 150 Z" fill="#00000022" />}
        {L.outfit === "hoodie" && <path d="M 78 134 Q 100 158 122 134" fill="none" stroke={OUT} strokeWidth={SW} />}
        {L.outfit === "coat" && <g><path d="M 88 132 L 100 176 L 112 132 Z" fill="#F8FAFC" stroke={OUT} strokeWidth={3} /><path d="M 100 176 L 100 300" stroke="#000" strokeWidth={3} /></g>}
        {L.outfit === "shirt" && <path d="M 88 132 L 100 150 L 112 132" fill="none" stroke={OUT} strokeWidth={3} />}
        {L.outfit === "kurta" && <path d="M 100 134 L 100 176" stroke={OUT} strokeWidth={3} />}
        {L.shawl && <path d="M 62 150 Q 100 196 138 150 L 140 170 Q 100 214 60 170 Z" fill={L.shawl} stroke={OUT} strokeWidth={3} />}
        {L.badge && <rect x={112} y={170} width={20} height={14} rx={3} fill="#FBBF24" stroke={OUT} strokeWidth={2} />}
        {/* arms */}
        {arms[pose].map((a, i) => (
          <g key={i}>
            <path d={`M ${a[0][0]} ${a[0][1]} L ${a[1][0]} ${a[1][1]} L ${a[2][0]} ${a[2][1]}`} fill="none" stroke={OUT} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />
            <path d={`M ${a[0][0]} ${a[0][1]} L ${a[1][0]} ${a[1][1]} L ${a[2][0]} ${a[2][1]}`} fill="none" stroke={sleeve} strokeWidth={19} strokeLinecap="round" strokeLinejoin="round" />
            <circle cx={a[2][0]} cy={a[2][1]} r={11} fill={L.skin} stroke={OUT} strokeWidth={3} />
          </g>
        ))}
        {pose === "phone" && <g><rect x={106} y={160} width={28} height={46} rx={6} fill="#0F172A" stroke={OUT} strokeWidth={3} /><rect x={110} y={165} width={20} height={34} rx={3} fill={phoneColor ?? "#38BDF8"} /></g>}
        {/* head (gently bobbing) */}
        <g transform={`translate(0 ${Math.sin(t * 2.2 + seed) * 1.2})`}><HeadParts L={L} mood={mood} blink={blink} /></g>
      </g>
    </svg>
  );
};

export const Head: React.FC<{ L: Look; mood?: Mood; t?: number; seed?: number; size?: number }> = ({ L, mood = "neutral", t = 0, seed = 0, size = 84 }) => (
  <svg viewBox="40 28 120 120" width={size} height={size} style={{ display: "block" }}>
    <HeadParts L={L} mood={mood} blink={((t + seed * 0.37) % 3.4) < 0.12} />
  </svg>
);
