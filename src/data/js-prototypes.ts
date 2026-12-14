import { ShortDef } from "../types";
import { STUDIO } from "../studio.config";

/**
 * JS Under the Hood · Prototypal Inheritance ("__proto__ vs .prototype")
 * Original Player/Warrior example (never copies reference creator examples),
 * covering the full mental model: built-in methods -> memory sharing -> .prototype vs __proto__ ->
 * multi-step chain to null/undefined -> ES6 class sugar -> Object.create / getPrototypeOf.
 */
export const jsPrototypes: ShortDef = {
  id: "js-prototypes",
  title: "__proto__ vs .prototype | Prototypal Inheritance Explained",
  handle: STUDIO.handle,
  look: { safe: true, palette: "cyan", category: "JAVASCRIPT · PROTOTYPES" },
  audio: {
    music: STUDIO.defaultMusic,
  },
  scenes: [
    // 0 — HOOK: Built-in methods (.map, .toString) — where do they come from?
    {
      layout: "center",
      sentences: [
        {
          text: "You create [1, 2, 3] and call .map() — it WORKS.",
          say: "आप एक simple array बनाते हैं, उस पर dot map call करते हैं, और वो काम करता है।",
          pause: 0.65,
        },
        {
          text: "You never wrote .map(). Where did it come from?",
          say: "पर आपने तो map लिखा ही नहीं — ये method आया कहाँ से? ... जवाब है: Prototypal inheritance से।",
          pause: 0.85,
        },
      ],
      elements: [
        { s: 0, kind: "title", lines: ["How Does", ".map() Work?"], size: 84, keep: true },
      ],
    },

    // 1 — WHY PROTOTYPES EXIST: Sharing methods in memory (1,000 players -> 1 shared attack)
    {
      heading: "Why prototypes exist",
      transition: "whip",
      sentences: [
        {
          text: "Suppose you create ONE THOUSAND Player objects.",
          say: "मान लो आप game में one thousand Player objects बनाते हैं।",
          pause: 0.65,
        },
        {
          text: "Copy attack() on every player? Wastes MEMORY.",
          say: "अगर हर object में attack function की copy बनेगी, तो memory waste होगी।",
          pause: 0.7,
        },
        {
          text: "Put it ONCE on Player.prototype — all share it.",
          say: "इसलिए उसे सिर्फ एक बार Player dot prototype पर रखो, और सब उसे share करेंगे।",
          pause: 0.85,
        },
      ],
      elements: [],
    },

    // 2 — THE TRAP: .prototype vs .__proto__
    {
      heading: ".prototype vs __proto__",
      transition: "whip",
      sentences: [
        {
          text: "Interview trap: .prototype vs .__proto__.",
          say: "यहीं interview का बड़ा trap है: dot prototype और dot dunder proto में फर्क क्या है?",
          pause: 0.75,
        },
        {
          text: "Player.prototype is the BLUEPRINT on the function.",
          say: "Player dot prototype एक blueprint है, जो constructor function पर रहता है।",
          pause: 0.7,
        },
        {
          text: "p1.__proto__ is the LIVE LINK on the instance.",
          say: "जबकि p-one dot dunder proto वो live link है, जो उस blueprint की तरफ़ point करता है।",
          pause: 0.85,
        },
      ],
      elements: [],
    },

    // 3 — PROTOTYPE CHAIN LOOKUP (to Object.prototype -> null -> undefined)
    {
      heading: "Prototype chain",
      transition: "zoom",
      sentences: [
        {
          text: "Call p1.toString()? JS checks p1, then Player.prototype.",
          say: "जब आप p-one dot toString call करते हैं, तो JS पहले p-one और Player dot prototype पर ढूँढती है।",
          pause: 0.7,
        },
        {
          text: "Not there? It climbs up to Object.prototype.",
          say: "नहीं मिला? तो link के ज़रिए Object dot prototype पर जाती है, जहाँ toString मिलता है।",
          pause: 0.7,
        },
        {
          text: "Chain ends at NULL — missing keys return undefined.",
          say: "ये chain आखिर में null पर खत्म होती है, और कुछ न मिले तो undefined मिलता है।",
          pause: 0.85,
        },
      ],
      elements: [],
    },

    // 4 — ES6 CLASS = SYNTACTIC SUGAR
    {
      heading: "Classes under the hood",
      transition: "slide",
      sentences: [
        {
          text: "Think ES6 class and extends work like Java?",
          say: "लगता है JavaScript में class और extends, Java की तरह काम करते हैं?",
          pause: 0.65,
        },
        {
          text: "No! Class is just SUGAR over the prototype chain.",
          say: "नहीं! Class सिर्फ syntax sugar है — अंदर से ये भी prototype chain ही जोड़ती है।",
          pause: 0.85,
        },
      ],
      elements: [],
    },

    // 5 — DANGER + MODERN FIX
    {
      heading: "Safe prototype habits",
      transition: "glitch",
      sentences: [
        {
          text: "Warning: NEVER mutate Object.prototype — it leaks everywhere.",
          say: "कभी भी Object dot prototype को change मत करो, वरना हर object में leak हो जाएगा।",
          pause: 0.75,
        },
        {
          text: "Use Object.create() or Object.getPrototypeOf() instead.",
          say: "Custom link के लिए Object dot create या Object dot getPrototypeOf use करो।",
          pause: 0.85,
        },
      ],
      elements: [],
    },

    // 6 — OUTRO
    {
      heading: "Interview answer",
      layout: "center",
      transition: "flash",
      sentences: [
        {
          text: "JS walks __proto__ up to Object.prototype, then NULL.",
          say: "Interview में बोलो: JavaScript prototype chain पर ऊपर ढूँढती है, जब तक null न मिल जाए।",
          pause: 0.75,
        },
        {
          text: "Share methods on prototypes. Follow for more JS!",
          say: "ऐसे ही JavaScript concepts के लिए follow करो।",
        },
      ],
      elements: [],
    },
  ],
};
