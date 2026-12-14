import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export type PaperSymbol =
  | "key"
  | "clock"
  | "phone"
  | "gate"
  | "map"
  | "comment"
  | "crown"
  | "book"
  | "briefcase"
  | "calendar"
  | "shield"
  | "scale"
  | "thread"
  | "home"
  | "route"
  | "person"
  | "school"
  | "loop"
  | "lock"
  | "check"
  | "tag"
  | "list"
  | "equal";

const Symbol: React.FC<{ kind: PaperSymbol; color: string }> = ({ kind, color }) => {
  const stroke = { fill: "none", stroke: color, strokeWidth: 7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 120 120" width="104" height="104" aria-hidden="true">
      {kind === "key" ? <><circle cx="37" cy="50" r="20" {...stroke} /><path d="M56 64 96 104m-17-17 11-11m-2 20 11-11" {...stroke} /></> : null}
      {kind === "clock" ? <><circle cx="60" cy="60" r="43" {...stroke} /><path d="M60 33v29l22 14" {...stroke} /></> : null}
      {kind === "phone" ? <><rect x="34" y="12" width="52" height="96" rx="8" {...stroke} /><path d="M48 24h24m-15 69h6" {...stroke} /><path d="M60 44c-9 0-15 7-15 15 0 11 15 27 15 27s15-16 15-27c0-8-6-15-15-15Zm0 10a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z" {...stroke} /></> : null}
      {kind === "gate" ? <><path d="M25 105V32a35 35 0 0 1 70 0v73M38 43v62m22-62v62m22-62v62" {...stroke} /><path d="M19 106h82" {...stroke} /></> : null}
      {kind === "map" ? <><path d="m15 26 29-12 32 12 29-12v82l-29 12-32-12-29 12z" {...stroke} /><path d="M44 14v82M76 26v82m-47-43 18-11 20 14 26-21" {...stroke} /></> : null}
      {kind === "comment" ? <><path d="M18 22h84v60H56l-24 19V82H18z" {...stroke} /><path d="M34 43h52m-52 18h37" {...stroke} /></> : null}
      {kind === "crown" ? <><path d="m18 39 22 17 20-31 20 31 22-17-8 54H26z" {...stroke} /><path d="M29 105h62" {...stroke} /></> : null}
      {kind === "book" ? <><path d="M18 22h35a12 12 0 0 1 12 12v70H31a13 13 0 0 0-13 13zM102 22H67v82h34a13 13 0 0 1 13 13V34a12 12 0 0 0-12-12Z" {...stroke} /></> : null}
      {kind === "briefcase" ? <><rect x="14" y="38" width="92" height="63" rx="8" {...stroke} /><path d="M42 38V23h36v15M14 60h92m-52-4v12h12V56" {...stroke} /></> : null}
      {kind === "calendar" ? <><rect x="16" y="25" width="88" height="80" rx="8" {...stroke} /><path d="M16 47h88M39 15v20m42-20v20m-44 34h12m14 0h12m-38 19h12m14 0h12" {...stroke} /></> : null}
      {kind === "shield" ? <><path d="M60 12 99 28v29c0 25-16 42-39 52C37 99 21 82 21 57V28z" {...stroke} /><path d="M43 59h34" {...stroke} /></> : null}
      {kind === "scale" ? <><path d="M60 19v76M37 33h46M28 99h64M60 95H37m23 0h23M37 33 20 65h34zm46 0L66 65h34z" {...stroke} /></> : null}
      {kind === "thread" ? <><circle cx="24" cy="30" r="9" {...stroke} /><circle cx="96" cy="45" r="9" {...stroke} /><circle cx="45" cy="96" r="9" {...stroke} /><path d="m33 33 53 10M31 39l10 48m47-35L51 91" {...stroke} /></> : null}
      {kind === "home" ? <><path d="m14 56 46-39 46 39M26 50v56h68V50M48 106V72h24v34" {...stroke} /></> : null}
      {kind === "route" ? <><path d="M22 100c26-20 1-50 34-56s27-20 43-25" {...stroke} /><circle cx="22" cy="100" r="8" {...stroke} /><path d="m87 17 12 2-2 12" {...stroke} /><circle cx="97" cy="19" r="7" {...stroke} /></> : null}
      {kind === "person" ? <><circle cx="60" cy="35" r="18" {...stroke} /><path d="M26 105c2-24 14-38 34-38s32 14 34 38" {...stroke} /></> : null}
      {kind === "school" ? <><path d="m12 45 48-30 48 30M23 44v61h74V44M43 105V68h34v37M38 53h1m20 0h1m20 0h1" {...stroke} /></> : null}
      {kind === "loop" ? <><path d="M94 41a39 39 0 0 0-68-10L17 43m0 0 2-21m-2 21 21-1M26 78a39 39 0 0 0 68 10l9-12m0 0-2 21m2-21-21 1" {...stroke} /></> : null}
      {kind === "lock" ? <><rect x="25" y="51" width="70" height="54" rx="8" {...stroke} /><path d="M39 51V36a21 21 0 0 1 42 0v15m-21 19v16" {...stroke} /></> : null}
      {kind === "check" ? <><circle cx="60" cy="60" r="44" {...stroke} /><path d="m36 60 17 18 34-38" {...stroke} /></> : null}
      {kind === "tag" ? <><path d="M18 27h50l34 33-38 38-46-46z" {...stroke} /><circle cx="42" cy="48" r="5" {...stroke} /></> : null}
      {kind === "list" ? <><path d="M42 29h58M42 60h58M42 91h58" {...stroke} /><circle cx="22" cy="29" r="4" fill={color} /><circle cx="22" cy="60" r="4" fill={color} /><circle cx="22" cy="91" r="4" fill={color} /></> : null}
      {kind === "equal" ? <><path d="M27 43h66M27 77h66" {...stroke} /></> : null}
    </svg>
  );
};

export const PaperCard: React.FC<{
  title: string;
  caption?: string;
  symbol?: PaperSymbol;
  image?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  at: number;
  out: number;
  rot?: number;
  color?: string;
  enter?: "drop" | "left" | "right" | "rise";
}> = ({ title, caption, symbol, image, x, y, w, h, at, out, rot = -2, color = "#a45b35", enter = "drop" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at, fps, config: { damping: 14, stiffness: 120, mass: 0.8 } });
  const opacity = interpolate(frame, [at, at + 7, out - 8, out], [0, 1, 1, 0], CLAMP);
  const translateX = enter === "left" ? interpolate(p, [0, 1], [-720, 0]) : enter === "right" ? interpolate(p, [0, 1], [720, 0]) : 0;
  const translateY = enter === "rise" ? interpolate(p, [0, 1], [520, 0]) : enter === "drop" ? interpolate(p, [0, 1], [-600, 0]) : 0;
  const rotation = rot + interpolate(p, [0, 1], [enter === "left" ? -8 : 8, 0]);

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        boxSizing: "border-box",
        padding: "20px 16px 16px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 7,
        overflow: "hidden",
        opacity,
        transform: `translate(${translateX}px, ${translateY}px) rotate(${rotation}deg)`,
        background: "linear-gradient(145deg, #fff5dc 0%, #f0dfbb 70%, #e8d2a7 100%)",
        border: "2px solid rgba(112, 78, 42, .42)",
        borderRadius: 5,
        boxShadow: "0 20px 34px rgba(13, 9, 5, .42), inset 0 1px 0 rgba(255,255,255,.82)",
        zIndex: 5,
      }}
    >
      <div style={{ position: "absolute", top: 10, left: 12, width: 13, height: 13, borderRadius: 10, background: "#8b7055", boxShadow: "inset 0 2px 3px rgba(0,0,0,.45), 0 1px 0 rgba(255,255,255,.7)" }} />
      <div style={{ position: "absolute", right: 0, top: 0, width: 28, height: 28, background: "linear-gradient(225deg, #d0b787 0 49%, #f4e5c4 51%)", boxShadow: "-2px 2px 3px rgba(64,43,20,.18)" }} />
      {image ? (
        <Img src={staticFile(image)} style={{ width: "min(100%, 190px)", height: "48%", objectFit: "contain", filter: "drop-shadow(0 8px 8px rgba(33,22,12,.24))" }} />
      ) : symbol ? (
        <div style={{ height: 104, display: "flex", alignItems: "center", justifyContent: "center", filter: "drop-shadow(0 3px 1px rgba(50,30,15,.12))" }}>
          <Symbol kind={symbol} color={color} />
        </div>
      ) : null}
      <div style={{ fontFamily: "AntonLocal, Impact, sans-serif", fontSize: w > 500 ? 42 : 30, lineHeight: 1.02, textAlign: "center", textTransform: "uppercase", color: "#30251b", maxWidth: "100%" }}>
        {title}
      </div>
      {caption ? <div style={{ fontFamily: "Georgia, serif", fontSize: 28, lineHeight: 1.1, textAlign: "center", color: "#5e4937", maxWidth: "100%" }}>{caption}</div> : null}
      <div style={{ position: "absolute", inset: 9, border: "1px solid rgba(104,75,45,.18)", pointerEvents: "none" }} />
    </div>
  );
};
