/** A spoken line. `text` = on-screen caption (Roman Hinglish). `say` = what the voice reads (defaults to `text`). */
export type SentenceDef = {
  text: string; say?: string;
  /** another Sarvam speaker for just this line (e.g. a female voice for a soundbox/character); default = the narrator */
  voice?: string;
  /** custom silence (seconds) AFTER this line before the next sentence (e.g. 2.5s for "Pause and think") */
  pause?: number;
};
/** Times are seconds from the start of the video. `file` = per-line voice clip in /public (set by scripts/voice.mts). */
export type Sentence = SentenceDef & { start: number; dur: number; file?: string };

export type ArchIcon = "client" | "users" | "lb" | "server" | "db" | "cache" | "queue";
/**
 * A moment inside an `arch` diagram: `at` seconds after the diagram appears, or — when `s` is set —
 * `at` seconds after sentence `s` of the scene starts (survives re-voicing; prefer it for later sentences).
 */
export type ArchTime = { s?: number; at: number };
/** A node on the `arch` grid. `state` is a timeline: the latest entry that has started wins. */
export type ArchNode = {
  id: string; icon: ArchIcon; label: string; row: number; col: number;
  /** brand logo (public/logos/<logo>.svg) shown instead of the icon, for a NAMED product (Redis, Chrome…) */
  logo?: string;
  /** appear time: `delay` s after the diagram (or after sentence `s`) */
  s?: number; delay?: number;
  state?: (ArchTime & { tone: "ok" | "hot" | "down"; badge?: string })[];
};
/** An edge between two node ids. `flow` timeline switches the request pulses (default "calm" once drawn). */
export type ArchEdge = {
  from: string; to: string; s?: number; delay?: number; label?: string; dashed?: boolean;
  flow?: (ArchTime & { mode: "calm" | "flood" | "none" })[];
};

/** Every visual block on a scene. `s` = index of the sentence that triggers it, `delay` = seconds after that sentence starts. */
/**
 * `keep`: stay fully lit after later sentences start. By default an element dims once the next sentence
 * begins, so the eye lands on the newest thing (arch diagrams, titles and logos always stay lit).
 */
export type El = { s: number; delay?: number; keep?: boolean } & (
  | { kind: "chip"; prefix: string; code: string }
  | { kind: "ghostStack"; items: string[] }
  | { kind: "title"; lines: [string, string]; size?: number }
  | { kind: "pill"; text: string }
  | { kind: "box"; text: string; tone?: "default" | "dim" | "ok" | "hot"; arrowAbove?: boolean; small?: boolean }
  /** `ramp`: colour each bar green → amber → red by value (0–100), e.g. CPU load. */
  | { kind: "bars"; rows: { label: string; value: number }[]; ramp?: boolean }
  | { kind: "stamp"; text: string }
  | { kind: "code"; lines: { text: string; tone?: "default" | "accent" | "muted"; big?: boolean }[] }
  | { kind: "charset"; groups: string[]; total: string }
  | { kind: "bigStat"; base: string; exp: string; result: string }
  | { kind: "kv"; rows: [string, string][]; highlight?: number; header?: [string, string]; cols?: [string, string] }
  | { kind: "warn"; text: string }
  /** Boxes that stack one by one; each item's `delay` is seconds after the element appears. */
  | { kind: "stack"; items: { text: string; hot?: boolean; delay: number }[] }
  | { kind: "follow"; handle?: string; sub: string; label?: string }
  /**
   * Picture from /public (`src` relative to it). `credit` is drawn on the image — required for CC-licensed photos.
   * `fit: "contain"` for cutouts/logos; default "cover" crops into a framed box (`focus` = CSS object-position).
   */
  | { kind: "image"; src: string; height: number; width?: number; fit?: "cover" | "contain"; focus?: string; credit?: string; shadow?: boolean; glow?: string; rotate?: number; stamp?: boolean; marginTop?: number; scale?: number; shiftX?: number; shiftY?: number; slide?: "left" | "right" | "bottom" | boolean; bg?: string; padding?: number; radius?: number }
  /** Two 3D photographic cutouts side-by-side with labels and optional VS badge. */
  | { kind: "duo"; left: { src: string; label?: string; badge?: string; glow?: string }; right: { src: string; label?: string; badge?: string; glow?: string }; height?: number; vs?: boolean }
  /** A real person: round portrait (slow push-in) + name/role tag that slides in. `credit` required for CC photos. */
  | { kind: "person"; src: string; name: string; role: string; credit?: string; focus?: string }
  /** A pull quote with attribution, e.g. from a memo or a talk. Quote verbatim. */
  | { kind: "quote"; text: string; by: string }
  /**
   * 3D sticker PNG from public/stickers/<name>.png (Fluent Emoji 3D, MIT — fetch with `npm run stickers -- "Name"`).
   * `place`: "inline" in the flow (default), or pinned "right"/"left" beside the scene heading. Pops in, then floats.
   * Keep size ≤ 240 (source is 256 px).
   */
  | { kind: "sticker"; name: string; size?: number; place?: "inline" | "right" | "left"; tilt?: number }
  /**
   * Browser-window mock showing the running example (a Like button) gaining layers: `stages` timeline of
   * "html" | "css" | "js" (js = cursor clicks, 41 → 42, hearts). Optional 2.5D zoom into the JS engine:
   * `engine` (zoom moment), `engines` (V8 / SpiderMonkey / JSC list), `jit` (likes++ → JIT → machine code).
   * `scale` < 1 for a small inline copy. Times are {s?, at} like arch timelines.
   */
  /** Brand logos (public/logos/<logo>.svg, Devicon MIT) as tiles with label/sub; each item pops at its own {s?, at}. `vs` puts a VS between two. */
  | { kind: "logos"; items: ({ s?: number; at?: number } & { logo?: string; sticker?: string; label?: string; sub?: string })[]; size?: number; vs?: boolean }
  /** Phone keyboard predicting the next word: `prompt` types in, suggestion chips (word + %) appear, the first one is
   *  picked at `pick` s and appended. `note` marks numbers as illustrative (e.g. "example"). */
  | { kind: "predict"; prompt: string; options: { word: string; p: number }[]; pick?: number; note?: string }
  /** Training vs Inference flow: training data pills enter computer -> transforms to Model; then new input enters -> prediction shoots out. */
  | { kind: "modelFlow"; inferenceAt?: number }
  /** Three.js hero shot: camera starts on ONE glowing point and pulls back (over `pull` s) through a galaxy of `count`
   *  points — for "scale you can feel" (parameters, users, data). One per video; slow to render. */
  | { kind: "galaxy"; count?: number; pull?: number; height?: number; label?: string }
  /** PixiJS hero shot: `count` text tokens pour down and funnel into a box (`label`, default MODEL) — data → model. */
  | { kind: "particles"; count?: number; height?: number; label?: string; barrier?: string }
  /** Three.js hero shot: rotating DNA double helix. At `breakAt` s, middle rungs split and turn danger red. */
  | { kind: "helix"; breakAt?: number; label?: string; height?: number }
  /** Cinematic translucent X-ray anatomical silhouette with glowing brain and liver. */
  | { kind: "xray"; highlight?: "all" | "brain" | "liver"; activePart?: "all" | "frontal" | "cerebellum" | "hippocampus" | "liver"; height?: number }
  /** "Three worlds" 3D body (Deep Dive kit port): real person → x-ray at `xrayAt` → camera `focus` flights to organs
   *  (+ pill `label`), `damage` makes an organ pulse red. Body / health / science videos. Own dark monitor panel. */
  | { kind: "body3d"; xrayAt?: ArchTime; focus?: (ArchTime & { target: "body" | "brain" | "liver" | "stomach"; label?: string; region?: "frontal" | "cerebellum" | "hippocampus" })[]; damage?: (ArchTime & { organ: "brain" | "liver" | "stomach" })[]; height?: number; width?: number; label?: string; bare?: boolean }
  /** Browser address bar: `long` URL types in, then (at `shrink`, s after appearing) collapses into `short` — the real artifact for link topics. */
  | { kind: "urlBar"; long: string; short: string; shrink?: number; badge?: string; width?: number }
  /** JS runtime world (page Â· code Â· call stack Â· Web APIs Â· queue Â· event-loop ring). `steps` = FULL states on a timeline;
   *  chips are matched by text so they fly between zones. `zones` lists which zones are lit (others = dashed ghosts). */
  | { kind: "eventLoop"; scale?: number; code?: string[]; left?: "page" | "console";
      zones?: Partial<Record<"page" | "code" | "stack" | "apis" | "micro" | "task", ArchTime>>;
      steps: (ArchTime & { stack?: string[]; apis?: string[]; micro?: string[]; task?: string[]; hot?: string[]; line?: number; likes?: number;
        comments?: "none" | "loading" | "loaded"; console?: string[]; frozen?: boolean; click?: boolean; dialog?: boolean; loop?: boolean;
        phase?: "task" | "micro" | "render" })[] }
  /** the event-loop algorithm as one big ring: 1 TASK → ALL MICROTASKS → RENDER; runner travels to each step's phase; `spin` keeps lapping */
  | { kind: "loopCycle"; steps: (ArchTime & { phase: "task" | "micro" | "render"; spin?: boolean })[] }
  /** Purpose-built focused visual stages for the JavaScript Visualized: Event Loop video */
  | { kind: "eventStage"; stage: "hook" | "callStack" | "freeze" | "webApis" | "queue" | "loopBridge" | "codeProof" | "takeaway"; steps?: (ArchTime & { [key: string]: any })[] }
  | { kind: "browser"; url?: string; width?: number; height?: number; scale?: number; stages?: (ArchTime & { stage: "html" | "css" | "js" })[]; engine?: ArchTime; engines?: ArchTime; jit?: ArchTime }
  /** Mini architecture diagram: icon nodes on a `cols`-wide grid, animated edges + request pulses. */
  | { kind: "arch"; cols: number; rowH?: number; scale?: number; nodes: ArchNode[]; edges: ArchEdge[] }
  /** Number that ticks from `from` to `to` (log-scaled, Indian digit grouping). `danger` shifts it cyan → red. */
  /** `unit` sits to the RIGHT of the number ("6 min", "90 %"); `label` (source/context) goes under it */
  | { kind: "counter"; from: number; to: number; dur?: number; label?: string; unit?: string; danger?: boolean }
  /** Authenticator app screen mock with glowing OTP code, circular 30s countdown ring, and offline status. */
  | { kind: "otpCard"; code: string; account?: string; airplaneMode?: boolean }
  /** illustrated scene from layers: art `plate` + character `actors` (walk in, swap images on a timeline, breathe, speech `bubble`) */
  | { kind: "stage"; height?: number; plate?: string; platePos?: string; dimPlate?: number;
      actors: (ArchTime & { src: string; x: number; y: number; h: number; from?: "left" | "right" | "bottom"; flip?: boolean; z?: number;
        states?: (ArchTime & { src: string })[]; bubble?: ArchTime & { text: string; tone?: "ok" | "danger" } })[] }
  /** coach seat map: bays of 8 berths (LB MB UB ×2 + SL SU); people (avatar img or initial) in berths, can move at `moveAt`; `half` = sharing a side lower (RAC) */
  | { kind: "coachMap"; bays: number; firstBerth?: number; title?: string; shareLabel?: string; focus?: ArchTime & { berth: number };
      free?: (ArchTime & { berth: number })[]; people?: (ArchTime & { name: string; berth: number; img?: string; half?: "left" | "right"; tone?: "ok" | "warn"; moveTo?: number; moveAt?: ArchTime })[] }
  /** PNR status screen (generic, no official logo): rows whose status chip flips through a timeline; optional stamp */
  | { kind: "pnrCard"; pnr: string; train: string; cls: string; rows: { name: string; route: string; status: (ArchTime & { text: string; tone?: "ok" | "danger" | "warn" })[] }[]; stamp?: ArchTime & { text: string; tone?: "ok" | "danger" | "warn" } }
  /** separate waitlist queues per quota; at `freeAt` each lane clears `supply` chips from the front; `you` chips show CNF / still WL at `resultAt` */
  | { kind: "quotaQueues"; people?: string[]; lanes: (ArchTime & { code: string; sub: string; length: number; supply: number; tone?: "ok" | "danger" | "warn"; you?: { label: string; pos: number } })[]; freeAt: ArchTime; resultAt?: ArchTime; note?: string }
  /** a coach as a grid of berths coloured by quota as each is named */
  | { kind: "berthGrid"; groups: (ArchTime & { code: string; sub: string; count: number; tone?: "ok" | "danger" | "warn" })[]; cols?: number; label?: string }
  /** asset-layer motion: a background plate + ONE sprite multiplied into a living stream through a channel quad ([x, topY, botY] entry → exit, image px); `tracers` join later */
  | { kind: "stream"; bg: string; nat: [number, number]; sprite: string; from: [number, number, number]; to: [number, number, number];
      count?: number; size?: number; speed?: number; width?: number; height?: number; zoom?: number; pan?: boolean; dim?: number; fade?: boolean;
      tracers?: ArchTime & { count?: number; speed?: number; color?: string }; label?: string; tracerLabel?: string }
  /** real database tables (name bar, column headers, rows typing in); `highlight` rows; `joins` link a row of table 0 to a row of table 1 */
  | { kind: "sqlTables"; tables: { name: string; cols: string[]; rows: string[][]; at?: ArchTime; step?: number }[];
      highlight?: (ArchTime & { table: number; row: number; tone?: "ok" | "warn"; until?: ArchTime })[]; joins?: (ArchTime & { from: number; to: number })[]; joinLabel?: string }
  /** real product UI (screenshot) in a browser window: per-shot cross-fade, camera glides to `focus` [x,y,w,h], cursor glides + clicks */
  | { kind: "screen"; shots: (ArchTime & { src: string; focus?: [number, number, number, number]; cursor?: [number, number]; click?: boolean; url?: string })[]; nat?: [number, number]; width?: number; height?: number; frame?: "window" | "none" }
  /** compact one-row live card for the free space under a diagram: latest card shows; `from`/`to` counts a rupee value */
  | { kind: "dataCard"; cards: (ArchTime & { title: string; logo?: string; tone?: "ok" | "danger" | "warn"; value?: string; note?: string; from?: number; to?: number; delay?: number })[] }
  /** one persistent system map: wide logo cards, timed steps light nodes + carry message chips on lines + show a data card (info / lookup / balance count / checklist) */
  | { kind: "flowMap"; rowH?: number; cardH?: number;
      nodes: { id: string; name: string; role: string; col: 0 | 1 | 2; row: number; logo?: string; sticker?: string; img?: string; delay?: number }[];
      links?: { from: string; to: string }[];
      steps: (ArchTime & { active: string[]; tones?: Record<string, "ok" | "danger" | "warn">; edges?: { from: string; to: string; label?: string; tone?: "ok" | "danger" | "warn" }[];
        card?: { type: "info" | "lookup" | "balance" | "checklist"; title: string; logo?: string; tone?: "ok" | "danger" | "warn"; lines?: string[]; query?: string; result?: string; from?: number; to?: number; delay?: number; note?: string } })[] }
  /** 2D real world → x-ray (owner's person.png / person-anatomy.png): scan reveal, camera flies to organs, ethanol flows to the brain */
  | { kind: "xrayBody"; height?: number; dir?: "person" | "xray"; xrayAt?: ArchTime; focus?: (ArchTime & { target: "body" | "brain" | "heart" | "liver" | "stomach"; label?: string; tone?: "danger" })[]; flowAt?: ArchTime; pourAt?: ArchTime; personAt?: ArchTime }
  /** real organ/science image that changes: stage cross-fades (+label, shrink), glowing regions, vessel flow, drink queue, reaction insets */
  | { kind: "organ"; nat: [number, number]; stages: (ArchTime & { src: string; label?: string; tone?: "ok" | "warn" | "danger"; shrink?: number; nat?: [number, number]; motion?: ("breathe" | "beat" | "sweep" | "turn" | "sway")[] })[];
      /** signals travelling along a path drawn over the image (nerve impulse, blood route): image-px points, glowing head + fading tail, repeats */
      traces?: (ArchTime & { points: [number, number][]; tone?: "ok" | "warn" | "danger"; dur?: number; every?: number; count?: number })[]; height?: number; width?: number; regions?: (ArchTime & { x: number; y: number; r: number; label?: string; sub?: string; dots?: number; tone?: "ok" | "warn" | "danger" })[]; flow?: ArchTime; queue?: ArchTime & { count: number; step?: number }; insets?: (ArchTime & { src: string })[]; insetH?: number }
  /** flat animated story: Maggi stall in the snow — scan, pay, soundbox speaks, twist (no money moved), zoom into the phone; `end` = closing shot */
  | { kind: "upiStory"; scanAt?: ArchTime; payAt?: ArchTime; dingAt?: ArchTime; freezeAt?: ArchTime; zoomAt?: ArchTime; end?: boolean; amount?: string; height?: number }
  /** a UPI payment app on a phone (scan → amount → pin → encrypt → success) + note cards beside it */
  | { kind: "upiPhone"; screens: (ArchTime & { screen: "scan" | "amount" | "pin" | "encrypt" | "success" })[]; notes?: (ArchTime & { text: string; logo?: string; sticker?: string; tone?: "ok" | "hot" })[]; payee?: string; vpa?: string; amount?: string; bank?: string; bankName?: string; height?: number }
  /** deferred net settlement: ledgers → two-way flows + totals → only the net moves via the central bank → batch cycles */
  | { kind: "netSettle"; left: { logo: string; label: string; ledger: [string, string][] }; right: { logo: string; label: string; ledger: [string, string][] }; hub: { logo: string; label: string }; ab: string; ba: string; net: string; netNote?: string; cycles?: string[]; ledgerAt?: ArchTime; flowAt?: ArchTime; amountsAt?: ArchTime; netAt?: ArchTime; cyclesAt?: ArchTime }
  /** split comparison: US Mega IPO vs China Bubble with momentum vectors and divergence metrics */
  | { kind: "marketSplit"; left: { title: string; subtitle: string; value: string; trend: "up" | "down"; tag: string; ticker?: string }; right: { title: string; subtitle: string; value: string; trend: "up" | "down"; tag: string; ticker?: string }; height?: number }
  /** Authentic SEC Form S-1 registration filing document card with Claude logo, offering terms, and stamped seal */
  | { kind: "secFiling"; ticker?: string; priceBand: string; shares: string; proceeds: string; valuation: string; stampAt?: ArchTime; height?: number }
  /** Bar race of biggest IPOs in history (Alibaba, Saudi Aramco, Anthropic) */
  | { kind: "ipoRace"; rows?: { label: string; value: number; unit: string; year: string; highlight?: boolean; logo?: string }[]; height?: number }
  /** Valuation twist card: comparing Cash Raised vs Company Valuation at listing */
  | { kind: "valuationTwist"; aramco?: { cash: number; valuation: number }; anthropic?: { cash: number; valuation: number }; height?: number }
  /** Animated financial line chart: STAR50 China tech crash curve, crash highlight, and dot-com overlay */
  | { kind: "lineChart"; title?: string; subtitle?: string; tag?: string; axisLabel?: string; data: { label: string; value: number }[]; overlay?: { label: string; data: { label: string; value: number }[] }; drop?: { fromIndex: number; toIndex: number; label: string; dropPercent?: string }; rider?: { fromIndex: number; toIndex: number; fromValue: number; toValue: number }; chips?: { title: string; sub: string; tone: "ok" | "danger" }[]; height?: number }
  /** Fundamental Graham/Buffett rule card: Price vs Value comparison with philosophical quote and disclaimer */
  | { kind: "fundamentalRule"; quote?: string; author?: string; disclaimer?: string; sharePrompt?: string; height?: number }
  /** 2.5D Parallax PS5 Dashboard: clock override modal, spring-shaking LOCKED badge, X-ray hex ciphertext reveal, and UNLOCKED payoff */
  | { kind: "consoleDashboard25D"; clockChangeAt?: ArchTime; shakeAt?: ArchTime; xrayAt?: ArchTime; unlockAt?: ArchTime; height?: number }
  /** Deterministic PixiJS 8 CDN push: Origin -> Mumbai/Delhi/Singapore CDN edges -> crores of PS5 SSDs before launch */
  | { kind: "cdnPushPixi"; height?: number; packetCount?: number; crashAt?: ArchTime }
  /** Three.js hero shot: floating 3D golden decryption key inside a glass security vault + per-account PSN purchase entitlement card */
  | { kind: "keyVault3D"; label?: string; accountId?: string; verifyAt?: ArchTime; height?: number }
  /** Pure SVG midnight release drop: 12:00 AM NTP trigger sends individual ~5 KB licence tickets to unlock 4 client PS5 TVs */
  | { kind: "midnightDropSvg"; dropAt?: ArchTime; height?: number }
  /** Documentary outro: unlocked GTA VI status + 212 GB vs 5 KB Control Paradox + real-world DRM patterns (PS5, Cinema FDFS, Netflix) */
  | { kind: "drmOutro"; patternsAt?: ArchTime; loopAt?: ArchTime; height?: number }
  /** Full-bleed 2.5D Mumbai investor desk world (`hook` = dual market monitors + shocked investor; `outro` = loop-back + golden weighing scale) */
  | { kind: "ipoHookWorld"; mode: "hook" | "outro"; alertAt?: ArchTime; tipAt?: ArchTime; height?: number }
  /** Frameless architectural IPO scale towers: India's Top 5 with real brand logos (₹91.7k Cr) vs Anthropic's 5.9× monolith (₹5.4L Cr) */
  | { kind: "ipoScale"; anthropicAt?: ArchTime; badgeAt?: ArchTime; height?: number }
  /** Frameless India → USA relief corridor map with animated capital comet arcs + real brand-logo rails (Alphabet/Amazon/Microsoft/Claude + Groww/INDmoney) */
  | { kind: "capitalFlowMap"; backersAt?: ArchTime; appsAt?: ArchTime; height?: number }
  /** Three.js 3D hero shot: inflating golden valuation bubble above real revenue coins → shatters into 38 3D shards + Paytm −70% precedent */
  | { kind: "bubblePop3D"; popAt?: ArchTime; paytmAt?: ArchTime; height?: number }
  /** Frameless Bloomberg/FT editorial STAR50 crash curve with rolling −40%, laser lead tip, and ₹40 Lakh Cr wipeout readout */
  | { kind: "chinaCrashViz"; crashAt?: ArchTime; wipeoutAt?: ArchTime; height?: number }
  /** Interactive Polyglot Architecture Diagram: Zomato API Gateway branching to PostgreSQL (ACID), MongoDB (JSON Docs), and Redis (In-Memory GPS) */
  | { kind: "polyglotArch"; height?: number; pulseAt?: ArchTime; badgeAt?: ArchTime }
  /** Hero tech interview hook: Zomato brand header + 3D candidate at desk with laptop & easel + PostgreSQL vs MongoDB challenger chips + Myth slam */
  | { kind: "hookInterview"; mythAt?: ArchTime; height?: number }
  /** Pulsating wearable air purifier locket graphic with glowing cyan LED halo and ion emitter waves */
  | { kind: "locketPendant"; aqi?: number; height?: number }
  /** Macro 3D product render of wearable air purifier locket with animated cyan corona discharge & tech badges */
  | { kind: "locketProductHero"; claimAt?: ArchTime; height?: number }
  /** Macro 3D exploded cutaway of wearable locket internals: lithium battery, HV board, carbon fiber brush nozzle */
  | { kind: "locketCutaway"; height?: number }
  /** 3D character wearing locket with glowing clean air dome bubble + electrostatic PM2.5 particle shield */
  | { kind: "wearerBubbleHero"; height?: number }
  /** 3D N95 respirator mask with certified stamp, multi-layer weave callout, and outdoor wind verdict */
  | { kind: "n95ComparisonHero"; height?: number }
  /** Deterministic PixiJS 8 WebGL 2D particle simulation: Scene 3 clean bubble & particle collision; Scene 4 wind dispersal */
  | { kind: "anionSimulation" | "pollutionSim"; mode: "bubble" | "wind"; height?: number; ionCount?: number; particleCount?: number }
  /** Tabletop explainer beat: flatlay boards, photoreal props, Bebas Neue keyword titles, kraft tags, thread cut */
  | {
      kind: "tabletopScene";
      world: "teal" | "mustard" | "micro" | "blue" | "darkSlate";
      beat: "mythHook" | "labChamber" | "outdoorCut" | "lungDanger" | "n95Solution" | "tableCallback";
      height?: number;
    }
  | EventStageEl
  | HoistStageEl
  | ScopeStageEl
  | V8StageEl
  | CricketStageEl
  /** FASTag Scene 1: 0.42s toll barrier approach, car glide, UHF RFID scanner radar beam, digital stopwatch, boom barrier lift */
  | { kind: "fastagLane"; scanAt?: ArchTime; barrierAt?: ArchTime; carSpeed?: number; height?: number }
  /** FASTag Scene 2: Windshield cutaway, copper dipole antenna coil, silicon IC microchip die, NO BATTERY HUD pill, 865-867 MHz induction waves */
  | { kind: "fastagCutaway"; pulseAt?: ArchTime; backscatterAt?: ArchTime; height?: number }
  /** FASTag Scene 3: Toll plaza edge controller, in-memory Hotlist lookup (<10ms) vs cloud bank (3.0s), 24V PLC gate relay trigger */
  | { kind: "fastagEdgeCache"; checkAt?: ArchTime; allowAt?: ArchTime; height?: number }
  /** FASTag Scene 4: Asynchronous NETC clearing pipeline: Toll Lane -> Acquirer Bank -> NPCI NETC Switch -> Issuer Bank */
  | { kind: "fastagNetcPipeline"; stepAt?: ArchTime; height?: number }
  /** FASTag Scene 5: Post-clearing highway perspective with floating dashboard mobile push notification card + Optimistic Concurrency hero card */
  | { kind: "fastagSmsHero"; smsAt?: ArchTime; height?: number }
);

export type EventStageEl = {
  kind: "eventStage";
  stage: "hook" | "callStack" | "freeze" | "webApis" | "queue" | "loopBridge" | "codeProof" | "takeaway";
  steps?: (ArchTime & { stack?: string[]; pop?: boolean; [key: string]: any })[];
  height?: number;
};

export type CricketStageEl = {
  kind: "cricketStage";
  stage: "hook" | "oneServer" | "filmStrip" | "cdnEdges" | "collapsing" | "abr" | "preWarm" | "takeaway";
  steps?: (ArchTime & { [key: string]: any })[];
  height?: number;
};

export type ScopeStageEl = {
  kind: "scopeStage";
  stage: "hook" | "chain" | "nested" | "lexical" | "varLet" | "closure";
  height?: number;
};

export type V8StageEl = {
  kind: "v8Stage";
  stage: "hook" | "tokens" | "ast" | "ignition" | "turbofan" | "deopt";
  height?: number;
};

/** a row in the hoisting MEMORY table: var → "undef", let/const before init → "tdz", function declaration → "fn", assigned → "val" */
export type HoistMem = { name: string; kind: "undef" | "tdz" | "val" | "fn"; val?: string; line?: number };
/** a console line; "error" shows `text` big + `sub` (the message) below */
export type HoistOut = { text: string; tone?: "ok" | "warn" | "error"; sub?: string };
/** Hoisting world (src/components/HoistStage.tsx): code · MEMORY · console, PHASE 1 scan (rows fly out of their line as the
 *  beam crosses) → PHASE 2 run (cursor, READ packets, value flips, typed console, error shake). `stage: "cheat"` = recap table. */
export type HoistStageEl = {
  kind: "hoistStage";
  stage?: "world" | "cheat";
  code?: string[];
  file?: string;
  show?: { phases?: boolean; memory?: boolean; console?: boolean };
  cheat?: { code: string; result: string; note: string; tone: "warn" | "error" | "ok" }[];
  steps: (ArchTime & { phase?: "scan" | "run"; scan?: number; line?: number; mem?: HoistMem[]; out?: HoistOut[]; read?: string; error?: boolean; tdz?: boolean })[];
};

/** How a scene cuts in. Omit for an automatic pick that never repeats back-to-back. */
export type Transition = "slide" | "zoom" | "whip" | "wipe" | "flash" | "glitch";
/** Slow camera move across the scene (+ a small punch-in on each new line). Omit for automatic. */
export type Camera = "push" | "pull" | "drift" | "still";

export type SceneDef = {
  transition?: Transition;
  camera?: Camera;
  /** "center": body centred vertically — for big single-idea moments (stamp, bigStat, title, counter). Default "stack". */
  layout?: "stack" | "center";
  /** Top-right tag, e.g. "STEP 1 / 4" */
  /** small badge above the heading (e.g. "STEP 2 / 4"). Optional — omit for a clean, tag-free look. */
  tag?: string;
  /** Small label above heading, e.g. "STEP 1" */
  label?: string;
  heading?: string;
  sentences: SentenceDef[];
  elements: El[];
};

/** What you write for each Short (no timings). */
export type ShortDef = {
  id: string;
  title: string;
  handle: string;
  audio: {
    /** One continuous voice file (used when lines don't have their own clips) */
    voice?: string;
    /** Background music, loops and ducks under the voice */
    music?: string;
  };
  /** Per-video look. Omit for an automatic pick from the id, so videos don't all look the same. */
  look?: {
    /** Visual composition style: "default" (standard channel chrome), "tabletop" (flatlay), or "investigative" (Vox/Veritasium documentary tech) */
    style?: "default" | "tabletop" | "investigative";
    /** lay scenes + captions inside the YouTube Shorts safe box (x 50…880, y 250…1370; see SafeArea.tsx). Use for all new videos. */
    safe?: boolean;
    /** colour palette (theme.ts PALETTES): "cyan" (default) | "violet" | "amber" | "emerald" | "clinical" */
    palette?: "cyan" | "violet" | "amber" | "emerald" | "clinical" | "indigoLight";
    background?: "grid" | "dots" | "lines" | "aurora" | "mesh" | "blueprint";
    /** top bar, left: topic category, e.g. "SYSTEM DESIGN · UPI" (last part in accent); the handle sits top-right */
    category?: string;
    /**
     * "pop" (default): whole line pops in, outlined text, CAPS keyword pops in accent — fits our captions, which are
     * short summaries, not transcripts. "words": karaoke (only for word-for-word captions with real timing).
     * "line": whole line in a dark box (old style).
     */
    captions?: "pop" | "words" | "line";
    /** "Follow 👋" chip riding the progress bar (default on) */
    followChip?: boolean;
    /** progress bar (+ Follow chip riding it): "bottom" (default, owner's choice) or "top" */
    progress?: "top" | "bottom";
  };
  scenes: SceneDef[];
};

/** Timing file shape (src/data/<id>.timing.json), written by scripts/voice.mts. */
export type Timing = {
  total: number;
  scenes: { start: number; end: number; sentences: { start: number; dur: number; file?: string }[] }[];
};

export type Scene = Omit<SceneDef, "sentences"> & { start: number; end: number; sentences: Sentence[] };
export type Short = Omit<ShortDef, "scenes"> & { total: number; scenes: Scene[] };
