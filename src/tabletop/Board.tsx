import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { WORLDS, World } from "./theme";

export const Board: React.FC<{ world: World; plate?: string }> = ({ world, plate }) => {
  const w = WORLDS[world] ?? WORLDS.teal;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 85% 65% at 50% 42%, ${w.base} 0%, ${w.edge} 100%)` }}>
      {plate ? <Img src={staticFile(plate)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : null}
    </AbsoluteFill>
  );
};
