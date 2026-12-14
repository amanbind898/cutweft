import { Camera, Short, Transition } from "./types";

/**
 * Editing decisions a pro editor would vary per video: how each scene cuts in, how the camera moves,
 * and the background. Anything not set in the data is picked deterministically from the video id, so two
 * videos look different but the same video always renders the same.
 */

const hash = (str: string) => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
};

const CUTS: Transition[] = ["zoom", "whip", "wipe", "flash", "slide", "glitch"];
const CAMERAS: Camera[] = ["push", "drift", "pull", "push"];
const BACKGROUNDS = ["grid", "dots", "lines", "aurora", "mesh", "blueprint"] as const;

export type SceneEdit = { transition: Transition; camera: Camera; next?: Transition };
export type VideoEdit = { seed: number; background: (typeof BACKGROUNDS)[number]; captions: "pop" | "words" | "line"; scenes: SceneEdit[] };

export const planEdit = (short: Short): VideoEdit => {
  const h = hash(short.id);
  const transitions = short.scenes.map((sc, i) => sc.transition ?? CUTS[(h + i * 5) % CUTS.length]);
  // never the same cut twice in a row
  for (let i = 1; i < transitions.length; i++) {
    if (!short.scenes[i].transition && transitions[i] === transitions[i - 1]) transitions[i] = CUTS[(CUTS.indexOf(transitions[i]) + 1) % CUTS.length];
  }
  return {
    seed: h,
    background: short.look?.background ?? BACKGROUNDS[h % BACKGROUNDS.length],
    captions: short.look?.captions ?? "pop",
    scenes: short.scenes.map((sc, i) => ({
      transition: transitions[i],
      camera: sc.camera ?? CAMERAS[((h >>> 3) + i * 3) % CAMERAS.length],
      next: transitions[i + 1],
    })),
  };
};
