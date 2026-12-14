import { ShortDef } from "../types";
import { STUDIO } from "../studio.config";

/**
 * Asset-motion demo (no voice): how we move generated assets like a motion designer — layers, not whole pictures.
 * 1 stream: vessel plate + ONE cell sprite (rbc.png, cut from blood-vessel.png) → a living, tumbling blood flow; alcohol joins.
 * 2 traces: impulses run along the neuron's axon and branches, across the synapse.
 * 3 breathe + sweep: the liver breathes, a light band sweeps across it (masked to the organ).
 * 4 turn + sweep: the DNA helix turns in 3D.
 * Render: npm run render -- motion-demo --no-voice
 */
const D = "motion-demo/";

export const motionDemo: ShortDef = {
  id: "motion-demo",
  title: "Asset motion demo",
  handle: STUDIO.handle,
  look: { safe: true, palette: "cyan", background: "grid", category: "DEMO · ASSET MOTION", followChip: false },
  audio: {},
  scenes: [
    {
      heading: "Blood, flowing",
      camera: "still",
      sentences: [{ text: "Ek cell, sau copies — BLOOD bahta hua, alcohol ke saath." }],
      elements: [
        {
          s: 0, kind: "stream", bg: `${D}blood-vessel.png`, nat: [2912, 1440], sprite: `${D}rbc.png`,
          from: [430, 480, 900], to: [2560, 370, 1040], count: 30, size: 150, speed: 0.13, height: 900, pan: true,
          tracers: { at: 2.2, count: 16 }, label: "RED BLOOD CELLS", tracerLabel: "+ ALCOHOL IN THE BLOOD",
        },
      ],
    },
    {
      heading: "Signals, travelling",
      camera: "still",
      sentences: [{ text: "Nerve signal AXON se hokar agle neuron tak." }],
      elements: [
        {
          s: 0, kind: "organ", nat: [2400, 1792], width: 1000, height: 900,
          stages: [{ at: 0, src: `${D}neurons.png`, motion: ["breathe"] }],
          traces: [
            { at: 0.2, points: [[600, 510], [780, 480], [990, 450], [1260, 495], [1560, 390], [1950, 330], [2200, 300]], dur: 1.5, every: 2.4, tone: "warn" },
            { at: 0.9, points: [[600, 510], [780, 750], [990, 750], [1200, 760], [1320, 870], [1560, 990], [1770, 1080]], dur: 1.6, every: 2.4, tone: "warn" },
          ],
        },
      ],
    },
    {
      heading: "Organ, alive",
      camera: "still",
      sentences: [{ text: "Liver saans leta hua, light SWEEP ke saath." }],
      elements: [{ s: 0, kind: "organ", nat: [2400, 1792], width: 1000, height: 800, stages: [{ at: 0, src: `${D}liver-healthy.png`, motion: ["breathe", "sweep"] }] }],
    },
    {
      heading: "Helix, turning",
      camera: "still",
      sentences: [{ text: "DNA 3D mein ghoomta hua — TURN aur sweep." }],
      elements: [{ s: 0, kind: "organ", nat: [1792, 2400], height: 1000, stages: [{ at: 0, src: `${D}dna.png`, motion: ["turn", "sweep"] }] }],
    },
  ],
};
