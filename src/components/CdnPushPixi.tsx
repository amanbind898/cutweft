import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { continueRender, delayRender, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { Application, Container, Graphics, Sprite, Texture } from "pixi.js";
import { ArchTime, El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type CdnPushEl = Extract<El, { kind: "cdnPushPixi" }>;

const W = 820;

const EDGES = [
  { id: "mumbai", label: "MUMBAI EDGE", x: 145, y: 315 },
  { id: "delhi", label: "DELHI EDGE", x: 410, y: 315 },
  { id: "singapore", label: "SINGAPORE", x: 675, y: 315 },
] as const;

const CONSOLES = [
  { x: 110, y: 565 },
  { x: 260, y: 565 },
  { x: 410, y: 565 },
  { x: 560, y: 565 },
  { x: 710, y: 565 },
] as const;

function quadBezier(p0: number, p1: number, p2: number, u: number) {
  const inv = 1 - u;
  return inv * inv * p0 + 2 * inv * u * p1 + u * u * p2;
}

/**
 * Deterministic PixiJS 8 WebGL 2D visualization:
 * Sony Origin pushes glowing blue encrypted 212 GB chunks down to regional Akamai CDN edge nodes
 * (Mumbai, Delhi, Singapore), which fan out to millions of PS5 SSDs BEFORE Nov 19.
 * Ticker is disabled (`autoStart: false`); every sprite updates in `useLayoutEffect` from `frame`.
 */
export const CdnPushPixi: React.FC<{
  el: CdnPushEl;
  at: number;
  starts: number[];
}> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const localT = Math.max(0, t - at);
  const H = el.height ?? 650;
  const count = el.packetCount ?? 120;

  const abs = (x?: ArchTime): number | null =>
    x === undefined ? null : (x.s !== undefined ? starts[x.s] ?? at : at) + x.at;
  const crashT = abs(el.crashAt);
  const showCrashBanner = crashT !== null && t >= crashT;

  const host = useRef<HTMLDivElement>(null);
  const pixi = useRef<{ app: Application; sprites: Sprite[] } | null>(null);
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("cdnPushPixi init"));

  useEffect(() => {
    let alive = true;
    const app = new Application();
    app
      .init({
        width: W,
        height: H,
        backgroundAlpha: 0,
        antialias: true,
        preserveDrawingBuffer: true,
        autoStart: false,
        sharedTicker: false,
      })
      .then(() => {
        if (!alive) return;
        host.current?.appendChild(app.canvas);

        // Soft glowing packet texture (pill + halo)
        const gGlow = new Graphics()
          .circle(16, 16, 15)
          .fill({ color: 0x38bdf8, alpha: 0.28 })
          .circle(16, 16, 8)
          .fill({ color: 0x7dd3fc, alpha: 0.72 })
          .circle(16, 16, 4.5)
          .fill({ color: 0xffffff, alpha: 1 });
        const tex: Texture = app.renderer.generateTexture(gGlow);
        gGlow.destroy();

        const layer = new Container();
        app.stage.addChild(layer);

        const accentHex = parseInt(T.accent.slice(1), 16);
        const sprites = Array.from({ length: count }, (_, i) => {
          const s = new Sprite(tex);
          s.anchor.set(0.5);
          s.tint = random(`cdn-c-${i}`) < 0.65 ? accentHex : 0x60a5fa;
          layer.addChild(s);
          return s;
        });

        pixi.current = { app, sprites };
        setReady(true);
        continueRender(handle);
      });

    return () => {
      alive = false;
      pixi.current?.app.destroy(true, { children: true, texture: true, textureSource: true });
      pixi.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => {
    const p = pixi.current;
    if (!ready || !p) return;

    const originX = W / 2;
    const originY = 92;
    const scaleY = H / 650;
    const introAlpha = interpolate(localT, [0, 0.35], [0, 1], clamp);

    p.sprites.forEach((s, i) => {
      // First 45% of particles travel Origin -> Regional CDN Edge; remaining 55% travel Edge -> PS5 fleet
      const isUpper = i < count * 0.45;
      const speed = 0.42 + random(`cdn-sp-${i}`) * 0.36;
      const phase = random(`cdn-ph-${i}`);
      const u = ((localT * speed + phase) % 1 + 1) % 1;
      const spread = (random(`cdn-off-${i}`) - 0.5) * 18;

      if (isUpper) {
        const edge = EDGES[i % EDGES.length];
        const midX = (originX + edge.x) / 2 + (edge.x - originX) * 0.12;
        const midY = (originY + edge.y * scaleY) / 2 - 20;
        s.x = quadBezier(originX, midX, edge.x, u) + spread * Math.sin(u * Math.PI);
        s.y = quadBezier(originY, midY, edge.y * scaleY, u);
        s.scale.set(0.65 + 0.35 * Math.sin(u * Math.PI));
      } else {
        const edge = EDGES[i % EDGES.length];
        const target = CONSOLES[i % CONSOLES.length];
        const midX = (edge.x + target.x) / 2;
        const midY = (edge.y * scaleY + target.y * scaleY) / 2 - 14;
        s.x = quadBezier(edge.x, midX, target.x, u) + spread * 0.6 * Math.sin(u * Math.PI);
        s.y = quadBezier(edge.y * scaleY, midY, target.y * scaleY, u);
        s.scale.set(0.5 + 0.3 * Math.sin(u * Math.PI));
      }

      s.alpha = interpolate(u, [0, 0.1, 0.88, 1], [0, 0.95, 0.95, 0], clamp) * introAlpha;
    });

    p.app.renderer.render(p.app.stage);
  }, [ready, frame]); // eslint-disable-line react-hooks/exhaustive-deps

  const scaleY = H / 650;
  const fillPct = Math.round(interpolate(localT, [0.2, 3.2], [18, 100], clamp));
  const bannerOpacity = crashT !== null ? interpolate(t, [crashT, crashT + 0.35], [0, 1], clamp) : 0;

  return (
    <div
      style={{
        position: "relative",
        width: W,
        height: H,
        margin: "0 auto",
        borderRadius: 24,
        background: "rgba(9, 16, 32, 0.72)",
        border: `1.5px solid rgba(${T.accentRgb}, 0.24)`,
        overflow: "hidden",
      }}
    >
      {/* Faint SVG Guide Curves behind PixiJS packets */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {EDGES.map((edge) => (
          <path
            key={edge.id}
            d={`M ${W / 2} 92 Q ${(W / 2 + edge.x) / 2 + (edge.x - W / 2) * 0.12} ${(92 + edge.y * scaleY) / 2 - 20} ${edge.x} ${edge.y * scaleY}`}
            fill="none"
            stroke={`rgba(${T.accentRgb}, 0.22)`}
            strokeWidth={2.5}
            strokeDasharray="6 6"
          />
        ))}
        {EDGES.map((edge, ei) =>
          CONSOLES.filter((_, ci) => ci % 3 === ei || Math.abs(CONSOLES[ci].x - edge.x) < 190).map((c, k) => (
            <path
              key={`${edge.id}-${k}`}
              d={`M ${edge.x} ${edge.y * scaleY} Q ${(edge.x + c.x) / 2} ${(edge.y * scaleY + c.y * scaleY) / 2 - 14} ${c.x} ${c.y * scaleY}`}
              fill="none"
              stroke="rgba(96,165,250,0.16)"
              strokeWidth={2}
            />
          ))
        )}
      </svg>

      {/* PixiJS WebGL Canvas */}
      <div
        ref={host}
        style={{
          position: "absolute",
          inset: 0,
          WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 8%, #000 94%, transparent 100%)",
          maskImage: "linear-gradient(180deg, transparent 0%, #000 8%, #000 94%, transparent 100%)",
        }}
      />

      {/* TOP: Sony Origin Server */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 20,
          transform: "translateX(-50%)",
          padding: "12px 28px",
          borderRadius: 16,
          ...T.glass,
          border: `2px solid ${T.accent}`,
          boxShadow: T.glow,
          textAlign: "center",
          whiteSpace: "nowrap",
        }}
      >
        <div style={{ font: `800 26px ${T.font}`, color: T.text }}>SONY ORIGIN SERVER</div>
        <div style={{ font: `700 20px ${T.mono}`, color: T.accent, marginTop: 2 }}>
          212 GB ENCRYPTED .PKG CHUNKS
        </div>
      </div>

      {/* MIDDLE: Regional Akamai CDN Edge Nodes */}
      {EDGES.map((edge) => (
        <div
          key={edge.id}
          style={{
            position: "absolute",
            left: edge.x,
            top: edge.y * scaleY,
            transform: "translate(-50%, -50%)",
            width: 215,
            padding: "10px 14px",
            borderRadius: 14,
            background: "rgba(11, 20, 38, 0.92)",
            border: `2px solid rgba(${T.accentRgb}, 0.55)`,
            textAlign: "center",
          }}
        >
          <div style={{ font: `800 20px ${T.label}`, color: T.text, letterSpacing: 1.5 }}>
            {edge.label}
          </div>
          <div style={{ font: `700 18px ${T.mono}`, color: T.accent, marginTop: 2 }}>
            CDN · {fillPct}% CACHED
          </div>
        </div>
      ))}

      {/* BOTTOM: Millions of PS5 SSDs */}
      <div
        style={{
          position: "absolute",
          left: 24,
          right: 24,
          bottom: 20,
          padding: "14px 22px",
          borderRadius: 16,
          background: "rgba(11, 20, 38, 0.92)",
          border: "1.5px solid rgba(255,255,255,0.16)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <div style={{ font: `800 24px ${T.font}`, color: T.text }}>CRORES OF PS5 SSDs</div>
          <div style={{ font: `600 20px ${T.mono}`, color: T.sub, marginTop: 2 }}>
            DOWNLOADED DAYS BEFORE NOV 19
          </div>
        </div>
        <div
          style={{
            padding: "6px 14px",
            borderRadius: 10,
            background: "rgba(244,63,94,0.16)",
            border: `1.5px solid ${T.danger}`,
            font: `800 22px ${T.mono}`,
            color: T.danger,
          }}
        >
          🔒 LOCKED
        </div>
      </div>

      {/* Optional Crash Prevented Badge */}
      {showCrashBanner && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 432 * scaleY,
            transform: `translate(-50%, -50%) scale(${0.88 + 0.12 * bannerOpacity})`,
            opacity: bannerOpacity,
            padding: "8px 22px",
            borderRadius: 999,
            background: "rgba(6, 26, 18, 0.94)",
            border: `2px solid ${T.ok}`,
            font: `800 22px ${T.mono}`,
            color: T.ok,
            whiteSpace: "nowrap",
            boxShadow: "0 12px 30px rgba(0,0,0,0.65)",
          }}
        >
          ✓ LAUNCH-DAY SERVER CRASH AVOIDED
        </div>
      )}
    </div>
  );
};
