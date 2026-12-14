import React from "react";
import { Easing, Img, interpolate, interpolateColors, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { El } from "../types";
import { theme as T } from "../theme";
import { clamp, enter, fade } from "../anim";
import { Arch } from "./Arch";
import { Browser } from "./Browser";
import { Logos } from "./Logos";
import { UrlBar } from "./UrlBar";
import { UpiStory } from "./UpiStory";
import { XrayBody } from "./XrayBody";
import { Organ } from "./Organ";
import { FlowMap } from "./FlowMap";
import { DataCard } from "./DataCard";
import { Screen } from "./Screen";
import { SqlTables } from "./SqlTables";
import { Stream } from "./Stream";
import { PnrCard, QuotaQueues, BerthGrid } from "./Irctc";
import { CoachMap } from "./CoachMap";
import { Stage } from "./Stage";
import { UpiPhone } from "./UpiPhone";
import { NetSettle } from "./NetSettle";
import { Predict } from "./Predict";
import { Galaxy } from "./Galaxy";
import { Body3D } from "./Body3D";
import { Particles } from "./Particles";
import { ModelFlow } from "./ModelFlow";
import { Helix } from "./Helix";
import { XrayAnatomy } from "./XrayAnatomy";
import { MarketSplit } from "./MarketSplit";
import { ValuationTwist } from "./ValuationTwist";
import { FundamentalRule } from "./FundamentalRule";
import { SecFiling } from "./SecFiling";
import { IpoRace } from "./IpoRace";
import { LineChart } from "./LineChart";
import { ConsoleDashboard25D } from "./ConsoleDashboard25D";
import { CdnPushPixi } from "./CdnPushPixi";
import { KeyVault3D } from "./KeyVault3D";
import { MidnightDropSvg } from "./MidnightDropSvg";
import { DrmOutro } from "./DrmOutro";
import { IpoHookWorld } from "./IpoHookWorld";
import { IpoScaleTowers } from "./IpoScaleTowers";
import { CapitalFlowMap } from "./CapitalFlowMap";
import { BubblePop3D } from "./BubblePop3D";
import { ChinaCrashViz } from "./ChinaCrashViz";
import { PolyglotArchitecture } from "./PolyglotArchitecture";
import { HookInterview } from "./HookInterview";
import { LocketPendant } from "./LocketPendant";
import { PollutionSimPixi } from "./PollutionSimPixi";
import { LocketHero } from "./LocketHero";
import { LocketCutaway } from "./LocketCutaway";
import { WearerBubbleHero } from "./WearerBubbleHero";
import { N95ComparisonHero } from "./N95ComparisonHero";
import { TabletopScene } from "./TabletopScene";
import { EventLoop, LoopCycle } from "./EventLoop";
import { EventStage } from "./EventStage";
import { HoistStage } from "./HoistStage";
import { ScopeStage } from "./ScopeStage";
import { V8Stage } from "./V8Stage";
import { CricketStage } from "./CricketStage";
import { FastagLane, FastagCutaway, FastagEdgeCache, FastagNetcPipeline, FastagSmsHero } from "./FastagComponents";

const box = (border: string, extra: React.CSSProperties = {}): React.CSSProperties => ({
  font: `700 56px ${T.font}`, ...T.glass, border: `4px solid ${border}`, borderRadius: 24, padding: "26px 36px", textAlign: "center", color: T.text, ...extra,
});
const Arrow: React.FC<{ size?: number }> = ({ size = 58 }) => (
  <div style={{ fontSize: size, color: T.accent, textAlign: "center", lineHeight: 1, margin: "6px 0" }}>↓</div>
);

/** Renders one element. `at` = absolute time (s) it should appear. */
export const Element: React.FC<{ el: El; at: number; starts: number[] }> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const p = enter(frame, fps, at);
  // focus: once the next sentence starts, earlier elements step back (unless they're the stage or a rule)
  const next = starts[el.s + 1];
  const stays = el.keep || el.kind === "arch" || el.kind === "browser" || el.kind === "logos" || el.kind === "urlBar" || el.kind === "upiStory" || el.kind === "xrayBody" || el.kind === "organ" || el.kind === "flowMap" || el.kind === "dataCard" || el.kind === "screen" || el.kind === "sqlTables" || el.kind === "stream" || el.kind === "pnrCard" || el.kind === "coachMap" || el.kind === "stage" || el.kind === "quotaQueues" || el.kind === "berthGrid" || el.kind === "upiPhone" || el.kind === "netSettle" || el.kind === "predict" || el.kind === "galaxy" || el.kind === "body3d" || el.kind === "particles" || el.kind === "helix" || el.kind === "xray" || el.kind === "modelFlow" || el.kind === "title" || el.kind === "sticker" || el.kind === "marketSplit" || el.kind === "valuationTwist" || el.kind === "fundamentalRule" || el.kind === "secFiling" || el.kind === "ipoRace" || el.kind === "lineChart" || el.kind === "consoleDashboard25D" || el.kind === "cdnPushPixi" || el.kind === "keyVault3D" || el.kind === "midnightDropSvg" || el.kind === "drmOutro" || el.kind === "ipoHookWorld" || el.kind === "ipoScale" || el.kind === "capitalFlowMap" || el.kind === "bubblePop3D" || el.kind === "chinaCrashViz" || el.kind === "polyglotArch" || el.kind === "hookInterview" || el.kind === "locketPendant" || el.kind === "locketProductHero" || el.kind === "locketCutaway" || el.kind === "wearerBubbleHero" || el.kind === "n95ComparisonHero" || el.kind === "anionSimulation" || el.kind === "pollutionSim" || el.kind === "tabletopScene" || el.kind === "eventLoop" || el.kind === "loopCycle" || el.kind === "hoistStage" || el.kind === "scopeStage" || el.kind === "v8Stage" || el.kind === "cricketStage" || el.kind === "fastagLane" || el.kind === "fastagCutaway" || el.kind === "fastagEdgeCache" || el.kind === "fastagNetcPipeline" || el.kind === "fastagSmsHero" || (el.kind === "image" && el.fit === "contain");
  const focus = stays || next === undefined ? 1 : interpolate(t, [next, next + 0.35], [1, 0.3], clamp);
  const wrap: React.CSSProperties = {
    opacity: el.kind === "image" && el.slide ? focus : fade(frame, fps, at) * focus,
    transform: el.kind === "image" && el.slide ? undefined : `translateY(${(1 - p) * 60}px) scale(${(0.94 + 0.06 * p) * (0.97 + 0.03 * focus)})`,
  };
  const glow = 40 + 25 * Math.sin(t * 5);
  // gradient-filled text with one light sweep across it shortly after it appears
  const sweep = interpolate(t, [at + 0.35, at + 1.15], [160, -60], clamp);
  const sheen = (fill: string): React.CSSProperties => ({
    backgroundImage: `linear-gradient(105deg, transparent 42%, rgba(255,255,255,.85) 50%, transparent 58%), ${fill}`,
    backgroundSize: "260% 100%, 100% 100%", backgroundPosition: `${sweep}% 0, 0 0`, backgroundRepeat: "no-repeat",
    WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
  });

  const inner = (() => {
    switch (el.kind) {
      case "chip":
        // shrink long code so it stays on one line (mono ≈ 0.6em per char, ~720px inside the box)
        return <div style={{ font: `700 ${Math.min(84, Math.floor(720 / (0.6 * ((el.prefix ?? "").length + el.code.length))))}px ${T.mono}`, whiteSpace: "nowrap", ...T.glass, border: `4px solid ${T.accent}`, borderRadius: 28, padding: 40, textAlign: "center", boxShadow: `0 0 60px rgba(${T.accentRgb},.35)`, color: T.text }}>{el.prefix ? <span>{el.prefix} </span> : null}<span style={{ color: T.accent }}>{el.code}</span></div>;
      case "ghostStack":
        return <div style={{ display: "flex", flexDirection: "column", gap: 18, alignItems: "center" }}>{el.items.map((x) => <div key={x} style={{ width: "62%", font: `700 46px ${T.font}`, textAlign: "center", border: `3px dashed ${T.dim}`, color: T.muted, borderRadius: 18, padding: 22 }}>{x}</div>)}</div>;
      case "title": {
        const longest = Math.max(el.lines[0].length, el.lines[1].length);
        const autoSize = Math.min(108, Math.floor(780 / (longest * 0.65)));
        const fontSize = el.size ?? autoSize;
        return (
          <div style={{ fontFamily: T.font, fontSize, lineHeight: 1.05, fontWeight: 800, letterSpacing: -3, filter: "drop-shadow(0 8px 24px rgba(0,0,0,.5))", textAlign: "center" }}>
            <span style={{ ...sheen(T.textFill), whiteSpace: "nowrap" }}>{el.lines[0]}</span>
            <br />
            <span style={{ ...sheen(T.accentFill), whiteSpace: "nowrap" }}>{el.lines[1]}</span>
          </div>
        );
      }
      case "pill":
        return <div style={{ display: "inline-block", font: `700 42px ${T.mono}`, color: T.accent, border: `3px solid ${T.accent}`, borderRadius: 999, padding: "16px 34px", boxShadow: T.glow, textShadow: T.textGlow }}>{el.text}</div>;
      case "box": {
        const tone = el.tone ?? "default";
        const border = tone === "dim" ? T.dim : tone === "ok" ? T.ok : T.accent;
        return (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {el.arrowAbove && <Arrow />}
            <div style={box(border, { color: tone === "ok" ? T.ok : tone === "dim" ? T.sub : T.text, fontSize: el.small ? 44 : 56, ...(tone === "hot" ? { background: `rgba(${T.accentRgb},.16)`, boxShadow: `0 0 ${glow}px rgba(${T.accentRgb},.5)` } : {}) })}>{el.text}</div>
          </div>
        );
      }
      case "bars": {
        const max = Math.max(...el.rows.map((r) => r.value));
        return (
          <div style={{ display: "grid", gridTemplateColumns: "200px 1fr", gap: "26px 24px", alignItems: "center", marginTop: 30 }}>
            {el.rows.map((r) => {
              const grow = interpolate(t, [at + 0.3, at + 1.2], [0.03, Math.max(0.03, r.value / max)], clamp);
              const full = r.value === max;
              const fill = el.ramp ? (r.value >= 90 ? T.danger : r.value >= 60 ? T.warn : T.ok) : full ? T.accent : T.dim;
              return (
                <React.Fragment key={r.label}>
                  <div style={{ font: `700 46px ${T.font}`, color: T.sub }}>{r.label}</div>
                  <div style={{ height: 84, borderRadius: 14, width: `${grow * 100}%`, background: fill, boxShadow: el.ramp && r.value >= 90 ? `0 0 ${glow}px ${T.danger}88` : undefined, position: "relative" }}>
                    <span style={{ position: "absolute", right: full ? 20 : -70, top: 12, font: `800 52px ${T.font}`, color: full ? T.bg : T.text }}>{r.value}</span>
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        );
      }
      case "stamp": {
        const k = interpolate(t, [at, at + 0.35], [0, 1], clamp);
        return <div style={{ textAlign: "center", marginTop: 40 }}><span style={{ display: "inline-block", font: `900 96px ${T.font}`, color: T.danger, border: `8px solid ${T.danger}`, borderRadius: 20, padding: "14px 40px", letterSpacing: 4, transform: `rotate(-6deg) scale(${1.8 - 0.8 * k})`, opacity: k }}>{el.text}</span></div>;
      }
      case "code": {
        // fit the longest line on one row (mono glyph ≈ 0.6em; 840 box − 88 padding); never above 70px
        const longest = Math.max(...el.lines.map((l) => l.text.length));
        const fs = Math.max(26, Math.min(70, Math.floor(752 / (0.61 * longest))));
        return (
          <div style={{ font: `700 ${fs}px ${T.mono}`, whiteSpace: "pre", ...T.glass, border: `3px solid ${T.line}`, borderRadius: 24, padding: "40px 44px", lineHeight: 1.35, color: T.text }}>
            {el.lines.map((l, i) => <div key={i} style={{ color: l.tone === "accent" ? T.accent : l.tone === "muted" ? T.muted : T.text, fontSize: l.big ? 96 : undefined }}>{l.text}</div>)}
          </div>
        );
      }
      case "charset":
        return (
          <div style={{ display: "flex", gap: 18, alignItems: "center", flexWrap: "wrap", font: `700 56px ${T.mono}`, color: T.text }}>
            {el.groups.map((g) => <span key={g} style={{ ...T.glass, border: `3px solid ${T.dim}`, borderRadius: 16, padding: "14px 22px" }}>{g}</span>)}
            <b style={{ color: T.accent, fontSize: 64 }}>{el.total}</b>
          </div>
        );
      case "bigStat":
        return <div style={{ fontFamily: T.font, fontSize: 150, fontWeight: 900, letterSpacing: -4, filter: "drop-shadow(0 8px 24px rgba(0,0,0,.5))" }}><span style={sheen(T.textFill)}>{el.base}<sup style={{ fontSize: 70 }}>{el.exp}</sup> ≈ </span><span style={sheen(T.accentFill)}>{el.result}</span></div>;
      case "kv":
        return (
          <div style={{ border: `4px solid ${T.accent}`, borderRadius: 24, overflow: "hidden", font: `700 40px ${T.mono}` }}>
            {[el.header ?? (["key", "value"] as [string, string]), ...el.rows].map(([k, v], i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: el.cols ? `${el.cols[0]} ${el.cols[1]}` : "330px 1fr", padding: "26px 30px", gap: 20, background: i === 0 ? T.accent : undefined, color: i === 0 ? T.bg : T.text, borderTop: i ? `2px solid ${T.line}` : undefined, opacity: i > 0 && el.highlight !== undefined && i - 1 !== el.highlight ? 0.5 : 1 }}>
                <span style={{ color: i === 0 ? T.bg : i - 1 === el.highlight ? T.accent : T.text, minWidth: 0, overflowWrap: "anywhere" }}>{k}</span>
                <span style={{ fontSize: i ? 34 : 40, color: i ? T.sub : T.bg, alignSelf: "center", wordBreak: "break-word", textAlign: el.cols ? "right" : undefined }}>{v}</span>
              </div>
            ))}
          </div>
        );
      case "warn":
        return <div style={{ font: `800 60px ${T.font}`, color: T.danger, background: "rgba(244,63,94,.1)", border: `4px solid ${T.danger}`, borderRadius: 22, padding: 30, textAlign: "center" }}>{el.text}</div>;
      case "stack":
        return (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {el.items.map((it, i) => {
              const q = enter(frame, fps, at + it.delay);
              return (
                <div key={it.text} style={{ opacity: fade(frame, fps, at + it.delay), transform: `translateY(${(1 - q) * 50}px)` }}>
                  {i > 0 && <Arrow size={42} />}
                  <div style={box(T.accent, { fontSize: 52, padding: 20, ...(it.hot ? { background: `rgba(${T.accentRgb},.16)`, boxShadow: `0 0 ${glow}px rgba(${T.accentRgb},.5)` } : {}) })}>{it.text}</div>
                </div>
              );
            })}
          </div>
        );
      case "follow":
        return (
          <div style={box(T.accent, { font: `800 66px/1.25 ${T.font}`, padding: 44, boxShadow: `0 0 50px rgba(${T.accentRgb},.2)` })}>
            {el.label ? (
              <span style={{ color: T.accent }}>{el.label}</span>
            ) : (
              <>Follow <span style={{ color: T.accent }}>{el.handle}</span></>
            )}
            <br />
            <span style={{ fontSize: 44, fontWeight: 600, color: T.sub }}>{el.sub}</span>
          </div>
        );
      case "image": {
        const contain = el.fit === "contain";
        const float = el.shadow ? Math.sin((t - at) * 2.5) * 6 : 0;
        const stampScale = el.stamp
          ? spring({ frame: frame - Math.round(at * fps), fps, config: { damping: 12, stiffness: 220, mass: 0.8 } })
          : 1;
        const slideSpring = el.slide
          ? spring({ frame: frame - Math.round(at * fps), fps, config: { damping: 18, stiffness: 105, mass: 1.1 } })
          : 1;
        const slideDist = el.slide === "left" ? -1200 : el.slide === "bottom" ? 0 : 1200;
        const slideYDist = el.slide === "bottom" ? 900 : 0;
        const slideX = (1 - slideSpring) * slideDist;
        const slideY = (1 - slideSpring) * slideYDist;
        const rollTilt = el.slide ? (1 - slideSpring) * (el.slide === "left" ? -3.5 : 3.5) : 0;
        const rot = (el.rotate ?? (el as any).rotation ?? 0) + rollTilt;
        const baseScale = el.scale ?? 1;
        const shiftX = (el.shiftX ?? 0) + slideX;
        const shiftY = (el.shiftY ?? 0) + slideY;
        const transform = el.stamp
          ? `translate(${shiftX}px, ${shiftY}px) scale(${(0.4 + 0.6 * stampScale) * baseScale}) rotate(${rot}deg)`
          : `translate(${shiftX}px, ${shiftY + float}px) scale(${baseScale}) rotate(${rot}deg)`;
        return (
          <div
            style={{
              position: "relative",
              width: el.width ?? "100%",
              height: el.height,
              marginTop: el.marginTop,
              padding: el.padding,
              background: el.bg,
              borderRadius: el.radius ?? (contain ? 0 : 24),
              overflow: contain && !el.radius ? "visible" : "hidden",
              border: el.bg || !contain ? `3px solid ${el.bg ? "rgba(255,255,255,0.18)" : T.line}` : undefined,
              boxShadow: el.bg ? `0 24px 60px rgba(0,0,0,0.6), 0 0 40px ${el.glow ?? `rgba(${T.accentRgb},0.35)`}` : undefined,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              transform,
            }}
          >
            <Img
              src={staticFile(el.src)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: el.fit ?? "cover",
                objectPosition: el.focus ?? (contain ? "center" : "50% 35%"),
                filter: el.shadow
                  ? `drop-shadow(0 25px 45px rgba(0,0,0,.35)) drop-shadow(0 0 40px ${el.glow ?? `rgba(${T.accentRgb},.25)`})`
                  : undefined,
              }}
            />
            {el.credit && (
              <div style={{ position: "absolute", right: 0, bottom: 0, font: `500 20px ${T.mono}`, color: T.sub, background: "rgba(2,6,23,.75)", padding: "6px 12px", borderTopLeftRadius: 10 }}>{el.credit}</div>
            )}
          </div>
        );
      }
      case "duo": {
        const floatLeft = Math.sin((t - at) * 2.4) * 6;
        const floatRight = Math.cos((t - at) * 2.4) * 6;
        const h = el.height ?? 440;
        return (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: el.vs ? 24 : 40,
              width: "100%",
            }}
          >
            {/* Left Card */}
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                transform: `translateY(${floatLeft}px)`,
              }}
            >
              <div
                style={{
                  width: "100%",
                  height: h,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Img
                  src={staticFile(el.left.src)}
                  style={{
                    maxWidth: "100%",
                    maxHeight: "100%",
                    objectFit: "contain",
                    filter: `drop-shadow(0 20px 40px rgba(0,0,0,0.5)) drop-shadow(0 0 35px ${el.left.glow ?? `rgba(${T.accentRgb},0.28)`})`,
                  }}
                />
              </div>
              {el.left.label && (
                <div style={{ marginTop: 14, font: `800 36px ${T.font}`, color: T.text, textAlign: "center" }}>
                  {el.left.label}
                </div>
              )}
              {el.left.badge && (
                <div style={{ marginTop: 8, font: `700 24px ${T.mono}`, color: T.accent, background: `rgba(${T.accentRgb},0.12)`, padding: "4px 16px", borderRadius: 12, border: `1px solid rgba(${T.accentRgb},0.3)` }}>
                  {el.left.badge}
                </div>
              )}
            </div>

            {/* VS Badge */}
            {el.vs && (
              <div
                style={{
                  font: `900 48px ${T.font}`,
                  color: T.danger,
                  textShadow: "0 0 25px rgba(239,68,68,0.7)",
                  transform: `scale(${1 + 0.05 * Math.sin(t * 5)})`,
                }}
              >
                VS
              </div>
            )}

            {/* Right Card */}
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                transform: `translateY(${floatRight}px)`,
              }}
            >
              <div
                style={{
                  width: "100%",
                  height: h,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Img
                  src={staticFile(el.right.src)}
                  style={{
                    maxWidth: "100%",
                    maxHeight: "100%",
                    objectFit: "contain",
                    filter: `drop-shadow(0 20px 40px rgba(0,0,0,0.5)) drop-shadow(0 0 35px ${el.right.glow ?? `rgba(${T.accentRgb},0.28)`})`,
                  }}
                />
              </div>
              {el.right.label && (
                <div style={{ marginTop: 14, font: `800 36px ${T.font}`, color: T.text, textAlign: "center" }}>
                  {el.right.label}
                </div>
              )}
              {el.right.badge && (
                <div style={{ marginTop: 8, font: `700 24px ${T.mono}`, color: T.accent, background: `rgba(${T.accentRgb},0.12)`, padding: "4px 16px", borderRadius: 12, border: `1px solid rgba(${T.accentRgb},0.3)` }}>
                  {el.right.badge}
                </div>
              )}
            </div>
          </div>
        );
      }
      case "person": {
        const D = 330;
        const zoom = interpolate(t, [at, at + 8], [1.04, 1.16], clamp); // slow push-in
        const tag = enter(frame, fps, at + 0.35);
        const sub = enter(frame, fps, at + 0.55);
        return (
          <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
            <div style={{ position: "relative", width: D, height: D, flexShrink: 0 }}>
              <div style={{ position: "absolute", inset: -10, borderRadius: "50%", border: `5px solid ${T.accent}`, boxShadow: `0 0 ${glow}px rgba(${T.accentRgb},.45)` }} />
              <div style={{ width: D, height: D, borderRadius: "50%", overflow: "hidden", background: T.panel }}>
                <Img src={staticFile(el.src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: el.focus ?? "50% 30%", transform: `scale(${zoom})`, filter: "saturate(0.85) contrast(1.05)" }} />
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, minWidth: 0 }}>
              <div style={{ transform: `translateX(${(1 - tag) * -40}px)`, opacity: tag, borderLeft: `8px solid ${T.accent}`, paddingLeft: 20 }}>
                <div style={{ font: `800 60px/1.05 ${T.font}`, color: T.text }}>{el.name}</div>
              </div>
              <div style={{ transform: `translateX(${(1 - sub) * -40}px)`, opacity: sub, paddingLeft: 28, font: `700 32px ${T.mono}`, color: T.accent, letterSpacing: 1 }}>{el.role}</div>
              {el.credit && <div style={{ paddingLeft: 28, font: `500 19px ${T.mono}`, color: T.muted, opacity: sub }}>{el.credit}</div>}
            </div>
          </div>
        );
      }
      case "quote":
        return (
          <div style={{ position: "relative", ...T.glass, borderRadius: 24, border: `3px solid ${T.line}`, padding: "56px 44px 34px 44px" }}>
            <div style={{ position: "absolute", top: -48, left: 30, font: `900 170px/1 ${T.font}`, color: T.accent }}>“</div>
            <div style={{ font: `italic 800 64px/1.15 ${T.font}`, color: T.text, letterSpacing: -1 }}>{el.text}</div>
            <div style={{ marginTop: 20, font: `600 30px ${T.mono}`, color: T.muted }}>— {el.by}</div>
          </div>
        );
      case "sticker": {
        const size = el.size ?? 200;
        const pop = spring({ frame: frame - Math.round(at * fps), fps, config: { damping: 9, stiffness: 180, mass: 0.7 } });
        const bob = Math.sin((t - at) * 2.2) * 10;
        const tilt = (el.tilt ?? (el.place === "left" ? -10 : 10)) * (1 - pop) * 2 + Math.sin((t - at) * 1.6) * 3;
        const img = (
          <Img src={staticFile(`stickers/${el.name}.png`)} style={{
            width: size, height: size, opacity: Math.min(1, pop * 2),
            transform: `translateY(${bob}px) rotate(${tilt}deg) scale(${pop})`,
            filter: "drop-shadow(0 18px 22px rgba(0,0,0,.45))",
          }} />
        );
        return <div style={{ display: "flex", justifyContent: "center" }}>{img}</div>;
      }
      case "body3d":
        return <Body3D el={el} at={at} starts={starts} />;
      case "galaxy":
        return <Galaxy el={el} at={at} />;
      case "particles":
        return <Particles el={el} at={at} />;
      case "helix":
        return <Helix el={el} at={at} />;
      case "xray":
        return (
          <div style={{ display: "flex", justifyContent: "center" }}>
            <XrayAnatomy
              height={el.height ?? 540}
              highlight={el.highlight}
              activePart={el.activePart}
            />
          </div>
        );
      case "predict":
        return <Predict el={el} at={at} />;
      case "modelFlow":
        return <ModelFlow el={el} at={at} />;
      case "urlBar":
        return <UrlBar el={el} at={at} />;
      case "xrayBody":
        return <XrayBody el={el} at={at} starts={starts} />;
      case "stage":
        return <Stage el={el} at={at} starts={starts} />;
      case "coachMap":
        return <CoachMap el={el} at={at} starts={starts} />;
      case "pnrCard":
        return <PnrCard el={el} at={at} starts={starts} />;
      case "quotaQueues":
        return <QuotaQueues el={el} at={at} starts={starts} />;
      case "berthGrid":
        return <BerthGrid el={el} at={at} starts={starts} />;
      case "stream":
        return <Stream el={el} at={at} starts={starts} />;
      case "sqlTables":
        return <SqlTables el={el} at={at} starts={starts} />;
      case "screen":
        return <Screen el={el} at={at} starts={starts} />;
      case "dataCard":
        return <DataCard el={el} at={at} starts={starts} />;
      case "flowMap":
        return <FlowMap el={el} at={at} starts={starts} />;
      case "organ":
        return <Organ el={el} at={at} starts={starts} />;
      case "upiStory":
        return <UpiStory el={el} at={at} starts={starts} />;
      case "upiPhone":
        return <UpiPhone el={el} at={at} starts={starts} />;
      case "netSettle":
        return <NetSettle el={el} at={at} starts={starts} />;
      case "logos":
        return <Logos el={el} at={at} starts={starts} />;
      case "eventLoop":
        return <EventLoop el={el} at={at} starts={starts} />;
      case "hoistStage":
        return <HoistStage el={el} at={at} starts={starts} />;
      case "scopeStage":
        return <ScopeStage el={el} at={at} starts={starts} />;
      case "v8Stage":
        return <V8Stage el={el} at={at} starts={starts} />;
      case "eventStage":
        return <EventStage el={el} at={at} starts={starts} />;
      case "cricketStage":
        return <CricketStage el={el} at={at} starts={starts} />;
      case "loopCycle":
        return <LoopCycle el={el} at={at} starts={starts} />;
      case "browser":
        return <Browser el={el} at={at} starts={starts} />;
      case "arch":
        return <Arch el={el} at={at} starts={starts} />;
      case "marketSplit":
        return <MarketSplit el={el} at={at} starts={starts} />;
      case "valuationTwist":
        return <ValuationTwist el={el} at={at} starts={starts} />;
      case "fundamentalRule":
        return <FundamentalRule el={el} at={at} starts={starts} />;
      case "secFiling":
        return <SecFiling el={el} at={at} starts={starts} />;
      case "ipoRace":
        return <IpoRace el={el} at={at} starts={starts} />;
      case "lineChart":
        return <LineChart el={el} at={at} starts={starts} />;
      case "consoleDashboard25D":
        return <ConsoleDashboard25D el={el} at={at} starts={starts} />;
      case "cdnPushPixi":
        return <CdnPushPixi el={el} at={at} starts={starts} />;
      case "keyVault3D":
        return <KeyVault3D el={el} at={at} starts={starts} />;
      case "midnightDropSvg":
        return <MidnightDropSvg el={el} at={at} starts={starts} />;
      case "drmOutro":
        return <DrmOutro el={el} at={at} starts={starts} />;
      case "ipoHookWorld":
        return <IpoHookWorld el={el} at={at} starts={starts} />;
      case "ipoScale":
        return <IpoScaleTowers el={el} at={at} starts={starts} />;
      case "capitalFlowMap":
        return <CapitalFlowMap el={el} at={at} starts={starts} />;
      case "bubblePop3D":
        return <BubblePop3D el={el} at={at} starts={starts} />;
      case "chinaCrashViz":
        return <ChinaCrashViz el={el} at={at} starts={starts} />;
      case "polyglotArch":
        return <PolyglotArchitecture el={el} at={at} starts={starts} />;
      case "hookInterview":
        return <HookInterview el={el} at={at} starts={starts} />;
      case "locketPendant":
        return <LocketPendant el={el} at={at} starts={starts} />;
      case "locketProductHero":
        return <LocketHero el={el} at={at} starts={starts} />;
      case "locketCutaway":
        return <LocketCutaway el={el} at={at} starts={starts} />;
      case "wearerBubbleHero":
        return <WearerBubbleHero el={el} at={at} starts={starts} />;
      case "n95ComparisonHero":
        return <N95ComparisonHero el={el} at={at} starts={starts} />;
      case "anionSimulation":
      case "pollutionSim":
        return <PollutionSimPixi el={el} at={at} starts={starts} />;
      case "tabletopScene":
        return <TabletopScene el={el} at={at} starts={starts} />;
      case "fastagLane":
        return <FastagLane at={at} starts={starts} scanAt={el.scanAt} barrierAt={el.barrierAt} carSpeed={el.carSpeed} height={el.height} />;
      case "fastagCutaway":
        return <FastagCutaway at={at} starts={starts} pulseAt={el.pulseAt} backscatterAt={el.backscatterAt} height={el.height} />;
      case "fastagEdgeCache":
        return <FastagEdgeCache at={at} starts={starts} checkAt={el.checkAt} allowAt={el.allowAt} height={el.height} />;
      case "fastagNetcPipeline":
        return <FastagNetcPipeline at={at} starts={starts} stepAt={el.stepAt} height={el.height} />;
      case "fastagSmsHero":
        return <FastagSmsHero at={at} starts={starts} smsAt={el.smsAt} height={el.height} />;
      case "counter": {
        const dur = el.dur ?? 1.2;
        const k = interpolate(t, [at, at + dur], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
        const v = el.from > 0 && el.to > 0 ? el.from * Math.pow(el.to / el.from, k) : el.from + (el.to - el.from) * k;
        const color = el.danger ? interpolateColors(k, [0, 0.6, 1], [T.accent, T.warn, T.danger]) : T.accent;
        return (
          <div style={{ textAlign: "center" }}>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: 18 }}>
              <div style={{ font: `900 140px ${T.font}`, letterSpacing: -4, color, fontVariantNumeric: "tabular-nums", textShadow: `0 0 ${k * 50}px ${color}66` }}>
                {Math.round(v).toLocaleString("en-IN")}
              </div>
              {el.unit && <div style={{ font: `800 64px ${T.font}`, color, opacity: 0.9 }}>{el.unit}</div>}
            </div>
            {el.label && <div style={{ font: `700 40px ${T.mono}`, color: T.sub, letterSpacing: 6, marginTop: -6 }}>{el.label}</div>}
          </div>
        );
      }
      case "otpCard": {
        const elapsed = Math.max(0, t - at);
        const remaining = Math.max(1, Math.ceil(30 - (elapsed % 30)));
        const progress = remaining / 30;
        const radius = 28;
        const circ = 2 * Math.PI * radius;
        const strokeDashoffset = circ * (1 - progress);
        const ringColor = remaining <= 5 ? T.danger : remaining <= 10 ? T.warn : T.accent;
        const codeStr = el.code.length === 6 ? `${el.code.slice(0, 3)} ${el.code.slice(3)}` : el.code;

        return (
          <div
            style={{
              position: "relative",
              background: "#101317",
              border: `3px solid #232B3B`,
              borderRadius: 36,
              padding: "20px 28px 22px 28px",
              boxShadow: `0 28px 80px rgba(0,0,0,0.7), 0 0 50px rgba(${T.accentRgb},0.10)`,
              display: "flex",
              flexDirection: "column",
              gap: 16,
              overflow: "hidden",
            }}
          >
            {/* Phone Status Bar */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", font: `700 20px ${T.mono}`, color: "#9AA0A6", padding: "0 6px" }}>
              <span>12:00</span>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ color: T.warn }}>✈️</span>
                <span style={{ fontSize: 18 }}>📶✕</span>
                <span style={{ fontSize: 18 }}>🔋 100%</span>
              </div>
            </div>

            {/* Google Authenticator Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 2 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                {/* Hamburger menu */}
                <div style={{ display: "flex", flexDirection: "column", gap: 5, width: 22 }}>
                  <div style={{ height: 3, background: "#E8EAED", borderRadius: 2 }} />
                  <div style={{ height: 3, background: "#E8EAED", borderRadius: 2 }} />
                  <div style={{ height: 3, background: "#E8EAED", borderRadius: 2 }} />
                </div>
                <span style={{ font: `700 32px ${T.font}`, color: "#FFFFFF", letterSpacing: -0.5 }}>Google Authenticator</span>
              </div>

              {/* Cloud sync icon & User Avatar */}
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <span style={{ fontSize: 26, opacity: 0.6 }}>☁️</span>
                <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#137333", display: "flex", alignItems: "center", justifyContent: "center", font: `700 22px ${T.font}`, color: "#FFFFFF" }}>
                  A
                </div>
              </div>
            </div>

            {/* Search Bar */}
            <div
              style={{
                background: "#1E2024",
                borderRadius: 999,
                height: 52,
                display: "flex",
                alignItems: "center",
                padding: "0 20px",
                gap: 12,
                border: "1px solid #2B2E33",
              }}
            >
              <span style={{ fontSize: 22, opacity: 0.7 }}>🔍</span>
              <span style={{ font: `500 24px ${T.font}`, color: "#9AA0A6" }}>Search accounts...</span>
            </div>

            {/* Airplane Mode Offline Notice Banner */}
            {el.airplaneMode !== false && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  background: "rgba(245,158,11,0.12)",
                  border: "2px solid rgba(245,158,11,0.45)",
                  borderRadius: 14,
                  padding: "10px 18px",
                  font: `700 22px ${T.mono}`,
                  color: "#FBBF24",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span>✈️</span>
                  <span>Airplane Mode: ON</span>
                </div>
                <span style={{ fontSize: 20, color: "#FDE68A" }}>No Network Required</span>
              </div>
            )}

            {/* Account List */}
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {/* Account 1: Active Account (GitHub / 309 848) */}
              <div style={{ background: `rgba(${T.accentRgb},0.06)`, border: `2px solid rgba(${T.accentRgb},0.3)`, borderRadius: 18, padding: "16px 20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <div style={{ font: `700 28px ${T.font}`, color: "#E8EAED" }}>
                    {el.account ?? "GitHub"}
                  </div>
                  <div style={{ font: `700 20px ${T.mono}`, color: T.accent, background: `rgba(${T.accentRgb},0.15)`, padding: "3px 10px", borderRadius: 6 }}>
                    ACTIVE OTP
                  </div>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div
                    style={{
                      font: `900 84px ${T.mono}`,
                      color: T.accent,
                      letterSpacing: 6,
                      textShadow: `0 0 32px rgba(${T.accentRgb},0.5)`,
                      fontVariantNumeric: "tabular-nums",
                      lineHeight: 1,
                    }}
                  >
                    {codeStr}
                  </div>

                  {/* Circular Countdown Ring */}
                  <div style={{ position: "relative", width: 72, height: 72, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <svg width={72} height={72} viewBox="0 0 72 72" style={{ transform: "rotate(-90deg)" }}>
                      <circle cx={36} cy={36} r={radius} stroke={T.dim} strokeWidth={6} fill="none" />
                      <circle
                        cx={36}
                        cy={36}
                        r={radius}
                        stroke={ringColor}
                        strokeWidth={6}
                        fill="none"
                        strokeDasharray={circ}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div style={{ position: "absolute", font: `800 24px ${T.mono}`, color: ringColor, fontVariantNumeric: "tabular-nums" }}>
                      {remaining}
                    </div>
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div style={{ height: 1, background: "#25282F" }} />

              {/* Account 2: Google */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px 8px" }}>
                <div>
                  <div style={{ font: `600 24px ${T.font}`, color: "#9AA0A6" }}>Google</div>
                  <div style={{ font: `800 52px ${T.mono}`, color: "#A8C7FA", letterSpacing: 4, marginTop: 2, fontVariantNumeric: "tabular-nums" }}>
                    824 190
                  </div>
                </div>
                {/* Google Authenticator Pie Icon */}
                <div style={{ width: 40, height: 40, borderRadius: "50%", border: `4px solid #3C4043`, borderTopColor: "#A8C7FA", borderRightColor: "#A8C7FA", transform: "rotate(45deg)" }} />
              </div>

              {/* Divider */}
              <div style={{ height: 1, background: "#25282F" }} />

              {/* Account 3: AWS */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px 8px" }}>
                <div>
                  <div style={{ font: `600 24px ${T.font}`, color: "#9AA0A6" }}>AWS</div>
                  <div style={{ font: `800 52px ${T.mono}`, color: "#A8C7FA", letterSpacing: 4, marginTop: 2, fontVariantNumeric: "tabular-nums" }}>
                    519 283
                  </div>
                </div>
                <div style={{ width: 40, height: 40, borderRadius: "50%", border: `4px solid #3C4043`, borderTopColor: "#A8C7FA", transform: "rotate(120deg)" }} />
              </div>

              {/* Divider */}
              <div style={{ height: 1, background: "#25282F" }} />

              {/* Account 4: Discord */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px 8px" }}>
                <div>
                  <div style={{ font: `600 24px ${T.font}`, color: "#9AA0A6" }}>Discord</div>
                  <div style={{ font: `800 52px ${T.mono}`, color: "#A8C7FA", letterSpacing: 4, marginTop: 2, fontVariantNumeric: "tabular-nums" }}>
                    460 528
                  </div>
                </div>
                <div style={{ width: 40, height: 40, borderRadius: "50%", border: `4px solid #3C4043`, borderRightColor: "#A8C7FA", transform: "rotate(200deg)" }} />
              </div>
            </div>

            {/* Google FAB (+) Button in bottom right */}
            <div
              style={{
                position: "absolute",
                right: 32,
                bottom: 38,
                width: 68,
                height: 68,
                borderRadius: 20,
                background: "#282A2E",
                border: "2px solid #3C4043",
                boxShadow: "0 10px 30px rgba(0,0,0,0.8)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width={32} height={32} viewBox="0 0 32 32">
                <rect x="14" y="5" width="4" height="22" rx="2" fill="#4285F4" />
                <rect x="5" y="14" width="22" height="4" rx="2" fill="#EA4335" />
                <rect x="14" y="14" width="4" height="13" rx="2" fill="#34A853" />
                <rect x="5" y="14" width="13" height="4" rx="2" fill="#FBBC05" />
              </svg>
            </div>

            {/* Android Navigation Gesture Pill Bar */}
            <div style={{ display: "flex", justifyContent: "center", marginTop: 4 }}>
              <div style={{ width: 140, height: 5, background: "#5F6368", borderRadius: 999 }} />
            </div>
          </div>
        );
      }
    }
  })();

  // stack and arch animate their own children
  return <div style={el.kind === "stack" || el.kind === "arch" ? {} : wrap}>{inner}</div>;
};
