import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { continueRender, delayRender, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { Application, Container, Graphics, Sprite, Texture } from "pixi.js";
import { El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type ParticlesEl = Extract<El, { kind: "particles" }>;

/**
 * PixiJS (WebGL 2D) hero shot: hundreds of "text tokens" pour down from the top and funnel into a MODEL box —
 * "it learned from internet-scale text". Pixi's ticker is OFF: every frame we set each sprite from the frame number
 * and render once, so output is deterministic (required by Remotion).
 */
export const Particles: React.FC<{ el: ParticlesEl; at: number }> = ({ el, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps - at;
  const W = 900;
  const H = el.height ?? 760;
  const count = el.count ?? 450;
  const host = useRef<HTMLDivElement>(null);
  const pixi = useRef<{ app: Application; sprites: Sprite[] } | null>(null);
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("pixi init"));

  useEffect(() => {
    let alive = true;
    const app = new Application();
    app
      .init({ width: W, height: H, backgroundAlpha: 0, antialias: true, preserveDrawingBuffer: true, autoStart: false, sharedTicker: false })
      .then(() => {
        if (!alive) return;
        host.current?.appendChild(app.canvas);
        // token textures: rounded pills of a few widths (look like words)
        const textures: Texture[] = [28, 44, 60, 80].map((w) => app.renderer.generateTexture(new Graphics().roundRect(0, 0, w, 14, 7).fill(0xffffff)));
        const layer = new Container();
        app.stage.addChild(layer);
        const accent = parseInt(T.accent.slice(1), 16);
        const subColor = T.mode === "light" ? 0x64748b : 0xe2e8f0;
        const sprites = Array.from({ length: count }, (_, i) => {
          const s = new Sprite(textures[Math.floor(random(`w${i}`) * textures.length)]);
          s.anchor.set(0.5);
          s.tint = random(`c${i}`) < 0.35 ? accent : subColor;
          layer.addChild(s);
          return s;
        });
        pixi.current = { app, sprites };
        setReady(true);
        continueRender(handle);
      });
    return () => {
      alive = false;
      pixi.current?.app.destroy(true, { children: true, texture: true, textureSource: true }); // release the WebGL context + textures
      pixi.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // draw this frame (layout effect → canvas is updated before Remotion takes the screenshot)
  useLayoutEffect(() => {
    const p = pixi.current;
    if (!ready || !p) return;
    const cx = W / 2, boxY = H - 64; // funnel ends at the MODEL box (bottom of this element)
    p.sprites.forEach((s, i) => {
      const x0 = random(`x${i}`) * W;
      const speed = 0.35 + random(`s${i}`) * 0.35;
      const u = ((Math.max(0, t) * speed + random(`p${i}`)) % 1 + 1) % 1; // 0 = top, 1 = inside the model
      const e = u * u; // accelerate into the funnel
      s.x = x0 + (cx - x0) * e;
      s.y = -20 + (boxY + 20) * u;
      s.scale.set(1 - 0.55 * e);
      s.rotation = (1 - e) * (random(`r${i}`) - 0.5) * 0.6;
      const barrierFade = el.barrier && u > 0.44 ? 0.65 : 1;
      s.alpha = interpolate(u, [0, 0.06, 0.9, 1], [0, 0.9, 0.9, 0], clamp) * interpolate(t, [0, 0.4], [0, 1], clamp) * barrierFade;
    });
    p.app.renderer.render(p.app.stage);
  }, [ready, frame]); // eslint-disable-line react-hooks/exhaustive-deps

  const pulse = 1 + 0.04 * Math.sin(t * 8);
  return (
    <div style={{ position: "relative", width: W, height: H }}>
      {/* tokens fade in from the top edge instead of starting at a hard line */}
      <div ref={host} style={{ position: "absolute", inset: 0, WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 14%)", maskImage: "linear-gradient(180deg, transparent 0%, #000 14%)" }} />
      {el.barrier && (
        <div style={{ position: "absolute", left: 20, right: 20, top: "44%", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ position: "absolute", left: 0, right: 0, height: 2, borderTop: `3px dashed ${T.accent}`, opacity: 0.65 }} />
          <div style={{ position: "relative", background: T.bg, padding: "4px 18px", borderRadius: 8, border: `2px solid ${T.accent}`, font: `700 24px ${T.mono}`, color: T.accent, letterSpacing: 2 }}>
            {el.barrier}
          </div>
        </div>
      )}
      <div style={{ position: "absolute", left: "50%", bottom: 4, transform: `translateX(-50%) scale(${pulse})`, transformOrigin: "50% 100%", padding: "14px 40px", borderRadius: 22, whiteSpace: "nowrap",
        ...T.glass, border: `4px solid ${T.accent}`, boxShadow: T.glow, font: `800 40px ${T.font}`, color: T.text, letterSpacing: 2 }}>
        {el.label ?? "MODEL"}
      </div>
    </div>
  );
};
