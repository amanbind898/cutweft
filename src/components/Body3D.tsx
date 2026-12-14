import React, { useEffect, useMemo, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { continueRender, delayRender, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { ArchTime, El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";
import { Human } from "./deepdive/human";
import { xrayMaterial } from "./deepdive/organs";

type Body3DEl = Extract<El, { kind: "body3d" }>;
type Target = "body" | "brain" | "liver" | "stomach";
type Region = "frontal" | "cerebellum" | "hippocampus";
type Vec3 = [number, number, number];

const DAMAGE = new THREE.Color("#EF4444");
const ORGAN_COLORS: Record<string, string> = {
  liver: "#9B3B45", stomach: "#E8909C",
  brain_frontal: "#F2B8C0", brain_cerebellum: "#E8A7B1", brain_hippocampus: "#F5C2C9", brain_rest: "#F2B8C0",
};

/** Real anatomy (BodyParts3D, built by scripts/build-anatomy.mjs) — parsed once per tab, geometries built per mount. */
type PartTable = { name: string; posOffset: number; posCount: number; idxOffset: number; idxCount: number };
let anatomyCache: Promise<{ buf: ArrayBuffer; parts: PartTable[] }> | null = null;
const loadAnatomy = () =>
  (anatomyCache ??= Promise.all([
    fetch(staticFile("anatomy/body.bin")).then((r) => r.arrayBuffer()),
    fetch(staticFile("anatomy/body.json")).then((r) => r.json()),
  ]).then(([buf, j]) => ({ buf, parts: j.parts as PartTable[] })));

/**
 * "Three worlds" body explainer:
 * real world = the clothed Deep Dive person → at `xrayAt` (flash + scan line) the REAL anatomy takes over: the body shell
 * (BodyParts3D skin) as cyan x-ray glass with real liver, stomach and brain inside. `focus` flies the camera to an organ
 * (computed from its real position) with a pill `label`; `region` lights one brain region (frontal / cerebellum /
 * hippocampus); `damage` turns an organ red. Own dark "monitor" panel so the glow works on light palettes too.
 * Pure function of the frame; GPU resources freed on unmount.
 */
export const Body3D: React.FC<{ el: Body3DEl; at: number; starts: number[] }> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const abs = (x: ArchTime) => (x.s !== undefined ? starts[x.s] ?? at : at) + x.at;
  const W = el.width ?? 900;
  const H = el.height ?? 900;

  // --- real-world person (Deep Dive kit) ---
  const human = useMemo(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const h: any = new Human({ face: true }); // ported JS class (no types)
    return h;
  }, []);

  // --- real anatomy (async load, render waits for it) ---
  const [anatomy, setAnatomy] = useState<{ group: THREE.Group; meshes: Record<string, THREE.Mesh>; centers: Record<string, Vec3>; xmat: THREE.ShaderMaterial } | null>(null);
  const [handle] = useState(() => delayRender("anatomy"));
  useEffect(() => {
    let alive = true;
    let built: { group: THREE.Group; xmat: THREE.ShaderMaterial } | null = null;
    loadAnatomy().then(({ buf, parts }) => {
      if (!alive) return;
      const group = new THREE.Group();
      const meshes: Record<string, THREE.Mesh> = {};
      const centers: Record<string, Vec3> = {};
      const xmat = xrayMaterial("#4FD1E8", 1);
      for (const p of parts) {
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(buf, p.posOffset, p.posCount), 3));
        g.setIndex(new THREE.BufferAttribute(new Uint32Array(buf, p.idxOffset, p.idxCount), 1));
        g.computeVertexNormals();
        g.computeBoundingBox();
        const c = new THREE.Vector3();
        g.boundingBox!.getCenter(c);
        centers[p.name] = [c.x, c.y, c.z];
        const mat = p.name === "skin" ? xmat : new THREE.MeshPhysicalMaterial({ color: ORGAN_COLORS[p.name] ?? "#E8909C", roughness: 0.4, clearcoat: 0.7, clearcoatRoughness: 0.3, emissive: ORGAN_COLORS[p.name] ?? "#E8909C", emissiveIntensity: 0.15 });
        const m = new THREE.Mesh(g, mat);
        meshes[p.name] = m;
        group.add(m);
      }
      // whole-brain centre = average of its regions
      const br = Object.keys(centers).filter((k) => k.startsWith("brain_")).map((k) => centers[k]);
      centers.brain = [0, 1, 2].map((i) => br.reduce((s, v) => s + v[i], 0) / br.length) as Vec3;
      built = { group, xmat };
      setAnatomy({ group, meshes, centers, xmat }); // <ReadyGate> redraws the canvas with it, then releases the frame
    });
    return () => {
      alive = false;
      if (built) {
        built.group.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); if (m.material !== built!.xmat) (m.material as THREE.Material).dispose(); } });
        built.xmat.dispose();
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // --- world: real → x-ray ---
  const xrayT = el.xrayAt !== undefined ? abs(el.xrayAt) : -Infinity;
  const xray = t >= xrayT && !!anatomy;
  const flash = interpolate(t, [xrayT - 0.05, xrayT, xrayT + 0.35], [0, 0.85, 0], clamp);
  human.group.visible = !xray;
  if (anatomy) anatomy.group.visible = xray;

  // idle life: breathing + sway (person); slow turn of the anatomy so it never looks frozen
  human.pose({ spine: [2, Math.sin(t * 0.8) * 3, 0], head: [Math.sin(t * 0.6) * 3, Math.sin(t * 0.5) * 5, 0], shL: [0, 0, 8], shR: [0, 0, 8], elL: 10, elR: 10 });
  human.parts[0].scale.setScalar(1 + 0.012 * Math.sin(t * 2.2));
  if (anatomy) anatomy.group.rotation.y = Math.sin(t * 0.35) * 0.12;

  // --- camera targets: body shot + organ shots from the real organ positions ---
  const focus = [{ at: -100, target: "body" as Target, label: undefined as string | undefined, region: undefined as Region | undefined },
    ...(el.focus ?? []).map((f) => ({ at: abs(f), target: f.target, label: f.label, region: f.region }))];
  const cur = focus.filter((f) => t >= f.at).pop()!;
  const prev = focus[Math.max(0, focus.indexOf(cur) - 1)];
  const shot = (target: Target): { pos: Vec3; look: Vec3 } => {
    if (target === "body" || !anatomy) return { pos: [0.5, 1.05, 2.9], look: [0, 0.95, 0] };
    const c = anatomy.centers[target];
    const off: Record<Exclude<Target, "body">, Vec3> = { brain: [0.22, 0.06, 0.38], liver: [-0.3, 0.06, 0.62], stomach: [0.3, 0.06, 0.6] };
    const o = off[target];
    return { pos: [c[0] + o[0], c[1] + o[1], c[2] + o[2]], look: c };
  };
  const k = interpolate(t, [cur.at, cur.at + 1.0], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const a = shot(prev.target), b = shot(cur.target);
  const pos = a.pos.map((v, i) => v + (b.pos[i] - v) * k) as Vec3;
  const look = a.look.map((v, i) => v + (b.look[i] - v) * k) as Vec3;
  pos[0] += Math.sin(t * 0.4) * 0.05; // the camera never stops

  // --- organ colours: region highlight + damage pulses ---
  if (anatomy) {
    const lit = (name: string) => {
      const organ = name.startsWith("brain_") ? "brain" : name;
      const hit = (el.damage ?? []).filter((d) => d.organ === organ).map(abs).filter((s) => t >= s).pop();
      const dmg = hit === undefined ? 0 : interpolate(t, [hit, hit + 0.6], [0, 1], clamp) * (0.55 + 0.45 * Math.sin((t - hit) * 7));
      const region = cur.region && name === `brain_${cur.region}` ? interpolate(t, [cur.at + 0.6, cur.at + 1.0], [0, 1], clamp) : 0;
      return Math.max(dmg * (cur.region && name.startsWith("brain_") ? 0.35 : 1), region);
    };
    // when a brain region is named, the rest of the brain turns to translucent glass so deep regions (hippocampus) show
    const regionOn = cur.region ? interpolate(t, [cur.at + 0.5, cur.at + 1.0], [0, 1], clamp) : 0;
    for (const [name, m] of Object.entries(anatomy.meshes)) {
      if (name === "skin") continue;
      const mat = m.material as THREE.MeshPhysicalMaterial;
      const kk = lit(name);
      const isRegion = !!cur.region && name === `brain_${cur.region}`;
      const ghost = name.startsWith("brain_") && !isRegion ? regionOn : 0;
      mat.color.set(ORGAN_COLORS[name] ?? "#E8909C").lerp(DAMAGE, kk);
      mat.emissive.copy(mat.color);
      mat.emissiveIntensity = 0.15 + kk * (isRegion ? 0.55 : 0.9);
      mat.transparent = ghost > 0.01;
      mat.opacity = 1 - 0.78 * ghost;
      mat.depthWrite = ghost < 0.5;
      m.renderOrder = isRegion ? 2 : 1;
    }
  }

  const labelK = interpolate(t, [cur.at + 0.7, cur.at + 1.0], [0, 1], clamp);
  const fade = interpolate(t, [at, at + 0.4], [0, 1], clamp);

  return (
    <div style={{ position: "relative", width: W, height: H, borderRadius: 36, overflow: "hidden", opacity: fade,
      ...(el.bare ? {} : {
        background: xray ? "radial-gradient(ellipse at 50% 40%, #0F2A44 0%, #050B16 75%)" : "radial-gradient(ellipse at 50% 30%, #FFE7C7 0%, #F3C99A 60%, #D9A273 100%)",
        boxShadow: "0 30px 70px rgba(15,23,42,.35)", border: `3px solid ${xray ? "rgba(79,209,232,.45)" : "rgba(255,255,255,.7)"}` }) }}>
      <ThreeCanvas width={W} height={H} style={{ background: "transparent" }} camera={{ fov: 40, near: 0.01, far: 50, position: pos }}>
        <CameraSync pos={pos} look={look} />
        {xray ? (
          <>
            <hemisphereLight args={["#9FD9FF", "#05080F", 0.7]} />
            <directionalLight position={[1.5, 3, 3]} intensity={2.4} color="#FFF4F0" />
            <directionalLight position={[-2, 1.5, -1]} intensity={0.8} color="#7FDDF2" />
          </>
        ) : (
          <>
            <hemisphereLight args={["#FFF1E2", "#8A5A3C", 0.9]} />
            <directionalLight position={[2.6, 3.2, 3]} intensity={2.6} color="#FFD9AE" />
            <directionalLight position={[-2, 2, -2]} intensity={0.8} color="#CFE0FF" />
          </>
        )}
        <primitive object={human.group} />
        {anatomy && <primitive object={anatomy.group} />}
        {anatomy && <ReadyGate handle={handle} />}
      </ThreeCanvas>
      {flash > 0 && <div style={{ position: "absolute", inset: 0, background: "#E0F7FF", opacity: flash }} />}
      {xray && t - xrayT < 1 && <div style={{ position: "absolute", left: 0, right: 0, height: 6, top: `${((t - xrayT) / 1) * 100}%`, background: "rgba(79,209,232,.8)", boxShadow: "0 0 30px #4FD1E8" }} />}
      {cur.label && (
        <div style={{ position: "absolute", left: "50%", bottom: 40, transform: `translateX(-50%) scale(${0.8 + 0.2 * labelK})`, opacity: labelK, whiteSpace: "nowrap",
          font: `800 40px ${T.font}`, letterSpacing: 2, color: "#fff", background: "rgba(5,11,22,.72)", border: "2px solid rgba(79,209,232,.6)", padding: "10px 30px", borderRadius: 999 }}>{cur.label}</div>
      )}
      {el.label && !cur.label && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, textAlign: "center", font: `700 32px ${T.label}`, letterSpacing: 4, color: xray ? "#BDEFF8" : "#5B3A22" }}>{el.label}</div>
      )}
      {xray && !el.bare && (
        <div style={{ position: "absolute", right: 18, top: 14, font: `500 18px ${T.mono}`, color: "rgba(189,239,248,.55)" }}>3D anatomy: BodyParts3D (CC BY-SA)</div>
      )}
    </div>
  );
};

/** The canvas only redraws on frame changes; after the async anatomy load, draw once more, THEN release the frame. */
const ReadyGate: React.FC<{ handle: number }> = ({ handle }) => {
  const { advance } = useThree();
  React.useLayoutEffect(() => {
    advance(performance.now());
    continueRender(handle);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
};

const CameraSync: React.FC<{ pos: Vec3; look: Vec3 }> = ({ pos, look }) => {
  const { camera } = useThree();
  camera.position.set(...pos);
  camera.lookAt(...look);
  return null;
};
