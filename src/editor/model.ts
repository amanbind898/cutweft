import { z } from "zod";
export const FPS = 30;
export const formats = { "16:9": [1920, 1080], "9:16": [1080, 1920], "1:1": [1080, 1080] } as const;
const frame = z
  .number()
  .int()
  .min(0)
  .max(30 * 60 * 60);
const pose = z.object({
  at: frame,
  x: z.number().min(-100).max(200),
  y: z.number().min(-100).max(200),
  scale: z.number().min(0.05).max(5),
  rotate: z.number().min(-360).max(360),
  opacity: z.number().min(0).max(1),
});
const base = z.object({
  keys: z.array(pose).default([]),
  travel: frame.optional(),
  id: z.string().min(1),
  lane: z.number().int().min(0).max(99),
  start: frame,
  length: frame.min(1),
  offset: frame,
  name: z.string().max(300),
  kind: z.enum(["text", "image", "video", "audio"]),
  asset: z.string(),
  size: z.number().min(8).max(500),
  font: z.enum(["Inter Variable", "Georgia", "Arial", "Courier New"]),
  bold: z.boolean(),
  italic: z.boolean(),
  tracking: z.number().min(-20).max(80),
  color: z.string().regex(/^#[0-9a-f]{6}$/i),
  x: z.number().min(-100).max(200),
  y: z.number().min(-100).max(200),
  rotate: z.number().min(-360).max(360),
  scale: z.number().min(0.05).max(5),
  opacity: z.number().min(0).max(1),
  motion: z.enum(["Still", "Fade", "Rise", "Push in", "Drift"]),
  volume: z.number().min(0).max(1),
  hidden: z.boolean(),
});
export type Clip = z.infer<typeof base>;
const asset = z.object({
  id: z.string(),
  name: z.string(),
  kind: z.enum(["image", "audio", "video"]),
  frames: frame,
  src: z
    .string()
    .regex(
      /^data:(image\/(png|jpeg|webp)|video\/(mp4|webm)|audio\/(mpeg|mp3|wav|x-wav|ogg|mp4|webm));base64,[A-Za-z0-9+/=]+$/,
    ),
});
export type Asset = z.infer<typeof asset>;
export const schema = z
  .object({
    version: z.literal(1),
    name: z.string().max(120),
    format: z.enum(["16:9", "9:16", "1:1"]),
    assets: z.array(asset),
    clips: z.array(base).max(500),
  })
  .superRefine((p, ctx) => {
    const ids = new Set<string>();
    if (
      new Set(p.assets.map((a) => a.id)).size !== p.assets.length ||
      p.assets.some(
        (a) =>
          !a.src.startsWith("data:" + a.kind + "/") ||
          /^(sky[0-3]|score)$/.test(a.id) ||
          (!a.frames && a.kind !== "image"),
      )
    )
      ctx.addIssue({ code: "custom", message: "Invalid asset" });

    for (const c of p.clips) {
      if (c.keys.some((k, i) => i > 0 && k.at <= c.keys[i - 1].at))
        ctx.addIssue({ code: "custom", message: "Invalid keyframe order" });
      const a = p.assets.find((a) => a.id === c.asset && a.kind === c.kind);
      if (
        c.start + c.length > 108000 ||
        ids.has(c.id) ||
        (!a &&
          c.kind !== "text" &&
          !(c.kind === "image" && /^sky[0-3]$/.test(c.asset)) &&
          !(c.kind === "audio" && c.asset === "score")) ||
        ((a?.frames || c.asset === "score") && c.offset + c.length > (a?.frames || 720))
      )
        ctx.addIssue({ code: "custom", message: "Invalid clip or missing media" });
      ids.add(c.id);
    }
  });
export type Project = z.infer<typeof schema>;
export const id = () => crypto.randomUUID();
export const duration = (p: Project) => Math.max(30, ...p.clips.map((c) => c.start + c.length));
export const active = (c: Clip, f: number) => c.start <= f && c.start + c.length > f && !c.hidden;
export const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
export function clip(
  kind: Clip["kind"],
  name: string,
  start: number,
  length: number,
  lane: number,
  opts: Partial<Clip> = {},
): Clip {
  return {
    keys: [],
    kind,
    id: id(),
    lane,
    start,
    length,
    name,
    offset: 0,
    asset: "",
    font: "Inter Variable",
    size: 120,
    bold: true,
    italic: false,
    tracking: -4,
    color: "#ffffff",
    x: 50,
    y: 50,
    scale: 1,
    rotate: 0,
    opacity: 1,
    motion: "Still",
    hidden: false,
    volume: 0.8,
    ...opts,
  };
}
export const scenes = ["The Ascent", "Blue Hour", "Afterglow", "Eclipse"];
export const preset = (n: number, start: number) => [
  clip("text", ["Beyond", "Stillness", "Embers", "Orbit"][n], start, 180, 0, {
    size: 216,
    tracking: -10,
    y: 46,
    motion: "Rise",
  }),
  clip(
    "text",
    ["A JOURNEY INTO THE WILD", "BENEATH THE SURFACE", "THE LAST LIGHT", "ACROSS THE VOID"][n],
    start,
    180,
    1,
    { size: 30, tracking: 10, y: 61, bold: false, motion: "Fade" },
  ),
  clip("image", scenes[n], start, 180, 2, { asset: "sky" + n, motion: "Push in" }),
];
export const demo = (): Project => ({
  name: "Beyond the Horizon",
  version: 1,
  format: "16:9",
  assets: [],
  clips: [
    ...scenes.flatMap((_, i) => preset(i, i * 180)),
    clip("audio", "Ambient Drift", 0, 720, 3, { asset: "score" }),
  ],
});
export const tc = (f: number) =>
  [Math.floor(f / 1800), Math.floor(f / 30) % 60, Math.floor(f) % 30]
    .map((x) => String(x).padStart(2, "0"))
    .join(":");
export function saveFile(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
export function database() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open(location.hostname === "127.0.0.1" ? "content-studio" : "cutweft", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("projects");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
export const db = database();
export async function store(p: Project) {
  const handle = await db;
  return new Promise<void>((ok, fail) => {
    const tx = handle.transaction("projects", "readwrite");
    tx.objectStore("projects").put(p, "latest");
    tx.oncomplete = () => ok();
    tx.onabort = () => fail(tx.error);
  });
}
export async function restore(): Promise<Project> {
  const handle = await db;
  return new Promise((ok, fail) => {
    const req = handle.transaction("projects").objectStore("projects").get("latest");
    req.onsuccess = () => {
      const parsed = schema.safeParse(req.result);
      ok(parsed.success ? parsed.data : demo());
    };
    req.onerror = () => fail(req.error);
  });
}
export async function fromFile(file: File): Promise<Asset> {
  if (
    !/^(image\/(png|jpeg|webp)|video\/(mp4|webm)|audio\/(mpeg|mp3|wav|x-wav|ogg|mp4|webm))$/.test(file.type)
  )
    throw Error("Choose a JPEG, PNG, WebP, MP4, WebM, MP3, M4A, OGG or WAV file.");
  if (file.size > 50 * 1024 * 1024) throw Error("Choose a file smaller than 50 MB.");
  const src = await new Promise<string>((ok, fail) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result));
    r.onerror = () => fail(r.error);
    r.readAsDataURL(file);
  });
  const kind = file.type.split("/")[0] as Asset["kind"];
  const frames = await new Promise<number>((ok, fail) => {
    const error = () => fail(Error("This browser cannot decode " + file.name));
    if (kind === "image") {
      const img = new Image();
      img.onload = () => ok(0);
      img.onerror = error;
      img.src = src;
      return;
    }
    const media = document.createElement(kind);
    media.preload = "metadata";
    media.onloadedmetadata = () =>
      Number.isFinite(media.duration) ? ok(Math.max(1, Math.floor(media.duration * FPS))) : error();
    media.onerror = error;
    media.src = src;
  });
  if (frames > 108000) throw Error("Use a clip under 60 minutes.");
  return { src, frames, id: id(), kind, name: file.name };
}

export const zOrder = (a: Clip, b: Clip) =>
  Number(a.kind === "text") - Number(b.kind === "text") || a.lane - b.lane;

type Pose = z.infer<typeof pose>;
export function atFrame(c: Clip, at: number): Pose {
  const index = c.keys.findIndex((k) => k.at >= at);
  const a = index < 0 ? c.keys[c.keys.length - 1] : c.keys[index - 1];
  const b = index < 0 ? undefined : c.keys[index];
  const from = a ?? b ?? c,
    to = b ?? from;
  const u = a && b ? clamp((at - a.at) / (b.at - a.at), 0, 1) : 0;
  const t = u * u * (3 - 2 * u);
  const mix = (key: keyof Omit<Pose, "at">) => from[key] + (to[key] - from[key]) * t;
  return {
    at,
    x: mix("x"),
    y: mix("y"),
    scale: mix("scale"),
    rotate: mix("rotate"),
    opacity: mix("opacity"),
  };
}
export function setPose(c: Clip, at: number, diff: Partial<Clip>): Clip {
  const keys = Object.keys(diff);
  if (!c.keys.length || !keys.every((k) => ["x", "y", "scale", "rotate", "opacity"].includes(k)))
    return { ...c, ...diff };
  const pose = { ...atFrame(c, at), ...diff };
  return { ...c, keys: [...c.keys.filter((k) => k.at !== at), pose].sort((a, b) => a.at - b.at) };
}
export function togglePose(c: Clip, at: number): Clip {
  const pose = atFrame(c, at);
  const keys = c.keys.some((k) => k.at === at)
    ? c.keys.filter((k) => k.at !== at)
    : [...c.keys, pose].sort((a, b) => a.at - b.at);
  const { at: _, ...values } = pose;
  return { ...c, ...values, keys };
}
