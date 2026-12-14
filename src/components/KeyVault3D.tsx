import React, { useEffect, useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { ArchTime, El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type KeyVaultEl = Extract<El, { kind: "keyVault3D" }>;

const W = 820;

/**
 * Three.js hero shot (`@remotion/three`, `three@0.169.0`, `@react-three/fiber@8.17.10`):
 * A glowing 3D Golden Cryptographic Key floating inside a translucent glass server vault
 * with rotating holographic security rings, paired with a crisp DOM per-account entitlement card.
 *
 * Rules followed:
 * - Deterministic camera driven every frame via `CameraSync` (never mount-only camera prop).
 * - Elevated 3/4 camera angle (never level with a flat plane).
 * - Disposes every BufferGeometry / Material on unmount so headless Chromium never leaks GPU memory.
 */
export const KeyVault3D: React.FC<{
  el: KeyVaultEl;
  at: number;
  starts: number[];
}> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const localT = Math.max(0, t - at);
  const H = el.height ?? 650;

  const abs = (x?: ArchTime): number | null =>
    x === undefined ? null : (x.s !== undefined ? starts[x.s] ?? at : at) + x.at;
  const verifyT = abs(el.verifyAt);
  const verified = verifyT !== null && t >= verifyT;
  const verifyProg =
    verifyT !== null
      ? interpolate(t, [verifyT, verifyT + 0.6], [0, 1], {
          ...clamp,
          easing: Easing.out(Easing.cubic),
        })
      : 0;

  // Pre-build reusable geometries & materials and dispose cleanly on unmount
  const resources = useMemo(() => {
    const goldMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#FBBF24"),
      metalness: 0.9,
      roughness: 0.18,
      emissive: new THREE.Color("#D97706"),
      emissiveIntensity: 0.45,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#38BDF8"),
      transparent: true,
      opacity: 0.14,
      roughness: 0.1,
      metalness: 0.1,
      side: THREE.DoubleSide,
    });
    const edgeMat = new THREE.LineBasicMaterial({
      color: new THREE.Color(T.accent),
      transparent: true,
      opacity: 0.85,
    });
    const ringMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(T.accent),
      transparent: true,
      opacity: 0.55,
    });
    const scanMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#4ADE80"),
      transparent: true,
      opacity: 0.75,
    });

    const bowGeo = new THREE.TorusGeometry(0.55, 0.12, 20, 48);
    const collarGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.14, 24);
    const shaftGeo = new THREE.CylinderGeometry(0.1, 0.1, 1.85, 24);
    const tooth1Geo = new THREE.BoxGeometry(0.36, 0.14, 0.12);
    const tooth2Geo = new THREE.BoxGeometry(0.24, 0.14, 0.12);
    const tooth3Geo = new THREE.BoxGeometry(0.42, 0.14, 0.12);
    const vaultBoxGeo = new THREE.BoxGeometry(3.2, 3.6, 3.2);
    const vaultEdgesGeo = new THREE.EdgesGeometry(vaultBoxGeo);
    const outerRingGeo = new THREE.TorusGeometry(2.35, 0.025, 12, 72);
    const innerRingGeo = new THREE.TorusGeometry(1.95, 0.02, 12, 64);
    const scanRingGeo = new THREE.TorusGeometry(1.55, 0.04, 12, 48);

    return {
      mats: { goldMat, glassMat, edgeMat, ringMat, scanMat },
      geos: {
        bowGeo,
        collarGeo,
        shaftGeo,
        tooth1Geo,
        tooth2Geo,
        tooth3Geo,
        vaultBoxGeo,
        vaultEdgesGeo,
        outerRingGeo,
        innerRingGeo,
        scanRingGeo,
      },
    };
  }, [T.accent]);

  useEffect(() => {
    return () => {
      Object.values(resources.geos).forEach((g) => g.dispose());
      Object.values(resources.mats).forEach((m) => m.dispose());
    };
  }, [resources]);

  // Deterministic 3D camera orbit (elevated 3/4 view looking down at the vault)
  const orbitAngle = interpolate(localT, [0, 6], [0.45, 1.35], clamp);
  const camDist = interpolate(localT, [0, 1.2], [7.2, 5.8], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const camPos: [number, number, number] = [
    Math.sin(orbitAngle) * camDist,
    2.25 + Math.sin(localT * 0.7) * 0.25,
    Math.cos(orbitAngle) * camDist,
  ];
  const lookAtVec = useMemo(() => new THREE.Vector3(0, -0.1, 0), []);

  // Key float + rotation
  const keyRotY = localT * 1.15;
  const keyFloatY = Math.sin(localT * 2.4) * 0.16;
  const ringRotZ = localT * 0.45;
  const scanY = interpolate(verifyProg, [0, 1], [-1.5, 1.5], clamp);

  const fade = interpolate(localT, [0, 0.35], [0, 1], clamp);
  const accountId = el.accountId ?? "PSN-9F4A-82C1";

  return (
    <div
      style={{
        position: "relative",
        width: W,
        height: H,
        margin: "0 auto",
        opacity: fade,
        borderRadius: 24,
        background: "radial-gradient(ellipse at 50% 44%, rgba(34,211,238,0.12), rgba(7,12,24,0.82) 70%)",
        border: `1.5px solid rgba(${T.accentRgb}, 0.28)`,
        overflow: "hidden",
      }}
    >
      {/* Top Vault Classification Pill */}
      <div
        style={{
          position: "absolute",
          top: 18,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 5,
          padding: "7px 22px",
          borderRadius: 999,
          background: "rgba(9, 16, 32, 0.88)",
          border: `1.5px solid ${verified ? T.ok : T.accent}`,
          font: `700 22px ${T.mono}`,
          color: verified ? T.ok : T.accent,
          letterSpacing: 1.5,
          whiteSpace: "nowrap",
        }}
      >
        {el.label ?? "SONY PSN SECURITY VAULT"}
      </div>

      {/* Soft-masked Three.js WebGL Canvas */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          WebkitMaskImage: "radial-gradient(ellipse 56% 52% at 50% 46%, #000 62%, transparent 100%)",
          maskImage: "radial-gradient(ellipse 56% 52% at 50% 46%, #000 62%, transparent 100%)",
        }}
      >
        <ThreeCanvas
          width={W}
          height={H}
          style={{ background: "transparent" }}
          camera={{ fov: 46, near: 0.1, far: 100, position: camPos }}
        >
          <CameraSync pos={camPos} look={lookAtVec} />
          <ambientLight intensity={0.7} />
          <directionalLight position={[5, 8, 5]} intensity={1.8} color="#FFFFFF" />
          <pointLight position={[-4, 2, 3]} intensity={2.2} color="#FBBF24" />
          <pointLight position={[3, -3, -3]} intensity={1.8} color={T.accent} />

          {/* Translucent Glass Vault Cube + Glowing Wireframe */}
          <group position={[0, 0.15, 0]}>
            <mesh geometry={resources.geos.vaultBoxGeo} material={resources.mats.glassMat} />
            <lineSegments geometry={resources.geos.vaultEdgesGeo} material={resources.mats.edgeMat} />

            {/* Rotating Security Rings */}
            <mesh
              geometry={resources.geos.outerRingGeo}
              material={resources.mats.ringMat}
              rotation={[Math.PI / 2.2, 0.2, ringRotZ]}
            />
            <mesh
              geometry={resources.geos.innerRingGeo}
              material={resources.mats.ringMat}
              rotation={[Math.PI / 1.8, -0.35, -ringRotZ * 1.3]}
            />

            {/* Verification Laser Scan Ring */}
            {verified && verifyProg < 0.99 && (
              <mesh
                geometry={resources.geos.scanRingGeo}
                material={resources.mats.scanMat}
                position={[0, scanY, 0]}
                rotation={[Math.PI / 2, 0, 0]}
              />
            )}

            {/* Floating 3D Golden Cryptographic Key */}
            <group position={[0, keyFloatY, 0]} rotation={[0.18, keyRotY, 0.12]}>
              {/* Bow (ring handle) */}
              <mesh
                geometry={resources.geos.bowGeo}
                material={resources.mats.goldMat}
                position={[0, 1.0, 0]}
              />
              {/* Collar */}
              <mesh
                geometry={resources.geos.collarGeo}
                material={resources.mats.goldMat}
                position={[0, 0.42, 0]}
              />
              {/* Shaft */}
              <mesh
                geometry={resources.geos.shaftGeo}
                material={resources.mats.goldMat}
                position={[0, -0.5, 0]}
              />
              {/* Key Bit Teeth */}
              <mesh
                geometry={resources.geos.tooth1Geo}
                material={resources.mats.goldMat}
                position={[0.24, -0.85, 0]}
              />
              <mesh
                geometry={resources.geos.tooth2Geo}
                material={resources.mats.goldMat}
                position={[0.18, -1.12, 0]}
              />
              <mesh
                geometry={resources.geos.tooth3Geo}
                material={resources.mats.goldMat}
                position={[0.27, -1.36, 0]}
              />
            </group>
          </group>
        </ThreeCanvas>
      </div>

      {/* Bottom Per-Account Entitlement Card (Crisp DOM Overlay) */}
      <div
        style={{
          position: "absolute",
          left: 24,
          right: 24,
          bottom: 18,
          zIndex: 5,
          padding: "16px 22px",
          borderRadius: 18,
          background: "rgba(9, 16, 32, 0.92)",
          border: `2px solid ${verified ? T.ok : "rgba(251,191,36,0.55)"}`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 16,
        }}
      >
        <div>
          <div style={{ font: `700 20px ${T.label}`, color: T.warn, letterSpacing: 1.5 }}>
            UNIQUE PURCHASE ENTITLEMENT
          </div>
          <div style={{ font: `800 28px ${T.mono}`, color: T.text, marginTop: 2 }}>
            #{accountId}
          </div>
        </div>
        <div
          style={{
            padding: "8px 16px",
            borderRadius: 12,
            background: verified ? "rgba(74,222,128,0.16)" : "rgba(251,191,36,0.14)",
            border: `1.5px solid ${verified ? T.ok : T.warn}`,
            font: `800 22px ${T.mono}`,
            color: verified ? T.ok : T.warn,
            whiteSpace: "nowrap",
          }}
        >
          {verified ? "ACCOUNT BOUND ✓" : "KEY SEALED 🔒"}
        </div>
      </div>
    </div>
  );
};

/** Drives the R3F camera every frame so ThreeCanvas renders deterministically. */
const CameraSync: React.FC<{ pos: [number, number, number]; look: THREE.Vector3 }> = ({ pos, look }) => {
  const { camera } = useThree();
  camera.position.set(...pos);
  camera.lookAt(look);
  return null;
};
