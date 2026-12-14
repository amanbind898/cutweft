import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CLAMP } from "./theme";

export type PropEnter = "none" | "fade" | "pop" | "drop" | "slideL" | "slideR" | "slideB";

export const Prop: React.FC<{
  src: string;
  x: number;
  y: number;
  w: number;
  rot?: number;
  at?: number;
  enter?: PropEnter;
  exitAt?: number;
  shadow?: boolean;
  z?: number;
}> = ({ src, x, y, w, rot = 0, at = 0, enter = "none", exitAt, shadow = true, z = 1 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame: f - at, fps, config: { damping: 14, stiffness: 120, mass: 0.8 } });
  let tx = 0,
    ty = 0,
    sc = 1,
    r = rot,
    op = f < at ? 0 : 1,
    blur = 0;

  switch (enter) {
    case "fade":
      op = interpolate(f, [at, at + 8], [0, 1], CLAMP);
      break;
    case "pop":
      sc = interpolate(sp, [0, 1], [0.6, 1]);
      break;
    case "drop":
      ty = interpolate(sp, [0, 1], [-220, 0]);
      blur = interpolate(f, [at, at + 6], [10, 0], CLAMP);
      break;
    case "slideL":
      tx = interpolate(sp, [0, 1], [-760, 0]);
      r = rot + interpolate(sp, [0, 1], [-6, 0]);
      break;
    case "slideR":
      tx = interpolate(sp, [0, 1], [760, 0]);
      r = rot + interpolate(sp, [0, 1], [6, 0]);
      break;
    case "slideB":
      ty = interpolate(sp, [0, 1], [900, 0]);
      break;
  }
  if (exitAt !== undefined) op *= interpolate(f, [exitAt, exitAt + 6], [1, 0], CLAMP);

  const shadowCss = shadow ? `drop-shadow(0 ${18 * sc}px 22px rgba(0,0,0,.35))` : "";
  return (
    <Img
      src={staticFile(src)}
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        zIndex: z,
        opacity: op,
        transform: `translate(${tx}px, ${ty}px) rotate(${r}deg) scale(${sc})`,
        filter: `${shadowCss} blur(${blur}px)`,
      }}
    />
  );
};
