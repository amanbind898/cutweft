import React from "react";
import { AbsoluteFill } from "remotion";
import { applyPalette, PaletteName, theme as T } from "./theme";
import { STUDIO } from "./studio.config";
import { THUMB_SAFE } from "./components/SafeArea";

/**
 * Shorts thumbnails (1080×1920 stills). Everything that matters lives in the thumbnail safe box
 * (x 60…1020, y 250…1370 — see THUMB_SAFE): above it sit the feed icons, below it YouTube overlays the title and
 * view count. The background may bleed edge to edge; text, faces and the subject may not.
 * Readable at phone-thumbnail size: ≤ 5 big words, one face or object, one accent.
 * Render: npm run render -- <id> --thumb   (or npx remotion still Thumb-<id> out/thumb-<id>.png)
 * Check the zones: npx remotion still Thumb-<id> out/check.png --scale=0.4 --props=out/props/thumb-guides.json
 *   with {"guides": true} in that file.
 * Rules: real faces only from a licensed photo (credit on the image); never put an unproven allegation
 * ("SPY") on someone's face.
 */

const W = 1080 - THUMB_SAFE.left - THUMB_SAFE.right; // 960
const H = 1920 - THUMB_SAFE.top - THUMB_SAFE.bottom; // 1120

/** Font size so `text` fits the safe width on one line (Montserrat 900 caps ≈ 0.74em per glyph incl. tracking). */
const fit = (text: string, max: number, width = W - 20) => Math.min(max, Math.floor(width / (0.74 * text.length)));

const Backdrop: React.FC<{ glow: string }> = ({ glow }) => (
  <AbsoluteFill style={{ backgroundColor: T.bg }}>
    <AbsoluteFill style={{
      backgroundImage: "linear-gradient(rgba(34,211,238,.07) 2px,transparent 2px),linear-gradient(90deg,rgba(34,211,238,.07) 2px,transparent 2px)",
      backgroundSize: "60px 60px",
    }} />
    <div style={{ position: "absolute", left: -200, top: 300, width: 1500, height: 1500, borderRadius: "50%", background: `radial-gradient(circle, ${glow}, transparent 62%)` }} />
  </AbsoluteFill>
);

/** Studio/check only: red = covered on a Shorts card. */
const Guides: React.FC = () => {
  const band: React.CSSProperties = { position: "absolute", left: 0, right: 0, background: "rgba(244,63,94,.3)", display: "flex", alignItems: "center", justifyContent: "center", font: `700 30px ${T.mono}`, color: "#fff" };
  return (
    <AbsoluteFill style={{ zIndex: 99 }}>
      <div style={{ ...band, top: 0, height: THUMB_SAFE.top }}>feed icons</div>
      <div style={{ ...band, bottom: 0, height: THUMB_SAFE.bottom }}>title + views overlay</div>
      <div style={{ position: "absolute", left: THUMB_SAFE.left, top: THUMB_SAFE.top, width: W, height: H, outline: "4px dashed #22D3EE" }} />
    </AbsoluteFill>
  );
};

/** Backdrop full-bleed + content centred inside the safe box. */
const Frame: React.FC<{ glow: string; guides?: boolean; palette?: PaletteName; children: React.ReactNode }> = ({ glow, guides, palette = "cyan", children }) => { applyPalette(palette); return (
  <AbsoluteFill>
    <Backdrop glow={glow} />
    <div style={{ position: "absolute", left: THUMB_SAFE.left, top: THUMB_SAFE.top, width: W, height: H, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
      {children}
    </div>
    {guides && <Guides />}
  </AbsoluteFill>
); };

const Big: React.FC<{ children: string; color?: string; max?: number }> = ({ children, color = T.text, max = 190 }) => (
  <div style={{ font: `900 ${fit(children, max)}px/0.98 ${T.font}`, letterSpacing: -4, color, whiteSpace: "nowrap", textShadow: "0 8px 0 rgba(0,0,0,.45), 0 0 60px rgba(0,0,0,.6)" }}>{children}</div>
);
const Tag: React.FC<{ children: string; color?: string }> = ({ children, color = T.accent }) => (
  <div style={{ font: `700 60px ${T.label}`, color, letterSpacing: 6, textTransform: "uppercase" }}>{children}</div>
);

type P = { guides?: boolean };
const Outlined: React.FC<{ children: string; max: number; color: string }> = ({ children, max, color }) => (
  <div style={{ font: `900 ${fit(children, max)}px/0.92 ${T.font}`, letterSpacing: -4, color, whiteSpace: "nowrap", WebkitTextStroke: "16px #000", paintOrder: "stroke fill", textShadow: "0 14px 0 rgba(0,0,0,.55)" }}>{children}</div>
);
export const ThumbUrl: React.FC<P> = ({ guides }) => (
  <Frame glow="rgba(74,222,128,.28)" guides={guides}>
    <div style={{ transform: "rotate(-3deg)" }}>
      <Outlined max={200} color="#FFFFFF">7 CHARS =</Outlined>
      <Outlined max={190} color="#FACC15">3.5 TRILLION</Outlined>
      <Outlined max={190} color="#FACC15">LINKS?!</Outlined>
    </div>
    <div style={{ marginTop: 80, display: "flex", alignItems: "center", gap: 22, padding: "30px 48px", borderRadius: 999, background: "#1F2937",
      border: `5px solid ${T.ok}`, boxShadow: "0 0 60px rgba(74,222,128,.45), 0 30px 70px rgba(0,0,0,.55)", font: `800 72px ${T.mono}`, color: "#fff" }}>
      sho.rt/<span style={{ color: T.accent }}>kZ3pQ9x</span>
    </div>
    <div style={{ marginTop: 70 }}><Tag>URL SHORTENER</Tag></div>
  </Frame>
);
export const ThumbJsPrototypes: React.FC<P> = ({ guides }) => {
  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse 75% 55% at 50% 50%, #1a1a1a 0%, #0b0b0b 55%, #040404 100%)",
      }}
    >
      {/* TOP CATEGORY BADGE */}
      <div
        style={{
          position: "absolute",
          left: THUMB_SAFE.left,
          top: 185,
          width: W,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          zIndex: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ font: `700 24px ${T.mono}`, color: "#A1A1AA", letterSpacing: 3 }}>
            JAVASCRIPT ·
          </span>
          <span style={{ font: `700 24px ${T.mono}`, color: "#7AA7FF", letterSpacing: 3 }}>
            PROTOTYPES
          </span>
        </div>
        <span style={{ font: `700 24px ${T.mono}`, color: "#F2F2F2", letterSpacing: 1 }}>
          {STUDIO.handle}
        </span>
      </div>

      {/* 2-LINE CRISP HEADLINE */}
      <div
        style={{
          position: "absolute",
          left: THUMB_SAFE.left,
          top: 275,
          width: W,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          zIndex: 10,
        }}
      >
        <div
          style={{
            font: `900 ${fit(".prototype", 142)}px/0.96 ${T.font}`,
            letterSpacing: -3,
            color: "#F2F2F2",
            whiteSpace: "nowrap",
            WebkitTextStroke: "14px #040404",
            paintOrder: "stroke fill",
          }}
        >
          .prototype
        </div>
        <div
          style={{
            font: `900 ${fit("vs .__proto__", 142)}px/0.96 ${T.font}`,
            letterSpacing: -3,
            color: "#7AA7FF",
            whiteSpace: "nowrap",
            WebkitTextStroke: "14px #040404",
            paintOrder: "stroke fill",
            marginTop: 8,
          }}
        >
          vs .__proto__
        </div>
      </div>

      {/* HERO VISUAL: DOTTED PROTOTYPE CHAIN CARD */}
      <div
        style={{
          position: "absolute",
          left: THUMB_SAFE.left,
          top: 560,
          width: W,
          height: 660,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 24,
          zIndex: 8,
        }}
      >
        {/* Top JS + Instance pill */}
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              padding: "12px 22px",
              borderRadius: 18,
              background: "#0d1017",
              border: "1.5px dotted rgba(242,242,242,0.3)",
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}
          >
            <span style={{ color: "#f7df1e", fontWeight: 800, fontSize: 24 }}>JS</span>
            <span style={{ font: `700 22px ${T.mono}`, color: "#F2F2F2" }}>JS</span>
          </div>
          <div
            style={{
              padding: "12px 24px",
              borderRadius: 18,
              background: "#0d1017",
              border: "1.5px dotted rgba(122,167,255,0.45)",
              display: "flex",
              alignItems: "center",
            }}
          >
            <span style={{ font: `700 22px ${T.mono}`, color: "#F2F2F2" }}>
              const p1 = new Player(&quot;Alex&quot;)
            </span>
          </div>
        </div>

        {/* Dotted Prototype Chain Card */}
        <div
          style={{
            width: 800,
            padding: "28px 30px",
            borderRadius: 28,
            background: "#0d1017",
            border: "2px dotted rgba(122,167,255,0.55)",
            boxShadow: "0 24px 60px rgba(0,0,0,0.8)",
            display: "flex",
            flexDirection: "column",
            gap: 18,
            boxSizing: "border-box",
          }}
        >
          {/* Tier 1: p1 instance */}
          <div
            style={{
              padding: "20px 24px",
              borderRadius: 18,
              background: "rgba(255,255,255,0.03)",
              border: "1.5px dotted rgba(242,242,242,0.3)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <div style={{ font: `800 30px ${T.font}`, color: "#F2F2F2" }}>p1 (Instance)</div>
              <div style={{ font: `500 22px ${T.mono}`, color: "#A1A1AA", marginTop: 4 }}>
                {"{ name: 'Alex' }"}
              </div>
            </div>
            <span
              style={{
                padding: "8px 18px",
                borderRadius: 999,
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.16)",
                font: `600 20px ${T.mono}`,
                color: "#F2F2F2",
              }}
            >
              .__proto__ ↓
            </span>
          </div>

          {/* Tier 2: Player.prototype */}
          <div
            style={{
              padding: "20px 24px",
              borderRadius: 18,
              background: "rgba(122,167,255,0.1)",
              border: "1.5px dotted #7AA7FF",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <div style={{ font: `800 30px ${T.font}`, color: "#7AA7FF" }}>Player.prototype</div>
              <div style={{ font: `500 22px ${T.mono}`, color: "#F2F2F2", marginTop: 4 }}>
                {"{ attack() { ... } }"}
              </div>
            </div>
            <span
              style={{
                padding: "8px 18px",
                borderRadius: 999,
                background: "#7AA7FF",
                font: `700 20px ${T.mono}`,
                color: "#040404",
              }}
            >
              shared · 1x ↓
            </span>
          </div>

          {/* Tier 3: Object.prototype -> null */}
          <div
            style={{
              padding: "16px 24px",
              borderRadius: 16,
              background: "rgba(255,255,255,0.02)",
              border: "1.5px dotted rgba(242,242,242,0.25)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span style={{ font: `700 23px ${T.mono}`, color: "#A1A1AA" }}>Object.prototype</span>
            <span style={{ font: `700 21px ${T.mono}`, color: "#7AA7FF" }}>→ null</span>
          </div>
        </div>
      </div>

      {/* BOTTOM BADGE */}
      <div
        style={{
          position: "absolute",
          left: THUMB_SAFE.left,
          top: 1275,
          width: W,
          display: "flex",
          justifyContent: "center",
          zIndex: 12,
        }}
      >
        <div
          style={{
            padding: "18px 46px",
            borderRadius: 999,
            background: "#7AA7FF",
            boxShadow: "0 18px 48px rgba(122,167,255,0.28)",
            display: "flex",
            alignItems: "center",
          }}
        >
          <span
            style={{
              font: `800 42px/1 ${T.font}`,
              color: "#040404",
              letterSpacing: -0.5,
              whiteSpace: "nowrap",
            }}
          >
            PROTOTYPE CHAIN
          </span>
        </div>
      </div>

      {guides && <Guides />}
    </AbsoluteFill>
  );
};
