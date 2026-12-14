import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { TAG_FONT } from "./theme";

export const Tag: React.FC<{
  text: string;
  x: number;
  y: number;
  at: number;
  rot?: number;
  w?: number;
  color?: string;
}> = ({ text, x, y, at, rot = -6, w = 340, color = "#C8202F" }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame: f - at, fps, config: { damping: 9, stiffness: 110 } }); // underdamped = swing
  const h = w * 0.45;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        zIndex: 20,
        opacity: f < at ? 0 : 1,
        transformOrigin: `${h * 0.32}px 50%`,
        transform: `rotate(${interpolate(sp, [0, 1], [-28, rot])}deg) scale(${interpolate(sp, [0, 1], [0.8, 1])})`,
        background: "linear-gradient(160deg, #F1D3A6 0%, #DDB57E 100%)",
        clipPath: `polygon(${h * 0.32}px 0, 100% 0, 100% 100%, ${h * 0.32}px 100%, 0 50%)`,
        filter: "drop-shadow(0 12px 18px rgba(0,0,0,.45))",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        paddingLeft: h * 0.35,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: h * 0.22,
          top: h / 2 - 9,
          width: 18,
          height: 18,
          borderRadius: 9,
          background: "#8a6a45",
          boxShadow: "inset 0 0 0 4px #c9a06b",
        }}
      />
      <span
        style={{
          fontFamily: TAG_FONT,
          color,
          fontSize: w * 0.13,
          borderBottom: `4px solid ${color}`,
          lineHeight: 1.1,
          transform: "rotate(-4deg)",
          textAlign: "center",
        }}
      >
        {text}
      </span>
    </div>
  );
};
