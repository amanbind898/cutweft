import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { CLAMP, GRAD, Grad, SAFE, TITLE_FONT } from "./theme";

const reveal = (f: number, at: number) =>
  interpolate(f, [at, at + 9], [0, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) });

export const KeywordTitle: React.FC<{
  l1?: string;
  l2?: string;
  grad?: Grad;
  at1?: number;
  at2?: number;
  out?: number;
  wipe?: boolean;
  x?: number;
  top?: number;
  size1?: number;
  size2?: number;
}> = ({
  l1,
  l2,
  grad = "pink",
  at1 = 0,
  at2 = 15,
  out,
  wipe = false,
  x,
  top = 240,
  size1 = 92,
  size2 = 124,
}) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : interpolate(f, [out, out + 6], [1, 0], CLAMP);
  const t1 = reveal(f, at1);
  const t2 = reveal(f, at2);
  const [ga, gb] = GRAD[grad] ?? GRAD.pink;

  return (
    <AbsoluteFill style={{ opacity: o, pointerEvents: "none", zIndex: 50 }}>
      {/* Top shade so the title reads on any plate */}
      <AbsoluteFill
        style={{
          background: "linear-gradient(180deg, rgba(0,0,0,.65) 0%, rgba(0,0,0,0) 32%)",
          opacity: Math.max(t1, t2),
        }}
      />
      <div
        style={{
          position: "absolute",
          left: x ?? SAFE.left,
          top,
          fontFamily: TITLE_FONT,
          textTransform: "uppercase",
          lineHeight: 0.95,
          letterSpacing: 1,
        }}
      >
        {l1 ? (
          <div
            style={{
              fontSize: size1,
              color: "#FFF3DC",
              opacity: t1,
              transform: `translateY(${(1 - t1) * 14}px)`,
              filter: `blur(${(1 - t1) * 12}px)`,
              textShadow: "0 0 18px rgba(255,190,110,.55), 0 4px 14px rgba(0,0,0,.45)",
            }}
          >
            {l1}
          </div>
        ) : null}
        {l2 ? (
          <div
            style={{
              fontSize: size2,
              opacity: wipe ? 1 : t2,
              background: `linear-gradient(180deg, ${ga} 0%, ${gb} 100%)`,
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
              filter: `drop-shadow(0 0 16px ${gb}aa) drop-shadow(0 4px 10px rgba(0,0,0,.45)) blur(${wipe ? 0 : (1 - t2) * 12}px)`,
              transform: `translateY(${wipe ? 0 : (1 - t2) * 14}px)`,
              clipPath: wipe ? `inset(-20% ${100 - t2 * 100}% -20% 0)` : undefined,
            }}
          >
            {l2}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
