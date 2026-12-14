import React, { useEffect, useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type GalaxyEl = Extract<El, { kind: "galaxy" }>;

/**
 * Three.js hero shot (via @remotion/three): the camera starts on ONE glowing point ("one parameter") and pulls back
 * through a spiral galaxy of `count` points — scale you can feel. Everything is a pure function of the frame
 * (seeded positions, camera from interpolate), so renders are deterministic.
 */
export const Galaxy: React.FC<{ el: GalaxyEl; at: number }> = ({ el, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps - at;
  const W = 900;
  const H = el.height ?? 760;
  const count = el.count ?? 40000;
  const pull = el.pull ?? 3;

  const geometry = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const accent = new THREE.Color(T.accent);
    const white = new THREE.Color("#ffffff");
    const arms = 4;
    for (let i = 0; i < count; i++) {
      const r = Math.pow(random(`r${i}`), 0.7) * 9;
      const arm = (i % arms) * ((Math.PI * 2) / arms);
      const a = arm + r * 0.55 + (random(`a${i}`) - 0.5) * 0.9;
      const spread = 0.35 + r * 0.06;
      pos[i * 3] = Math.cos(a) * r + (random(`x${i}`) - 0.5) * spread;
      pos[i * 3 + 1] = (random(`y${i}`) - 0.5) * spread * 0.6;
      pos[i * 3 + 2] = Math.sin(a) * r + (random(`z${i}`) - 0.5) * spread;
      const c = accent.clone().lerp(white, Math.max(0, 1 - r / 3) * 0.8 + random(`c${i}`) * 0.15);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return g;
    // T.accent is part of the key so a palette change rebuilds the colours
  }, [count, T.accent]);

  // round, soft-edged sprite for every point (default points are hard squares — ugly up close)
  const dot = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d")!;
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.35, "rgba(255,255,255,.8)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }, []);

  // free GPU memory when the scene ends (renders mount/unmount this many times per tab)
  useEffect(() => () => { geometry.dispose(); dot.dispose(); }, [geometry, dot]);

  // camera: from right next to the hero point, pulling back and up to see the whole galaxy
  const k = interpolate(t, [0.2, 0.2 + pull], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const dist = interpolate(k, [0, 1], [1.4, 17]);
  const height = interpolate(k, [0, 1], [1.1, 8]); // start above the plane looking down — level with it shows a flat "horizon"
  const spin = t * 0.12;
  const hero = new THREE.Vector3(0.9, 0, 0);
  const camPos: [number, number, number] = [hero.x + Math.cos(spin) * dist, height, hero.z + Math.sin(spin) * dist];
  const look = hero.clone().lerp(new THREE.Vector3(0, 0, 0), k);
  const fade = interpolate(t, [0, 0.4], [0, 1], clamp);
  const heroPulse = 1 + 0.25 * Math.sin(t * 6);

  return (
    <div style={{ position: "relative", width: W, height: H, opacity: fade }}>
      {/* soft edges: only the 3D canvas fades into the background (the label below stays sharp) */}
      <div style={{ position: "absolute", inset: 0, WebkitMaskImage: "radial-gradient(ellipse 50% 50% at 50% 50%, #000 62%, transparent 100%)", maskImage: "radial-gradient(ellipse 50% 50% at 50% 50%, #000 62%, transparent 100%)" }}>
      <ThreeCanvas width={W} height={H} style={{ background: "transparent" }} camera={{ fov: 55, near: 0.01, far: 200, position: camPos }}>
        <CameraSync pos={camPos} look={look} />
        <points geometry={geometry}>
          <pointsMaterial size={0.06} map={dot} alphaTest={0.01} vertexColors transparent opacity={0.9} sizeAttenuation depthWrite={false} blending={THREE.AdditiveBlending} />
        </points>
        {/* the one parameter we start on */}
        <mesh position={hero} scale={heroPulse * interpolate(k, [0, 1], [0.05, 0.12])}>
          <sphereGeometry args={[1, 24, 24]} />
          <meshBasicMaterial color={"#ffffff"} />
        </mesh>
      </ThreeCanvas>
      </div>
      {el.label && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 28, textAlign: "center", font: `700 34px ${T.label}`, letterSpacing: 4, color: T.text,
          opacity: interpolate(t, [pull * 0.6, pull * 0.6 + 0.4], [0, 1], clamp), textShadow: "0 2px 12px rgba(0,0,0,.8)" }}>{el.label}</div>
      )}
    </div>
  );
};

/** Moves/aims the default camera every frame (R3F's `camera` prop only applies on mount). */
const CameraSync: React.FC<{ pos: [number, number, number]; look: THREE.Vector3 }> = ({ pos, look }) => {
  const { camera } = useThree();
  camera.position.set(...pos);
  camera.lookAt(look);
  return null;
};
