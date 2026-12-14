import React, { useEffect, useLayoutEffect, useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { ArchTime, El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type BubblePopEl = Extract<El, { kind: "bubblePop3D" }>;

const W = 840;
const CANVAS_H = 660;
const SHARD_COUNT = 44;

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Drives the Three.js camera deterministically inside useLayoutEffect (zero render-phase mutation). */
const CameraSync: React.FC<{ angle: number; dist: number; y: number; shake: number }> = ({ angle, dist, y, shake }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    camera.position.set(Math.sin(angle) * dist + shake, y + shake * 0.45, Math.cos(angle) * dist);
    camera.lookAt(0, 0.2, 0);
  }, [camera, angle, dist, y, shake]);
  return null;
};

/**
 * Editorial Three.js 3D WebGL Hero Shot (`@remotion/three`, `three@0.169.0`, `@react-three/fiber@8.17.10`):
 * - Phase 1 (Line 1): A studio-lit geodesic crystalline valuation sphere (translucent specular shell + golden
 *   latitude/longitude wireframe lattice + dual hairline orbital rings) inflates dramatically above a gleaming
 *   4-coin gold revenue pedestal (`15× → 100× REVENUE`).
 * - Phase 2 (`popAt`, Line 2): The bubble SHATTERS deterministically into 44 sharp faceted glass splinters in
 *   bullet-time suspension with sleek expanding shock rings, while the frameless real-logo Paytm precedent
 *   (`−70% POST-IPO DROP`) lands cleanly below.
 * - Radial CSS mask dissolves WebGL edges seamlessly into the dark canvas; all GPU resources disposed on unmount.
 */
export const BubblePop3D: React.FC<{ el: BubblePopEl; at: number; starts: number[] }> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const localT = Math.max(0, t - at);

  const abs = (x: ArchTime | undefined, fb: number) => (x ? (x.s !== undefined ? starts[x.s] ?? at : at) + x.at : fb);
  const popT = abs(el.popAt, starts[1] ?? at + 2.8);
  const paytmT = abs(el.paytmAt, popT + 0.35);

  const H = el.height ?? 1020;
  const popped = t >= popT;
  const popElapsed = Math.max(0, t - popT);

  // Phase 1: Bubble swells from 0.72 → 1.48 before shattering
  const inflateK = interpolate(t, [at, popT - 0.1], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const bubbleScale = popped ? 0.001 : interpolate(inflateK, [0, 1], [0.74, 1.44], clamp);
  const multVal = Math.round(interpolate(inflateK, [0, 1], [15, 100], clamp));

  // Crisp camera shake on shatter impact
  const impactDecay = popped ? Math.exp(-popElapsed * 8) : 0;
  const camShake = Math.sin(popElapsed * 55) * 0.16 * impactDecay;

  // Deterministic elevated 3/4 camera orbit
  const orbitAngle = interpolate(localT, [0, 8], [0.32, 1.08], clamp);
  const camDist = interpolate(popElapsed, [0, 0.8], [6.1, 6.7], clamp);

  // Deterministic faceted glass-splinter trajectories
  const shards = useMemo(
    () =>
      Array.from({ length: SHARD_COUNT }).map((_, i) => {
        const theta = rnd(i * 3 + 1) * Math.PI * 2;
        const phi = Math.acos(2 * rnd(i * 3 + 2) - 1);
        const speed = 1.45 + rnd(i * 3 + 3) * 2.45;
        return {
          dir: [Math.sin(phi) * Math.cos(theta), Math.cos(phi) * 0.86 + 0.24, Math.sin(phi) * Math.sin(theta)] as [number, number, number],
          speed,
          rotSpeed: [(rnd(i + 11) - 0.5) * 6.5, (rnd(i + 19) - 0.5) * 6.5, (rnd(i + 29) - 0.5) * 6.5] as [number, number, number],
          scale: 0.16 + rnd(i + 41) * 0.22,
          stretch: 1.35 + rnd(i + 53) * 0.9,
          isRed: i % 3 !== 0,
        };
      }),
    []
  );

  // Memoize all Three.js geometries & studio-lit materials and dispose cleanly on unmount
  const res = useMemo(() => {
    const bubbleGeo = new THREE.SphereGeometry(1.12, 48, 36);
    const cageGeo = new THREE.IcosahedronGeometry(1.16, 2);
    const ringGeo = new THREE.TorusGeometry(1.28, 0.015, 12, 72);
    const coreGeo = new THREE.OctahedronGeometry(0.42, 0);
    const coinGeo = new THREE.CylinderGeometry(0.64, 0.64, 0.13, 36);
    const coinRimGeo = new THREE.TorusGeometry(0.64, 0.018, 8, 36);
    const shardGeo = new THREE.OctahedronGeometry(0.36, 0);
    const shockGeo = new THREE.TorusGeometry(1.0, 0.018, 12, 72);

    const bubbleMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#FDE68A"),
      emissive: new THREE.Color("#D97706"),
      emissiveIntensity: 0.26,
      transparent: true,
      opacity: 0.24,
      roughness: 0.06,
      metalness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      side: THREE.DoubleSide,
    });
    const cageMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#FCD34D"),
      wireframe: true,
      transparent: true,
      opacity: 0.34,
    });
    const ringMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#FEF08A"),
      transparent: true,
      opacity: 0.65,
    });
    const coreMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#FEF9C3"),
      emissive: new THREE.Color("#F59E0B"),
      emissiveIntensity: 1.05,
      metalness: 0.9,
      roughness: 0.14,
    });
    const coinMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#F59E0B"),
      emissive: new THREE.Color("#78350F"),
      emissiveIntensity: 0.35,
      metalness: 0.88,
      roughness: 0.2,
    });
    const coinRimMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#FEF08A"),
      emissive: new THREE.Color("#D97706"),
      emissiveIntensity: 0.55,
      metalness: 0.95,
      roughness: 0.12,
    });
    const shardRedMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#FDA4AF"),
      emissive: new THREE.Color("#E11D48"),
      emissiveIntensity: 0.85,
      metalness: 0.65,
      roughness: 0.14,
    });
    const shardGoldMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#FEF08A"),
      emissive: new THREE.Color("#D97706"),
      emissiveIntensity: 0.72,
      metalness: 0.88,
      roughness: 0.14,
    });
    const shockMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#FB7185"),
      transparent: true,
      opacity: 0.75,
    });
    const shockMat2 = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#FCD34D"),
      transparent: true,
      opacity: 0.5,
    });

    return {
      geos: { bubbleGeo, cageGeo, ringGeo, coreGeo, coinGeo, coinRimGeo, shardGeo, shockGeo },
      mats: { bubbleMat, cageMat, ringMat, coreMat, coinMat, coinRimMat, shardRedMat, shardGoldMat, shockMat, shockMat2 },
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(res.geos).forEach((g) => g.dispose());
      Object.values(res.mats).forEach((m) => m.dispose());
    };
  }, [res]);

  const burstEase = popped ? interpolate(popElapsed, [0, 0.52], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }) : 0;
  const shockScale = popped ? 0.9 + burstEase * 1.08 + Math.sin(popElapsed * 4.5) * 0.04 : 0.001;
  const shockOpacity = popped ? 0.62 + Math.sin(popElapsed * 5) * 0.14 : 0;
  const shockOpacity2 = popped ? 0.36 + Math.cos(popElapsed * 4) * 0.1 : 0;

  // Update Three.js material properties strictly inside useLayoutEffect (never during render!)
  useLayoutEffect(() => {
    res.mats.shockMat.opacity = shockOpacity;
    res.mats.shockMat2.opacity = shockOpacity2;
  }, [res, shockOpacity, shockOpacity2]);

  const paytmSpring = spring({ frame: Math.max(0, frame - Math.round(paytmT * fps)), fps, config: { damping: 12, stiffness: 170 } });
  const stampSpring = spring({ frame: Math.max(0, frame - Math.round((paytmT + 0.35) * fps)), fps, config: { damping: 10, stiffness: 220 } });

  return (
    <div
      style={{
        width: W,
        height: H,
        position: "relative",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      {/* Top Frameless Editorial Readout (zero pill box border) */}
      <div
        style={{
          width: W,
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          paddingBottom: 14,
          borderBottom: `2px solid ${popped ? "rgba(244,63,94,0.45)" : "rgba(245,158,11,0.45)"}`,
        }}
      >
        <span style={{ font: `900 44px ${T.mono}`, color: popped ? T.danger : T.accent, fontVariantNumeric: "tabular-nums", letterSpacing: -1 }}>
          {popped ? "BUBBLE BURST" : `${multVal}× REVENUE`}
        </span>
        <span style={{ font: `700 24px ${T.font}`, color: T.sub }}>
          {popped ? "Insiders Exit · Retail Risk" : "Private Paper Valuation"}
        </span>
      </div>

      {/* Three.js WebGL 3D Stage — radial CSS mask dissolves edges seamlessly */}
      <div
        style={{
          width: W,
          height: CANVAS_H,
          position: "relative",
          WebkitMaskImage: "radial-gradient(ellipse 74% 78% at 50% 50%, #000 62%, transparent 100%)",
          maskImage: "radial-gradient(ellipse 74% 78% at 50% 50%, #000 62%, transparent 100%)",
        }}
      >
        <ThreeCanvas
          width={W}
          height={CANVAS_H}
          camera={{ fov: 36, near: 0.1, far: 100 }}
          gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }}
          style={{ width: W, height: CANVAS_H, background: "transparent" }}
        >
          <CameraSync angle={orbitAngle} dist={camDist} y={2.05} shake={camShake} />
          <ambientLight intensity={0.85} />
          <directionalLight position={[5, 8, 6]} intensity={2.2} color="#FFFBEB" />
          <directionalLight position={[-6, 3, -4]} intensity={1.3} color="#38BDF8" />
          <pointLight position={[-3.5, 2.2, 3.5]} intensity={1.8} color={popped ? "#F43F5E" : "#FBBF24"} />
          <pointLight position={[3, -1.8, 3]} intensity={1.1} color="#FDE68A" />

          {/* Gleaming 4-Coin Real Revenue Pedestal at bottom (raised cleanly clear of label) */}
          <group position={[0, -1.52, 0]}>
            {[0, 1, 2, 3].map((c) => (
              <group key={c} position={[0, c * 0.165, 0]}>
                <mesh geometry={res.geos.coinGeo} material={res.mats.coinMat} />
                <mesh geometry={res.geos.coinRimGeo} material={res.mats.coinRimMat} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.06, 0]} />
              </group>
            ))}
          </group>

          {/* Phase 1: Geodesic Studio-Lit Golden Valuation Bubble */}
          {!popped && (
            <group position={[0, 0.52, 0]} scale={[bubbleScale, bubbleScale, bubbleScale]}>
              <mesh geometry={res.geos.bubbleGeo} material={res.mats.bubbleMat} />
              <mesh geometry={res.geos.cageGeo} material={res.mats.cageMat} rotation={[localT * 0.25, localT * 0.4, 0]} />
              <mesh
                geometry={res.geos.ringGeo}
                material={res.mats.ringMat}
                rotation={[Math.PI * 0.46 + localT * 0.45, localT * 0.65, 0]}
              />
              <mesh
                geometry={res.geos.ringGeo}
                material={res.mats.ringMat}
                rotation={[-Math.PI * 0.34, localT * 0.85, Math.PI * 0.28]}
                scale={[0.88, 0.88, 0.88]}
              />
              <mesh geometry={res.geos.coreGeo} material={res.mats.coreMat} rotation={[localT * 1.1, localT * 1.5, 0]} />
            </group>
          )}

          {/* Phase 2: Bullet-Time Crystalline Shatter (44 faceted glass splinters + dual hairline shockwaves) */}
          {popped && (
            <group position={[0, 0.42, 0]}>
              <mesh
                geometry={res.geos.shockGeo}
                material={res.mats.shockMat}
                rotation={[Math.PI * 0.44 + popElapsed * 0.28, 0.22 + popElapsed * 0.36, 0]}
                scale={[shockScale, shockScale, shockScale]}
              />
              <mesh
                geometry={res.geos.shockGeo}
                material={res.mats.shockMat2}
                rotation={[-Math.PI * 0.32 + popElapsed * 0.2, -0.35 + popElapsed * 0.42, 0]}
                scale={[shockScale * 0.84, shockScale * 0.84, shockScale * 0.84]}
              />
              <mesh
                geometry={res.geos.coreGeo}
                material={res.mats.shardRedMat}
                rotation={[popElapsed * 1.3, popElapsed * 1.7, 0]}
                scale={[0.78, 0.78, 0.78]}
              />
              {shards.map((s, i) => {
                const burstRadius = (0.72 + s.speed * 0.5) * burstEase;
                const slowDrift = Math.sin(popElapsed * 1.3 + i) * 0.13;
                const px = s.dir[0] * burstRadius;
                const py = s.dir[1] * burstRadius * 0.84 + slowDrift;
                const pz = s.dir[2] * burstRadius;
                return (
                  <mesh
                    key={i}
                    geometry={res.geos.shardGeo}
                    material={s.isRed ? res.mats.shardRedMat : res.mats.shardGoldMat}
                    position={[px, py, pz]}
                    rotation={[
                      s.rotSpeed[0] * (0.4 + popElapsed * 0.26),
                      s.rotSpeed[1] * (0.4 + popElapsed * 0.26),
                      s.rotSpeed[2] * (0.4 + popElapsed * 0.26),
                    ]}
                    scale={[s.scale, s.scale * s.stretch, s.scale * 0.42]}
                  />
                );
              })}
            </group>
          )}
        </ThreeCanvas>

        {/* Pedestal label */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: 8,
            transform: "translateX(-50%)",
            font: `800 22px ${T.mono}`,
            color: T.sub,
            letterSpacing: 2,
            whiteSpace: "nowrap",
          }}
        >
          REAL REVENUE BASE
        </div>
      </div>

      {/* Bottom Frameless Paytm Precedent Rail (ZERO glowing dark rounded card box!) */}
      <div
        style={{
          width: W,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingTop: 22,
          paddingBottom: 6,
          borderTop: `2px solid rgba(244,63,94,0.45)`,
          opacity: Math.min(1, paytmSpring * 1.4),
          transform: `translateY(${(1 - paytmSpring) * 28}px)`,
          boxSizing: "border-box",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 118,
              height: 68,
              borderRadius: 16,
              background: "linear-gradient(145deg, #FFFFFF, #E2E8F0)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "6px 10px",
              boxSizing: "border-box",
              flexShrink: 0,
              boxShadow: "0 12px 24px rgba(0,0,0,0.42)",
            }}
          >
            <Img src={staticFile("logos/paytm.svg")} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
          </div>
          <div>
            <div style={{ font: `800 22px ${T.mono}`, color: "#FDA4AF", letterSpacing: 1 }}>
              INDIAN PRECEDENT · PAYTM IPO
            </div>
            <div style={{ font: `900 34px ${T.font}`, color: T.text, marginTop: 4 }}>
              Retail Bought The Peak
            </div>
          </div>
        </div>

        <div style={{ transform: `scale(${0.6 + stampSpring * 0.4})`, textAlign: "right" }}>
          <div style={{ font: `900 66px ${T.font}`, color: T.danger, lineHeight: 0.95, letterSpacing: -2 }}>−70%</div>
          <div style={{ font: `800 19px ${T.mono}`, color: "#FDA4AF", marginTop: 6 }}>POST-IPO DROP</div>
        </div>
      </div>
    </div>
  );
};
