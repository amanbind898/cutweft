import timing from "../../data/js-prototypes.timing.json";
import { STUDIO } from "../../studio.config";
import type { VideoScript } from "../types";

/**
 * "__proto__ vs .prototype | Prototypal Inheritance Explained"
 * Original Player/Warrior example in `trace-the-flow`, synced dynamically to `js-prototypes.timing.json`.
 */
const sc = timing.scenes;
const line = (si: number, li: number, offset = 0) => sc[si].sentences[li].start + offset;
const S = timing.total;

export const jsPrototypesScript: VideoScript = {
  duration: S,
  fps: 30,
  timing,
  music: STUDIO.defaultMusic,
  autoSfx: false,
  meta: {
    category: "JAVASCRIPT · PROTOTYPES",
    handle: STUDIO.handle,
    followChip: false,
  },
  titles: [
    { t: -1, until: line(0, 1), text: "How Does .map(\u2009) Work?" },
  ],
  camera: [
    { t: 0, x: 540, y: 960, zoom: 1 },
    { t: line(0, 1), x: 540, y: 720, zoom: 1.18 },
    { t: sc[1].start, x: 540, y: 960, zoom: 1 },
    { t: sc[3].start, x: 540, y: 940, zoom: 1.05 },
    { t: sc[4].start, x: 540, y: 960, zoom: 1 },
  ],
  entities: [
    // ---- Scene 0: Hook Editor (`arr.js`)
    {
      id: "editor",
      kind: "editor",
      fileName: "arr.js",
      initialCode: "const arr = [1, 2, 3];",
      keys: [
        { t: -1, x: 540, y: 630, scale: 1.05, opacity: 1 },
        { t: sc[1].start, opacity: 0 },
      ],
      actions: [
        { t: 1.4, type: "type", code: "const arr = [1, 2, 3];\narr.[[map]](x => x * 2);", cps: 26 },
        { t: 3.0, type: "run", output: "[2, 4, 6]  ✓ works!" },
        { t: line(0, 1, 0.3), type: "run", output: "where did .map() come from?", error: true },
      ],
    },
    {
      id: "arrBox",
      kind: "stageCard",
      title: "arr = [1, 2, 3]",
      subtitle: "own keys: 0, 1, 2, length",
      tag: "[[Prototype]] → ???",
      keys: [
        { t: -1, x: 540, y: 1030, w: 580, h: 130, opacity: 1 },
        { t: line(0, 1), accent: true, text: "prototypal inheritance" },
        { t: sc[1].start, opacity: 0 },
      ],
    },

    // ---- Scene 1: Why Prototypes Exist (1,000 Players sharing 1 attack() in memory)
    {
      id: "p1Card",
      kind: "stageCard",
      title: "Player 1",
      subtitle: "name: 'Alex'",
      tag: "copy 1",
      keys: [
        { t: sc[1].start, x: 300, y: 680, w: 410, h: 136 },
        { t: line(1, 1), text: "attack() ✗" },
        { t: line(1, 2), text: "links ↓" },
        { t: sc[2].start, opacity: 0 },
      ],
    },
    {
      id: "p2Card",
      kind: "stageCard",
      title: "Player 2",
      subtitle: "name: 'Rahul'",
      tag: "copy 2…1000",
      keys: [
        { t: sc[1].start, x: 780, y: 680, w: 410, h: 136 },
        { t: line(1, 1), text: "attack() ✗" },
        { t: line(1, 2), text: "links ↓" },
        { t: sc[2].start, opacity: 0 },
      ],
    },
    {
      id: "sharedProto",
      kind: "stageCard",
      title: "Player.prototype",
      subtitle: "attack() { … }  · 1 copy in memory",
      tag: "shared ✓",
      keys: [
        { t: line(1, 2, -0.2), x: 540, y: 1120, w: 680, h: 145, accent: true },
        { t: sc[2].start, opacity: 0 },
      ],
    },
    {
      id: "shareLink1",
      kind: "link",
      from: "p1Card",
      to: "sharedProto",
      keys: [
        { t: -1, opacity: 0 },
        { t: line(1, 2), opacity: 1 },
        { t: sc[2].start, opacity: 0 },
      ],
    },
    {
      id: "shareLink2",
      kind: "link",
      from: "p2Card",
      to: "sharedProto",
      keys: [
        { t: -1, opacity: 0 },
        { t: line(1, 2), opacity: 1 },
        { t: sc[2].start, opacity: 0 },
      ],
    },

    // ---- Scene 2: .prototype vs .__proto__
    {
      id: "fnBlueprint",
      kind: "stageCard",
      title: "Player.prototype",
      subtitle: "shared methods blueprint",
      tag: "on function",
      keys: [
        { t: sc[2].start, x: 540, y: 730, w: 540, h: 130 },
        { t: line(2, 1), accent: true, text: "[[blueprint]]" },
        { t: line(2, 2), accent: false },
        { t: sc[3].start, opacity: 0 },
      ],
    },
    {
      id: "instanceCard",
      kind: "stageCard",
      title: "p1 = new Player()",
      subtitle: "p1.[[__proto__]]",
      tag: "live link",
      keys: [
        { t: sc[2].start, x: 540, y: 1140, w: 540, h: 130 },
        { t: line(2, 2), accent: true, text: "[[points up ↑]]" },
        { t: sc[3].start, opacity: 0 },
      ],
    },
    {
      id: "protoLink",
      kind: "link",
      from: "instanceCard",
      to: "fnBlueprint",
      keys: [
        { t: -1, opacity: 0 },
        { t: line(2, 2), opacity: 1 },
        { t: sc[3].start, opacity: 0 },
      ],
    },
    {
      id: "annEqual",
      kind: "label",
      text: "p1.__proto__ === [[Player.prototype]] ✓",
      size: 24,
      keys: [
        { t: line(2, 2, 1.0), x: 540, y: 1315 },
        { t: sc[3].start, opacity: 0 },
      ],
    },

    // ---- Scene 3: Multi-step Prototype Chain -> Object.prototype -> null -> undefined
    {
      id: "protoChain",
      kind: "tree",
      nodes: [
        { id: "p1", label: "p1 (Player instance)", x: 0, y: -210, w: 310 },
        { id: "playerP", label: "Player.prototype · .attack()", x: 0, y: -70, w: 380 },
        { id: "objP", label: "[[Object.prototype]] · .toString()", x: 0, y: 70, w: 420, accent: true },
        { id: "nullN", label: "null → missing = undefined", x: 0, y: 210, w: 360, dim: true },
      ],
      edges: [
        ["p1", "playerP"],
        ["playerP", "objP"],
        ["objP", "nullN"],
      ],
      keys: [
        { t: sc[3].start, x: 540, y: 920, scale: 1.05 },
        { t: sc[4].start, opacity: 0 },
      ],
    },

    // ---- Scene 4: ES6 Class = Syntactic Sugar over Prototypes
    {
      id: "classCard",
      kind: "stageCard",
      title: "class Warrior extends Player",
      subtitle: "super() + shield()",
      tag: "ES6 syntax",
      keys: [
        { t: sc[4].start, x: 540, y: 740, w: 620, h: 135 },
        { t: sc[5].start, opacity: 0 },
      ],
    },
    {
      id: "sugarCard",
      kind: "stageCard",
      title: "Warrior.prototype.__proto__",
      subtitle: "=== Player.prototype",
      tag: "[[syntax sugar]]",
      keys: [
        { t: line(4, 1), x: 540, y: 1120, w: 620, h: 135, accent: true },
        { t: sc[5].start, opacity: 0 },
      ],
    },
    {
      id: "sugarLink",
      kind: "link",
      from: "classCard",
      to: "sugarCard",
      keys: [
        { t: -1, opacity: 0 },
        { t: line(4, 1), opacity: 1 },
        { t: sc[5].start, opacity: 0 },
      ],
    },

    // ---- Scene 5: Danger Trap + Safe Fix
    {
      id: "dangerRoot",
      kind: "stageCard",
      title: "Object.prototype.hack = true",
      subtitle: "leaks into every {} and [] in your app",
      tag: "DON'T MUTATE ✗",
      keys: [
        { t: sc[5].start, x: 540, y: 740, w: 720, h: 145, accent: true },
        { t: sc[6].start, opacity: 0 },
      ],
    },
    {
      id: "safeCard",
      kind: "stageCard",
      title: "Object.getPrototypeOf()",
      subtitle: "clean, explicit prototype linking",
      tag: "[[safe ✓]]",
      keys: [
        { t: line(5, 1), x: 540, y: 1110, w: 720, h: 145, accent: true },
        { t: sc[6].start, opacity: 0 },
      ],
    },

    // ---- Scene 6: Outro
    {
      id: "outroCard",
      kind: "outro",
      badge: "PROTOTYPAL INHERITANCE",
      headline: "[[.prototype]] ≠ .__proto__",
      rows: [
        { step: "1", label: "[[Player.prototype]]", sub: "1 shared blueprint on function" },
        { step: "2", label: "p1.__proto__", sub: "walks up to Object.prototype → null" },
      ],
      tipAt: line(6, 0, 1.0),
      tip: "ES6 class = sugar · use [[Object.getPrototypeOf]](p1) ✓",
      followText: `${STUDIO.handle} · Follow for more JS`,
      keys: [
        { t: sc[6].start, x: 540, y: 920 },
      ],
    },
  ],

  messages: [
    // Scene 1: p1 & p2 share Player.prototype
    { t: line(1, 2, 0.3), from: "p1Card", lane: "sharedProto", tag: "attack()", accent: true, until: sc[2].start },
    { t: line(1, 2, 0.6), from: "p2Card", lane: "sharedProto", tag: "attack()", accent: true, until: sc[2].start },
    // Scene 2: p1.__proto__ -> Player.prototype
    { t: line(2, 2, 0.4), from: "instanceCard", lane: "fnBlueprint", tag: "[[__proto__]]", accent: true, until: sc[3].start },
  ],

  code: [
    { t: line(1, 2), text: "Player.[[prototype]].attack = () => {};" },
    { t: sc[2].start - 0.1, clear: true },
    { t: line(2, 2), text: "p1.[[__proto__]] === Player.prototype;" },
    { t: sc[3].start - 0.1, clear: true },
    { t: line(3, 1), text: "p1.toString()  // → Object.[[prototype]]" },
    { t: sc[4].start - 0.1, clear: true },
    { t: line(4, 1), text: "class Warrior [[extends]] Player {}" },
    { t: sc[5].start - 0.1, clear: true },
    { t: line(5, 1), text: "Object.[[getPrototypeOf]](p1);  // ✓" },
    { t: sc[6].start - 0.1, clear: true },
  ],
};
