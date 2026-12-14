import { STUDIO } from "../studio.config";
import React from "react";
import { COLORS, MONO_FONT } from "./theme";

export const HeaderHUD: React.FC<{
  category?: string;
  handle?: string;
}> = ({ category = "INVESTIGATIVE · PRODUCT MYTH", handle = STUDIO.handle }) => {
  const parts = category.split("·").map((s) => s.trim());
  const last = parts.pop();

  return (
    <div
      style={{
        position: "absolute",
        top: 68,
        left: 120,
        right: 120,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        zIndex: 90,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          fontFamily: MONO_FONT,
          fontSize: 24,
          fontWeight: 800,
          letterSpacing: 3,
          textTransform: "uppercase",
          color: COLORS.textMuted,
        }}
      >
        {parts.map((p) => `${p} · `)}
        <span style={{ color: COLORS.hazardRed }}>{last}</span>
      </div>

      <div
        style={{
          fontFamily: MONO_FONT,
          fontSize: 24,
          fontWeight: 700,
          letterSpacing: 1,
          color: COLORS.textMain,
        }}
      >
        {handle}
      </div>
    </div>
  );
};
