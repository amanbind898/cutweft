import React from "react";
import { AbsoluteFill } from "remotion";
import { Body3D } from "./components/Body3D";

/**
 * Transparent asset still: full x-ray body with brain + liver glowing red (for thumbnails / composites).
 * npx remotion still Asset-xray-body public/<id>/anatomy.png  — PNG keeps the alpha channel.
 */
export const AssetXray: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: "transparent" }}>
    <Body3D
      at={-5}
      starts={[]}
      el={{ s: 0, kind: "body3d", bare: true, width: 1080, height: 1920, xrayAt: { at: 0 }, damage: [{ at: 0, organ: "brain" }, { at: 0, organ: "liver" }] }}
    />
  </AbsoluteFill>
);
