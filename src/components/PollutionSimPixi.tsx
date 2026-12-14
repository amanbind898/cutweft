import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { delayRender, continueRender, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { Application, Container, Graphics, Sprite, Texture } from "pixi.js";
import { El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

export const PollutionSimPixi: React.FC<{
  el: El & { kind: "anionSimulation" | "pollutionSim" };
  at: number;
  starts: number[];
}> = ({ el, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const localT = Math.max(0, t - at);

  const host = useRef<HTMLDivElement>(null);
  const pixi = useRef<{
    app: Application;
    pmSprites: { sprite: Sprite; x0: number; y0: number; size: number; phase: number }[];
    ionSprites: { sprite: Sprite; angle: number; speed: number; phase: number }[];
    bubbleRing: Graphics;
    texPm: Texture;
    texClump: Texture;
    texIon: Texture;
  } | null>(null);

  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("pollutionSim init"));

  const W = 820;
  const H = el.height ?? (el.mode === "bubble" ? 620 : 480);
  const pmCount = el.particleCount ?? (el.mode === "bubble" ? 140 : 120);
  const ionCount = el.ionCount ?? (el.mode === "bubble" ? 70 : 50);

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

        // 1. PM2.5 particle texture (dusty brown/grey)
        const gPm = new Graphics()
          .circle(10, 10, 9)
          .fill({ color: 0x78716c, alpha: 0.35 })
          .circle(10, 10, 6)
          .fill({ color: 0x94a3b8, alpha: 0.65 })
          .circle(10, 10, 3)
          .fill({ color: 0xcbd5e1, alpha: 0.9 });
        const texPm: Texture = app.renderer.generateTexture(gPm);
        gPm.destroy();

        // 2. Coagulated clump texture (dense dark slate with cyan charge spark)
        const gClump = new Graphics()
          .circle(12, 12, 11)
          .fill({ color: 0x1e293b, alpha: 0.85 })
          .circle(12, 12, 7)
          .fill({ color: 0x0f172a, alpha: 1 })
          .circle(12, 12, 3)
          .fill({ color: 0x22d3ee, alpha: 0.9 });
        const texClump: Texture = app.renderer.generateTexture(gClump);
        gClump.destroy();

        // 3. Glowing Electric Cyan Anion texture
        const gIon = new Graphics()
          .circle(14, 14, 13)
          .fill({ color: 0x22d3ee, alpha: 0.28 })
          .circle(14, 14, 7)
          .fill({ color: 0x67e8f9, alpha: 0.75 })
          .circle(14, 14, 3.5)
          .fill({ color: 0xffffff, alpha: 1 });
        const texIon: Texture = app.renderer.generateTexture(gIon);
        gIon.destroy();

        // Containers
        const mainStage = new Container();
        app.stage.addChild(mainStage);

        const pmLayer = new Container();
        const ionLayer = new Container();
        const bubbleRing = new Graphics();

        mainStage.addChild(pmLayer);
        mainStage.addChild(ionLayer);
        mainStage.addChild(bubbleRing);

        // Initialize PM2.5 particles
        const pmSprites = Array.from({ length: pmCount }, (_, i) => {
          const s = new Sprite(texPm);
          s.anchor.set(0.5);
          const x0 = random(`sim-pm-x-${i}`) * W;
          const y0 = random(`sim-pm-y-${i}`) * (H - 50);
          const size = 0.5 + random(`sim-pm-sz-${i}`) * 0.6;
          const phase = random(`sim-pm-ph-${i}`) * Math.PI * 2;
          s.scale.set(size);
          pmLayer.addChild(s);
          return { sprite: s, x0, y0, size, phase };
        });

        // Initialize Anion particles
        const ionSprites = Array.from({ length: ionCount }, (_, i) => {
          const s = new Sprite(texIon);
          s.anchor.set(0.5);
          const angle = random(`sim-ion-a-${i}`) * Math.PI * 2;
          const speed = 120 + random(`sim-ion-sp-${i}`) * 140;
          const phase = random(`sim-ion-ph-${i}`) * 1.6;
          ionLayer.addChild(s);
          return { sprite: s, angle, speed, phase };
        });

        pixi.current = {
          app,
          pmSprites,
          ionSprites,
          bubbleRing,
          texPm,
          texClump,
          texIon,
        };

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

    const cx = W / 2;
    const cy = H * 0.42;
    const R_BUBBLE = 185;

    // SCENE 3: BUBBLE COLLISION & GRAVITY FALL MODE
    if (el.mode === "bubble") {
      const waveRadius = Math.min(R_BUBBLE, localT * 140);
      const bubbleProgress = interpolate(localT, [0.3, 1.8], [0, 1], clamp);

      // 1. Update Anions radiating from center
      p.ionSprites.forEach((ion, i) => {
        const period = 1.8;
        const u = ((localT + ion.phase) % period) / period;
        const currentDist = u * (R_BUBBLE + 20);
        ion.sprite.x = cx + Math.cos(ion.angle) * currentDist;
        ion.sprite.y = cy + Math.sin(ion.angle) * currentDist;

        const alpha = interpolate(u, [0, 0.15, 0.85, 1], [0, 0.95, 0.85, 0], clamp);
        ion.sprite.alpha = alpha;
        ion.sprite.scale.set(0.5 + 0.3 * Math.sin(u * Math.PI));
      });

      // 2. Update PM2.5 specks (collision, charge clumping, gravity fall)
      p.pmSprites.forEach((pm, i) => {
        const distFromCenter = Math.hypot(pm.x0 - cx, pm.y0 - cy);

        // If inside the expanding clean bubble wave
        if (distFromCenter < waveRadius && distFromCenter < R_BUBBLE) {
          const hitTime = distFromCenter / 140;
          const dt = Math.max(0, localT - hitTime);

          // Clumping & Gravity drop: y = y0 + 0.5 * g * dt^2
          const gravity = 580;
          const dropY = pm.y0 + 0.5 * gravity * dt * dt;
          const floorY = H - 24;

          pm.sprite.texture = p.texClump;
          pm.sprite.x = pm.x0 + Math.sin(dt * 6 + i) * 8;
          pm.sprite.y = Math.min(floorY, dropY);

          // Settled on floor or dropping
          if (dropY >= floorY) {
            pm.sprite.alpha = 0.32;
            pm.sprite.scale.set(pm.size * 0.7);
          } else {
            pm.sprite.alpha = 0.9;
            pm.sprite.scale.set(pm.size * 1.35); // clumps grow larger and heavier
          }
        } else {
          // Outside bubble: normal PM2.5 floating dust
          pm.sprite.texture = p.texPm;
          pm.sprite.x = pm.x0 + Math.sin(localT * 1.8 + pm.phase) * 6;
          pm.sprite.y = pm.y0 + Math.cos(localT * 1.4 + pm.phase) * 6;
          pm.sprite.alpha = 0.85;
          pm.sprite.scale.set(pm.size);
        }
      });

      // 3. Render Clean Bubble Ring
      p.bubbleRing.clear();
      if (bubbleProgress > 0) {
        const rCurrent = R_BUBBLE * bubbleProgress;
        p.bubbleRing
          .circle(cx, cy, rCurrent)
          .stroke({ width: 3, color: 0x22d3ee, alpha: 0.65 + 0.25 * Math.sin(localT * 6) })
          .circle(cx, cy, rCurrent * 0.98)
          .fill({ color: 0x22d3ee, alpha: 0.08 * bubbleProgress });
      }
    }

    // SCENE 4: OUTDOOR WIND DISPERSAL MODE
    if (el.mode === "wind") {
      const windActive = interpolate(localT, [0.1, 1.2], [0, 1], clamp);
      const windSpeed = 650 * windActive;
      const bubbleCollapse = interpolate(localT, [0.4, 1.4], [1, 0], clamp);

      // 1. Ions swept away rapidly to the right
      p.ionSprites.forEach((ion, i) => {
        const u = ((localT + ion.phase) % 1.5) / 1.5;
        const initialDist = u * 120;
        const blowX = windSpeed * Math.max(0, localT - 0.2) * 1.3;
        const posX = cx + Math.cos(ion.angle) * initialDist + blowX;
        const posY = cy + Math.sin(ion.angle) * initialDist;

        ion.sprite.x = posX;
        ion.sprite.y = posY;
        ion.sprite.alpha = posX > W ? 0 : (1 - windActive * 0.85) * 0.9;
      });

      // 2. PM2.5 dust rushing horizontally across the breathing zone
      p.pmSprites.forEach((pm, i) => {
        const flowX = pm.x0 + windSpeed * localT * (0.8 + 0.4 * pm.size);
        const wrappedX = (flowX % (W + 80)) - 40;
        const waveY = pm.y0 + Math.sin(wrappedX / 40 + pm.phase) * 14;

        pm.sprite.texture = p.texPm;
        pm.sprite.x = wrappedX;
        pm.sprite.y = waveY;
        pm.sprite.alpha = 0.85;
        pm.sprite.scale.set(pm.size);
      });

      // 3. Bubble ring flickering and collapsing
      p.bubbleRing.clear();
      if (bubbleCollapse > 0.02) {
        const distort = Math.sin(localT * 30) * 8 * (1 - bubbleCollapse);
        p.bubbleRing
          .ellipse(cx + distort, cy, R_BUBBLE + distort * 2, R_BUBBLE * bubbleCollapse)
          .stroke({ width: 2.5, color: 0xf43f5e, alpha: 0.7 * bubbleCollapse });
      }
    }

    p.app.renderer.render(p.app.stage);
  }, [ready, frame]); // eslint-disable-line react-hooks/exhaustive-deps

  const isBubble = el.mode === "bubble";
  const cx = W / 2;
  const cy = H * 0.42;

  return (
    <div
      style={{
        position: "relative",
        width: W,
        height: H,
        margin: "0 auto",
        borderRadius: 24,
        background: "rgba(11, 18, 32, 0.75)",
        border: `1.5px solid ${isBubble ? "rgba(34, 211, 238, 0.3)" : "rgba(244, 63, 94, 0.35)"}`,
        boxShadow: isBubble
          ? "0 16px 40px rgba(0,0,0,0.7), inset 0 0 40px rgba(34,211,238,0.06)"
          : "0 16px 40px rgba(0,0,0,0.7), inset 0 0 40px rgba(244,63,94,0.08)",
        overflow: "hidden",
      }}
    >
      {/* PixiJS WebGL Canvas Container */}
      <div ref={host} style={{ position: "absolute", inset: 0 }} />

      {/* Center Breathing Zone Avatar / Locket Node */}
      <div
        style={{
          position: "absolute",
          top: cy,
          left: cx,
          transform: "translate(-50%, -50%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: "50%",
            background: isBubble ? "rgba(34, 211, 238, 0.2)" : "rgba(244, 63, 94, 0.2)",
            border: `2px solid ${isBubble ? "#22D3EE" : "#F43F5E"}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: `0 0 16px ${isBubble ? "#22D3EE" : "#F43F5E"}`,
          }}
        >
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              background: isBubble ? "#22D3EE" : "#F43F5E",
            }}
          />
        </div>
        <div
          style={{
            marginTop: 6,
            font: `800 13px ${T.mono}`,
            color: isBubble ? "#22D3EE" : "#F43F5E",
            letterSpacing: 1.5,
            textShadow: "0 2px 8px rgba(0,0,0,0.8)",
          }}
        >
          {isBubble ? "WEARABLE LOCKET" : "BREATHING ZONE"}
        </div>
      </div>

      {/* Mode-Specific Heads-Up Display (HUD) Overlays */}
      {isBubble ? (
        <>
          {/* Top Status Header */}
          <div
            style={{
              position: "absolute",
              top: 16,
              left: 20,
              right: 20,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              font: `700 15px ${T.mono}`,
            }}
          >
            <div style={{ color: "#22D3EE", display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#22D3EE" }} />
              ELECTROSTATIC COAGULATION ACTIVE
            </div>
            <div style={{ color: "#4ADE80" }}>CLEAN BUBBLE: 3-FT RADIUS</div>
          </div>

          {/* Grounding Floor Line */}
          <div
            style={{
              position: "absolute",
              bottom: 8,
              left: 20,
              right: 20,
              borderTop: "1.5px dashed rgba(100, 116, 139, 0.5)",
              display: "flex",
              justifyContent: "space-between",
              paddingTop: 4,
              font: `700 12px ${T.mono}`,
              color: "#94A3B8",
            }}
          >
            <span>FLOOR LEVEL</span>
            <span>GROUNDED DUST PARTICLES (GRAVITY SETTLING)</span>
          </div>
        </>
      ) : (
        <>
          {/* Top Wind Alert Header */}
          <div
            style={{
              position: "absolute",
              top: 16,
              left: 20,
              right: 20,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              font: `700 15px ${T.mono}`,
            }}
          >
            <div style={{ color: "#F59E0B", display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#F59E0B" }} />
              WIND VELOCITY: &gt; 2 KM/H
            </div>
            <div style={{ color: "#F43F5E" }}>BUBBLE COLLAPSED · EXPOSED</div>
          </div>

          {/* Wind Flow Indicator */}
          <div
            style={{
              position: "absolute",
              bottom: 12,
              left: 24,
              display: "flex",
              alignItems: "center",
              gap: 8,
              font: `800 13px ${T.mono}`,
              color: "#F59E0B",
            }}
          >
            <span>AMBIENT AIRFLOW &gt;&gt;&gt;</span>
            <span style={{ color: "#94A3B8", fontWeight: 600 }}>IONS BLOWN AWAY FROM FACE</span>
          </div>
        </>
      )}
    </div>
  );
};
