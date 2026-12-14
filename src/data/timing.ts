import { Short, ShortDef, Timing } from "../types";

/** Merges a Short's content with its timing file. Throws if they don't line up. */
export const withTiming = (def: ShortDef, timing: Timing): Short => {
  if (timing.scenes.length !== def.scenes.length) {
    throw new Error(`[${def.id}] timing has ${timing.scenes.length} scenes but content has ${def.scenes.length}. Re-run: npm run voice -- ${def.id}`);
  }
  return {
    ...def,
    total: timing.total,
    scenes: def.scenes.map((sc, i) => {
      const t = timing.scenes[i];
      if (t.sentences.length !== sc.sentences.length) {
        throw new Error(`[${def.id}] scene ${i + 1} has ${sc.sentences.length} lines but timing has ${t.sentences.length}. Re-run: npm run voice -- ${def.id}`);
      }
      return { ...sc, start: t.start, end: t.end, sentences: sc.sentences.map((s, j) => ({ ...s, ...t.sentences[j] })) };
    }),
  };
};
