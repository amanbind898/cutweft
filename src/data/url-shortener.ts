import { ShortDef } from "../types";
import { STUDIO } from "../studio.config";

/**
 * Short #1 – URL shortener (Hinglish).
 * System Design from Zero — Episode 4.
 *
 * Rules:
 * - `text`: Roman Hinglish captions (≤ 8 words, key word in CAPS — it glows in the caption)
 * - `say`: Hindi in Devanagari, English tech terms in English, no raw digits
 * - `arch` timelines (`state`, `flow`, `delay`) are seconds after the diagram appears;
 *   sentence offsets come from url-shortener.timing.json.
 */
export const urlShortener: ShortDef = {
  id: "url-shortener",
  title: "How I'd design a URL shortener",
  handle: STUDIO.handle,
  look: { safe: true },
  audio: {
    music: STUDIO.defaultMusic,
  },
  scenes: [
    {
      layout: "center",
      sentences: [
        {
          text: "Ek CHHOTA link... aur peeche POORA system!",
          say: "एक छोटा सा link... और उसके पीछे पूरा system!",
        },
        {
          text: "Chalo, URL SHORTENER design karte hain!",
          say: "चलो, URL shortener design करते हैं। Interview style में।",
        },
      ],
      elements: [
        // frame 0: a real address bar — the long link types in, then collapses into the 7-character one
        { s: 0, kind: "urlBar", long: "https://example.com/blog/2026/how-to-design-a-url-shortener?ref=home", short: "sho.rt/kZ3pQ9x", shrink: 1.5, width: 780, badge: "7 CHARS" },
        { s: 1, kind: "title", lines: ["Design a", "URL Shortener"] },
        { s: 1, delay: 0.4, kind: "pill", text: "INTERVIEW STYLE" },
      ],
    },
    {
      heading: "Requirements",
      sentences: [
        {
          text: "Kaam simple hai: lamba URL do, CHHOTA link lo.",
          say: "काम simple है। लंबा URL दो, और छोटा link लो।",
        },
        {
          text: "Roz LAKHON naye links... aur 100x zyada CLICKS.",
          say: "लेकिन scale सोचो। रोज़ लाखों नए links, और उनसे सौ गुना ज़्यादा clicks।",
        },
        {
          text: "Matlab system READ-HEAVY hai.",
          say: "मतलब, system read-heavy है।",
        },
      ],
      elements: [
        { s: 0, kind: "box", text: "https://example.com/very/long/url", tone: "dim", small: true },
        { s: 0, delay: 0.4, kind: "box", text: "sho.rt/kZ3pQ9x", arrowAbove: true, tone: "ok" },
        { s: 1, delay: 0.2, kind: "bars", rows: [{ label: "Writes", value: 1 }, { label: "Reads", value: 100 }] },
        { s: 2, kind: "stamp", text: "READ-HEAVY" },
      ],
    },
    {
      heading: "Short code",
      sentences: [
        {
          text: "Short code KAISE banega?",
          say: "Short code कैसे बनेगा?",
        },
        {
          text: "Har link ko counter se UNIQUE ID do, phir BASE62 mein badlo.",
          say: "हर नए link को counter से एक unique ID दो, फिर उसे Base sixty-two में बदलो।",
        },
        {
          text: "Yaani small a-z, capital A-Z, aur 0 SE 9.",
          say: "यानी small a से z, capital A से Z, और zero से nine।",
        },
        {
          text: "Sirf 7 CHARACTERS... aur 3.5 TRILLION combinations!",
          say: "सिर्फ़ seven characters... और three point five trillion combinations!",
        },
      ],
      elements: [
        {
          s: 1,
          kind: "code",
          lines: [
            { text: "id 615541568925", tone: "muted" },
            { text: "↓ Base62 encode", tone: "accent" },
            { text: "kZ3pQ9x", tone: "accent", big: true },
          ],
        },
        { s: 2, kind: "charset", groups: ["a–z", "A–Z", "0–9"], total: "= 62 chars" },
        { s: 3, kind: "bigStat", base: "62", exp: "7", result: "3.5T" },
      ],
    },
    {
      heading: "Store it",
      sentences: [
        {
          text: "Ab is code ko ORIGINAL URL ke saath save karo.",
          say: "अब इस code को original URL के साथ save करो।",
        },
        {
          text: "KEY-VALUE database best hai: O(1) lookup milega.",
          say: "यहाँ keey-value pair database best है। Code दो, URL तुरंत मिलेगा।",
        },
      ],
      elements: [
        {
          s: 0,
          kind: "kv",
          header: ["Short Code", "Original Long URL"],
          rows: [
            ["kZ3pQ9x", "https://example.com/very/long/url"],
            ["bX9mQ2r", "https://youtube.com/watch?v=..."],
          ],
          highlight: 0,
        },
        { s: 1, delay: 0.2, kind: "pill", text: "Key-Value DB · O(1) Instant Lookup" },
      ],
    },
    {
      heading: "Redirect 301",
      sentences: [
        {
          text: "Jab link khulta hai, SERVER code se URL dhoondhta hai...",
          say: "जब कोई link खोलता है, server code से URL ढूँढता है...",
        },
        {
          text: "...aur 301 REDIRECT bhejta hai original page par.",
          say: "...और browser को three-oh-one redirect भेज देता है। User सीधा original page पर।",
        },
      ],
      elements: [
        {
          // s: 0 triggers diagram. Client -> Server -> DB lookup, then s: 1 (+3.74s) server sends 301 Found
          s: 0,
          kind: "arch",
          cols: 3,
          nodes: [
            { id: "u", icon: "client", label: "Browser", row: 0, col: 0, state: [{ at: 4.2, tone: "ok", badge: "301" }] },
            { id: "app", icon: "server", label: "API Server", row: 0, col: 1, delay: 0.15, state: [{ at: 3.8, tone: "ok" }] },
            { id: "db", icon: "db", label: "KV Database", row: 0, col: 2, delay: 0.3 },
          ],
          edges: [
            { from: "u", to: "app", delay: 0.3, label: "GET /code", flow: [{ at: 0.4, mode: "calm" }] },
            { from: "app", to: "db", delay: 0.8, label: "Lookup", flow: [{ at: 0.9, mode: "calm" }] },
          ],
        },
        { s: 1, delay: 0.5, kind: "box", text: "HTTP 301 → Original URL", tone: "ok", arrowAbove: true },
        { s: 1, delay: 1.6, kind: "pill", text: "Cached by Browser" },
      ],
    },
    {
      heading: "Cache with Redis",
      sentences: [
        {
          text: "Par har click pe DATABASE hit karna slow hai.",
          say: "पर हर click पे database hit करना slow है।",
        },
        {
          text: "Isliye popular links REDIS CACHE mein rakho.",
          say: "इसलिए popular links को Redis cache में रखो।",
        },
        {
          text: "Zyadatar requests WAHIN SE serve ho jaati hain.",
          say: "ज़्यादातर requests वहीं से serve हो जाती हैं।",
        },
      ],
      elements: [
        {
          // Sentence 0: DB is slow with disk reads.
          // Sentence 1 (+2.10s): Redis enters, reads divert to Redis (< 1ms).
          s: 0,
          kind: "arch",
          cols: 3,
          nodes: [
            { id: "app", icon: "server", label: "API Server", row: 0, col: 1 },
            { id: "pri", icon: "db", label: "Database", row: 1, col: 2, delay: 0.2, state: [{ at: 0.5, tone: "hot", badge: "Slow Disk" }, { at: 2.5, tone: "ok" }] },
            { id: "redis", icon: "cache", label: "Redis Cache", row: 1, col: 0, delay: 2.1, state: [{ at: 2.5, tone: "ok", badge: "< 1ms" }] },
          ],
          edges: [
            { from: "app", to: "pri", delay: 0.3, label: "disk read", flow: [{ at: 0.4, mode: "flood" }, { at: 2.5, mode: "none" }] },
            { from: "app", to: "redis", delay: 2.3, label: "cache hit", flow: [{ at: 2.5, mode: "calm" }] },
          ],
        },
        { s: 2, delay: 0.2, kind: "pill", text: "RAM Lookup < 1ms" },
      ],
    },
    {
      heading: "Final Design",
      sentences: [
        {
          text: "Toh yeh raha FINAL DESIGN.",
          say: "तो final design: client, load balancer, API servers, Redis cache, और database।",
        },
      ],
      elements: [
        {
          // Voice speaks: client (0.2s), load balancer (1.1s), API servers (2.1s), Redis cache (3.3s), database (4.5s)
          s: 0,
          kind: "arch",
          cols: 3,
          nodes: [
            { id: "u", icon: "client", label: "Client", row: 0, col: 0, delay: 0.2 },
            { id: "lb", icon: "lb", label: "Load Balancer", row: 0, col: 1, delay: 1.1 },
            { id: "app", icon: "server", label: "API Servers", row: 0, col: 2, delay: 2.1, state: [{ at: 5.2, tone: "ok" }] },
            { id: "redis", icon: "cache", label: "Redis Cache", row: 1, col: 1, delay: 3.3, state: [{ at: 3.8, tone: "ok", badge: "RAM" }] },
            { id: "db", icon: "db", label: "KV Database", row: 1, col: 2, delay: 4.5, state: [{ at: 5.0, tone: "ok", badge: "Disk" }] },
          ],
          edges: [
            { from: "u", to: "lb", delay: 1.1, flow: [{ at: 1.5, mode: "calm" }] },
            { from: "lb", to: "app", delay: 2.1, flow: [{ at: 2.4, mode: "calm" }] },
            { from: "app", to: "redis", delay: 3.4, label: "read", flow: [{ at: 3.7, mode: "calm" }] },
            { from: "app", to: "db", delay: 4.6, label: "write", flow: [{ at: 4.9, mode: "calm" }] },
          ],
        },
        { s: 0, delay: 5.2, kind: "pill", text: "Fast · Scalable · HA" },
      ],
    },
    {
      sentences: [
        {
          text: "Yaad rakhna: Read-heavy ho, toh CACHE FIRST.",
          say: "याद रखना। Read-heavy system हो, तो cache first।",
        },
        {
          text: "Aise hi SYSTEM DESIGN ke liye FOLLOW karo!",
          say: "ऐसे ही system design के लिए, follow करो!",
        },
      ],
      elements: [
        { s: 0, kind: "title", lines: ["Read-heavy?", "Cache first."] },
        // loop back to the hook: the same link, now you know what's behind it
        { s: 0, delay: 0.6, kind: "urlBar", long: "https://example.com/blog/2026/how-to-design-a-url-shortener?ref=home", short: "sho.rt/kZ3pQ9x", shrink: 0.7, badge: "NOW YOU KNOW" },
      ],
    },
  ],
};
