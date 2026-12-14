import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CLAMP } from "../tabletop/theme";

export const ChamberWithLocket: React.FC<{
  x?: number;
  y?: number;
  w?: number;
  at?: number;
  locketAt?: number;
}> = ({ x = 140, y = 490, w = 800, at = 10, locketAt = 20 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Box entrance spring (drop in from top)
  const spBox = spring({
    frame: frame - at,
    fps,
    config: { damping: 14, stiffness: 120, mass: 0.8 },
  });

  const boxTy = interpolate(spBox, [0, 1], [-180, 0]);
  const boxOp = interpolate(frame, [at, at + 6], [0, 1], CLAMP);

  // Locket entrance spring (pop in inside box)
  const spLocket = spring({
    frame: frame - locketAt,
    fps,
    config: { damping: 12, stiffness: 140 },
  });

  const locketScale = interpolate(spLocket, [0, 1], [0.5, 1]);
  const locketOp = interpolate(frame, [locketAt, locketAt + 5], [0, 1], CLAMP);

  // Gentle levitation float inside the chamber
  const floatY = Math.sin((frame - locketAt) / 12) * 5;

  const labBoxImg = "pollution-locket-tech/art/lab-chamber.png";
  const locketImg = "pollution-locket-tech/art/locket.png";

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: Math.round(w * (864 / 840)),
        opacity: boxOp,
        transform: `translateY(${boxTy}px)`,
        zIndex: 10,
        pointerEvents: "none",
      }}
    >
      {/* 1. Base acrylic chamber with interior smoke (slightly transparent acrylic) */}
      <Img
        src={staticFile(labBoxImg)}
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: "100%",
          height: "100%",
          objectFit: "contain",
          opacity: 0.88,
          filter: "drop-shadow(0 25px 40px rgba(0,0,0,0.85))",
        }}
      />

      {/* 2. Suspended Locket inside the open clear bay of the chamber */}
      <div
        style={{
          position: "absolute",
          left: Math.round(w * 0.22), // positioned in the clear left bay
          top: Math.round(w * 0.32),
          width: 260,
          opacity: locketOp,
          transform: `scale(${locketScale}) translateY(${floatY}px)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          zIndex: 2,
        }}
      >
        {/* Soft cyan ion cloud emission glow */}
        <div
          style={{
            position: "absolute",
            top: 20,
            width: 220,
            height: 220,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(34,211,238,0.5) 0%, transparent 68%)",
            filter: "blur(14px)",
          }}
        />

        {/* Real Locket with lanyard */}
        <Img
          src={staticFile(locketImg)}
          style={{
            width: 250,
            filter: "drop-shadow(0 16px 28px rgba(0,0,0,0.75))",
          }}
        />
      </div>

      {/* 3. Front glass walls and reflections overlaid on top of locket */}
      <Img
        src={staticFile(labBoxImg)}
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: "100%",
          height: "100%",
          objectFit: "contain",
          opacity: 0.35,
          zIndex: 3,
        }}
      />
    </div>
  );
};
