import { Short, ShortDef } from "../types";
import { withTiming } from "./timing";
import { motionDemo } from "./motion-demo";
import { urlShortener } from "./url-shortener";
import { jsPrototypes } from "./js-prototypes";
import motionDemoTiming from "./motion-demo.timing.json";
import urlShortenerTiming from "./url-shortener.timing.json";

export const shorts: Record<string, Short> = {
  "motion-demo": withTiming(motionDemo, motionDemoTiming),
  "url-shortener": withTiming(urlShortener, urlShortenerTiming),
};

export const defs: Record<string, ShortDef> = {
  "motion-demo": motionDemo,
  "url-shortener": urlShortener,
  "js-prototypes": jsPrototypes,
};
