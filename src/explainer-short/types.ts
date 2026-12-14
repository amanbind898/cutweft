// Scene-script types for the "dotted-particle explainer" Short style.
// A video = one continuous stage. Nothing is cut; entities are keyframed.
// All times are in SECONDS. All coordinates are stage pixels (1080x1920),
// x/y = centre of the entity.

/** Text with accent spans: "reader[[007]]@example.com" -> "007" renders in accent blue. */
export type RichText = string;

/**
 * A keyframe. Numeric fields animate (spring) INTO the new value starting at `t`.
 * Non-numeric fields switch at `t`.
 */
export type Key = {
  t: number;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  scale?: number;
  opacity?: number;
  /** 0..1 "ghost" amount: dimmed / down / inactive look. */
  dim?: number;
  /** Outline / glyph rendered in accent colour. */
  accent?: boolean;
  /** Replace label / value text from this point on. */
  text?: RichText;
};

type Base = {
  id: string;
  keys: Key[];
};

export type SphereEntity = Base & {
  kind: 'sphere';
  /** Mono caption under the sphere ("producer"). Changeable via key.text. */
  label?: RichText;
  /** Big glyph in the middle ("X"). */
  glyph?: string;
  /** Diameter in px (default 110). */
  size?: number;
  points?: number;
};

export type CylinderEntity = Base & {
  kind: 'cylinder';
  /** Mono value under the DB. Changeable via key.text. */
  label?: RichText;
  size?: number;
};

export type ContainerEntity = Base & {
  kind: 'container';
  /** Sans title above the box ("Kafka"). */
  label?: string;
  /** Small accent mono tag in top-right ("topics", "consumer group"). key.text replaces it. */
  tag?: RichText;
  /** Mono caption under the box ("topic: user-update"). */
  caption?: RichText;
};

export type LaneEntity = Base & {
  kind: 'lane';
  /** Index shown at the left inside the pill ("0"). */
  index?: string;
  /** Mono caption above-left of the pill ("orders"). key.text replaces it. */
  label?: RichText;
  /** Slot spacing for message dots, px (default 44). */
  spacing?: number;
};

export type LabelEntity = Base & {
  kind: 'label';
  text: RichText;
  /** mono (default) | sans | title */
  font?: 'mono' | 'sans' | 'title';
  size?: number;
};

export type PhoneEntity = Base & {
  kind: 'phone';
  screenTitle?: string;
  userName?: string;
  fieldLabel?: string;
  placeholder?: string;
  buttonText?: string;
  doneText?: string;
  /** Extra greyed-out rows under the button (label, value). */
  extraRows?: [string, string][];
  /** Screen interactions (see PhoneAction). */
  actions?: PhoneAction[];
};

export type PhoneAction =
  | { t: number; type: 'focus' }
  | { t: number; type: 'type'; value: RichText; cps?: number }
  | { t: number; type: 'tap' } // tap ripple + button -> doneText
  | { t: number; type: 'reset'; value?: RichText }; // blur, keyboard down, button back to normal

/** Dotted accent connector between two entities (centre to centre, trimmed). */
export type LinkEntity = Base & {
  kind: 'link';
  from: string;
  to: string;
};

/** Blue "^" under a lane pointing at a slot (consumer offset). key.x is the SLOT index here. */
export type CaretEntity = Base & {
  kind: 'caret';
  lane: string;
};

/** Real SVG/PNG logo from public/ (uses staticFile). */
export type LogoEntity = Base & {
  kind: 'logo';
  src: string;
  label?: RichText;
  size?: number;
  framed?: boolean;
};

export type ScreenshotEntity = Base & {
  kind: 'screenshot';
  src: string;
  width: number;
  height: number;
};

export type EditorAction =
  | { t: number; type: 'type'; code: RichText; cps?: number }
  | { t: number; type: 'run'; output: RichText; error?: boolean }
  | { t: number; type: 'reset'; code?: RichText };

/** Minimal dark code editor + console output (replaces phone for code/engine topics). */
export type EditorEntity = Base & {
  kind: 'editor';
  fileName?: string;
  icon?: string;
  initialCode?: RichText;
  actions?: EditorAction[];
};

/** Dotted-outline CPU processor chip with pins. */
export type ChipEntity = Base & {
  kind: 'chip';
  label?: RichText;
  size?: number;
};

/** Dotted-line tree (e.g., AST). Node coords are relative to entity centre (x, y). */
export type TreeNode = {
  id: string;
  label: RichText;
  x: number;
  y: number;
  w?: number;
  accent?: boolean;
  dim?: boolean;
};

export type TreeEntity = Base & {
  kind: 'tree';
  nodes: TreeNode[];
  edges: [string, string][];
};

/** Row/wrap of dotted-outline token pills that reveal progressively. */
export type TokensEntity = Base & {
  kind: 'tokens';
  title?: RichText;
  items: { text: RichText; accent?: boolean; dim?: boolean }[];
  stagger?: number;
};

/** Dotted-outline execution card (replaces Kafka partition lanes when explaining components/tiers). */
export type StageCardEntity = Base & {
  kind: 'stageCard';
  title: string;
  subtitle?: RichText;
  tag?: RichText;
};

/** Live bytecode / machine-code execution inspector with stepping cursor, call counter & feedback badge. */
export type BytecodeLine = { text: RichText; opAt?: number };
export type BytecodeEntity = Base & {
  kind: 'bytecode';
  title: string;
  badge?: RichText;
  lines: RichText[];
  machineTitle?: string;
  machineBadge?: RichText;
  machineLines?: RichText[];
  /** Time (s) when hot-call counter starts ramping to 10,000x and type feedback locks */
  hotAt?: number;
  /** Time (s) when TurboFan machine-code view activates */
  optAt?: number;
  /** Time (s) when type guard fails and bails out */
  deoptAt?: number;
};

/** Clean outro takeaway + pro-tip + follow card. */
export type OutroEntity = Base & {
  kind: 'outro';
  badge: RichText;
  headline: RichText;
  rows: { step: string; label: RichText; sub: string }[];
  tipAt?: number;
  tip?: RichText;
  followText?: string;
};

/** Live scrolling raw hex/binary byte stream with an animated scanner window. */
export type ByteStreamEntity = Base & {
  kind: 'byteStream';
  label?: RichText;
  bytes: string[];
  binary?: string;
  scanAt?: number;
};

export type Entity =
  | SphereEntity
  | CylinderEntity
  | ContainerEntity
  | LaneEntity
  | LabelEntity
  | PhoneEntity
  | LinkEntity
  | CaretEntity
  | LogoEntity
  | ScreenshotEntity
  | EditorEntity
  | ChipEntity
  | TreeEntity
  | TokensEntity
  | StageCardEntity
  | BytecodeEntity
  | OutroEntity
  | ByteStreamEntity;

/**
 * A message dot. Spawns at `from` at time t, flies into `lane` at `slot`,
 * optionally gets consumed (flies into `consumeTo` at `consumeAt`).
 */
export type Message = {
  t: number;
  from: string;
  lane: string;
  /** Slot index in the lane. Default = next free slot in that lane. */
  slot?: number;
  /** Mono tag floating above the dot while it travels / sits. */
  tag?: RichText;
  /** Show tag until this time (default: until consumed). */
  tagUntil?: number;
  accent?: boolean;
  consumeAt?: number;
  consumeTo?: string;
  /** Fade out at this time (e.g. lane cleared). */
  until?: number;
  /** Travel time in seconds (default 0.7). */
  travel?: number;
};

export type CodeLine = {
  t: number;
  /** Line text. Accent spans with [[...]]. "\n" allowed for 2-line entries. */
  text: RichText;
  cps?: number;
};

export type CodeClear = { t: number; clear: true };

export type CameraKey = { t: number; x: number; y: number; zoom: number };

export type Title = { t: number; until: number; text: string; y?: number };

/** Brief brightness pulse on any entity (DB write, consumer read). */
export type Flash = { t: number; target: string };

export type VideoScript = {
  /** Seconds. */
  duration: number;
  fps?: number;
  /** Optional channel chrome (shared TopHeader + bottom FollowChip). */
  meta?: {
    category?: string;
    handle?: string;
    followChip?: boolean;
    hideHeader?: boolean;
  };
  /** staticFile() path of a single voiceover track, optional. */
  voiceover?: string;
  /** Per-line voice timings from `npm run voice` (`src/data/<id>.timing.json`). */
  timing?: {
    total: number;
    scenes: { start: number; end: number; sentences: { start: number; dur: number; file?: string }[] }[];
  };
  /** Burned-in captions at the very bottom (outside the camera). Text = ShortDef sentence `text`, times = `timing`. */
  captions?: {
    /** Pass the video's ShortDef (e.g. `jsEngineV8`); only scenes[].sentences[].text is read. */
    source: { scenes: { sentences: { text: string }[] }[] };
    /** px from the bottom edge (default 56). */
    bottom?: number;
    /** font size px (default 40). */
    size?: number;
    /** soft gradient (stage colour) behind captions so moving dots don't fight the text (default true). */
    scrim?: boolean;
  };
  /** Optional looped background music (`public/` path), auto-ducked under voice. */
  music?: string;
  /** Auto-derive subtle SFX cues from camera/messages/code/editor/flashes (default true). */
  autoSfx?: boolean;
  /** Optional SFX layer: [{t, src, volume}] */
  sfx?: { t: number; src: string; volume?: number }[];
  entities: Entity[];
  messages?: Message[];
  code?: (CodeLine | CodeClear)[];
  camera?: CameraKey[];
  titles?: Title[];
  flashes?: Flash[];
};
