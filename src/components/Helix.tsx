import React, { useEffect, useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type HelixEl = Extract<El, { kind: "helix" }>;

/**
 * Three.js hero shot: rotating 3D DNA double helix.
 * At `breakAt` seconds, acetaldehyde damages the DNA — middle rungs snap, turn bio-danger red, and drift apart.
 * All animations are deterministic functions of the frame.
 * Geometries and materials are disposed on unmount to prevent Chromium WebGL context OOM.
 */
export const Helix: React.FC<{ el: HelixEl; at: number }> = ({ el, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps - at;
  const W = 900;
  const H = el.height ?? 680;
  const breakAt = el.breakAt ?? 1.5;

  const count = 22; // number of base pair rungs
  const radius = 1.35;
  const heightSpan = 5.6;

  // Shared geometries
  const sphereGeo = useMemo(() => new THREE.SphereGeometry(0.14, 16, 16), []);
  const cylinderGeo = useMemo(() => new THREE.CylinderGeometry(0.045, 0.045, 1, 12), []);
  const halfCylGeo = useMemo(() => new THREE.CylinderGeometry(0.045, 0.045, 0.5, 12), []);

  // Shared materials
  const accentMat = useMemo(() => new THREE.MeshStandardMaterial({ color: T.accent, roughness: 0.3, metalness: 0.1 }), [T.accent]);
  const normalRungMat = useMemo(() => new THREE.MeshStandardMaterial({ color: T.mode === "light" ? "#94A3B8" : "#E2E8F0", roughness: 0.4 }), [T.mode]);
  const damagedMat = useMemo(() => new THREE.MeshStandardMaterial({ color: T.danger, roughness: 0.3, emissive: T.danger, emissiveIntensity: 0.35 }), [T.danger]);

  // Dispose all Three.js resources on unmount
  useEffect(() => {
    return () => {
      sphereGeo.dispose();
      cylinderGeo.dispose();
      halfCylGeo.dispose();
      accentMat.dispose();
      normalRungMat.dispose();
      damagedMat.dispose();
    };
  }, [sphereGeo, cylinderGeo, halfCylGeo, accentMat, normalRungMat, damagedMat]);

  // Break animation progress
  const breakProgress = interpolate(t, [breakAt, breakAt + 0.65], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.back(1.4)),
  });

  const rotation = t * 1.1; // continuous smooth rotation
  const fade = interpolate(t, [0, 0.35], [0, 1], clamp);

  return (
    <div style={{ position: "relative", width: W, height: H, opacity: fade }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          WebkitMaskImage: "radial-gradient(ellipse 55% 55% at 50% 50%, #000 62%, transparent 100%)",
          maskImage: "radial-gradient(ellipse 55% 55% at 50% 50%, #000 62%, transparent 100%)",
        }}
      >
        <ThreeCanvas
          width={W}
          height={H}
          style={{ background: "transparent" }}
          camera={{ fov: 46, near: 0.1, far: 50, position: [0, 0.2, 5.2] }}
        >
          <ambientLight intensity={T.mode === "light" ? 1.0 : 0.8} />
          <directionalLight position={[4, 6, 5]} intensity={1.2} />
          <directionalLight position={[-4, -4, -3]} intensity={0.5} />

          <group rotation={[0.15, rotation, 0.08]}>
            {Array.from({ length: count }).map((_, i) => {
              const y = -heightSpan / 2 + (i / (count - 1)) * heightSpan;
              const angle = (i / count) * Math.PI * 3.4;

              const xA = Math.cos(angle) * radius;
              const zA = Math.sin(angle) * radius;

              const xB = Math.cos(angle + Math.PI) * radius;
              const zB = Math.sin(angle + Math.PI) * radius;

              // Damaged rungs in the middle
              const isDamaged = i >= 9 && i <= 12;

              if (isDamaged && breakProgress > 0) {
                const spread = breakProgress * 0.45;
                const tilt = breakProgress * 0.35 * (i % 2 === 0 ? 1 : -1);

                return (
                  <group key={i} position={[0, y, 0]}>
                    {/* Outer spheres */}
                    <mesh geometry={sphereGeo} material={accentMat} position={[xA, 0, zA]} />
                    <mesh geometry={sphereGeo} material={accentMat} position={[xB, 0, zB]} />

                    {/* Left broken half */}
                    <group
                      position={[(xA * 0.5) - Math.cos(angle) * spread, (i % 2 ? spread : -spread) * 0.3, (zA * 0.5) - Math.sin(angle) * spread]}
                      rotation={[tilt, -angle, Math.PI / 2 + tilt]}
                    >
                      <mesh geometry={halfCylGeo} material={damagedMat} />
                    </group>

                    {/* Right broken half */}
                    <group
                      position={[(xB * 0.5) - Math.cos(angle + Math.PI) * spread, (i % 2 ? -spread : spread) * 0.3, (zB * 0.5) - Math.sin(angle + Math.PI) * spread]}
                      rotation={[-tilt, -(angle + Math.PI), Math.PI / 2 - tilt]}
                    >
                      <mesh geometry={halfCylGeo} material={damagedMat} />
                    </group>
                  </group>
                );
              }

              // Normal intact rung
              return (
                <group key={i} position={[0, y, 0]}>
                  {/* Outer backbone spheres */}
                  <mesh geometry={sphereGeo} material={accentMat} position={[xA, 0, zA]} />
                  <mesh geometry={sphereGeo} material={accentMat} position={[xB, 0, zB]} />

                  {/* Connecting base-pair rung */}
                  <group rotation={[0, -angle, Math.PI / 2]}>
                    <mesh
                      geometry={cylinderGeo}
                      material={normalRungMat}
                      scale={[1, radius * 2, 1]}
                    />
                  </group>
                </group>
              );
            })}
          </group>
        </ThreeCanvas>
      </div>

      {el.label && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: 18,
            transform: "translateX(-50%)",
            whiteSpace: "nowrap",
            // solid pill: the helix passes behind the label, so it needs its own background to stay readable
            padding: "6px 22px",
            borderRadius: 999,
            background: T.mode === "light" ? "rgba(255,255,255,.92)" : "rgba(5,11,22,.8)",
            border: `2px solid ${breakProgress > 0.5 ? T.danger : T.line}`,
            boxShadow: "0 8px 24px rgba(15,23,42,.15)",
            font: `700 32px ${T.label}`,
            letterSpacing: 4,
            color: breakProgress > 0.5 ? T.danger : T.text, // no CSS transition: Remotion renders frame-by-frame
          }}
        >
          {breakProgress > 0.5 ? `${el.label} · DAMAGED` : el.label}
        </div>
      )}
    </div>
  );
};
