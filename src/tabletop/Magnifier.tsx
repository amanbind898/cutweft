import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export const Magnifier: React.FC<{
  src: string;
  cx: number;
  cy: number;
  r: number;
  at: number;
  zoom?: number;
}> = ({ src, cx, cy, r, at, zoom = 1.15 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame: f - at, fps, config: { damping: 13 } });
  return (
    <div
      style={{
        position: "absolute",
        left: cx - r,
        top: cy - r,
        width: r * 2,
        height: r * 2,
        borderRadius: "50%",
        overflow: "hidden",
        border: "16px solid #1d1510",
        opacity: f < at ? 0 : 1,
        boxShadow: "0 22px 40px rgba(0,0,0,.65), inset 0 0 30px rgba(0,0,0,.6)",
        transform: `scale(${interpolate(sp, [0, 1], [0.6, 1])})`,
        zIndex: 25,
      }}
    >
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${zoom + 0.04 * sp})`,
        }}
      />
    </div>
  );
};
