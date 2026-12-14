/**
 * Pronunciation fixes for Sarvam, applied automatically to every `say` line before it's sent (captions untouched).
 * When the voice mispronounces a word: add it here ONCE (whole-word match), re-voice the line with ONLY=<n>.
 * Order matters: longer phrases first.
 */
export const LEXICON: [RegExp, string][] = [
  [/\bLLMs\b/g, "LLM"],
  [/\bDRY\b/g, "ड्राई"],
  [/\bNVIDIA\b|\bNvidia\b/g, "एनविडिया"], // else "navidia"
  [/\bChina\b/g, "चाइना"], // else "cheena"
  [/\bwi[-‑– ]?fi\b/gi, "वाई फ़ाई"],
  [/\bkeys\b/g, "keeys"], // else "kays"
  [/\bkey\b/g, "keey"],
  [/\bV8\b/g, "V-eight"],
  [/\bWHO\b/g, "W-H-O"],
  [/\bGABA\b/g, "गाबा"],
  [/\bglutamate\b/g, "ग्लूटामेट"],
  [/\bacetaldehyde\b/g, "एसिटैल्डिहाइड"],
  [/\bhippocampus\b/g, "हिप्पोकैम्पस"],
  [/\bcerebellum\b/g, "सेरेबेलम"],
  [/\bcirrhosis\b/g, "सिरोसिस"],
  [/\bethanol\b/g, "एथेनॉल"],
  [/\bN95\b/gi, "N ninety-five"],
  [/\bbubbles\b/gi, "बबल्स"],
  [/\bbubble\b/gi, "बबल"],
  [/\bbond\b/gi, "बॉन्ड"],
  [/\bNeo4j\b/g, "नियो फ़ोर जे"], // product name with a digit (voice refuses digits)
  [/\bPIN\b/g, "पिन"], // else spelled out as letters ("UPI P-N")
  [/\bFASTag\b|\bFastag\b|\bfastag\b/gi, "फास टैग"], // else spelled as letters ("F-A-S tag")
  [/\bRAM\b/g, "रैम"], // computer memory, else "Raam"
  [/\bGNWL\b/g, "जी-एन-डब्ल्यू-एल"], // smooth continuous G-N-W-L (no comma pitch-drop)
  [/\bPQWL\b/g, "पी-क्यू-डब्ल्यू-एल"], // smooth continuous P-Q-W-L
  [/\bRLWL\b/g, "आर-एल-डब्ल्यू-एल"], // smooth continuous R-L-W-L
  [/\bमाँगा\b/g, "मांगा"],
  [/\bmaanga\b/gi, "मांगा"],
  [/\blakhoon\b|\blaakhon\b|\blakhon\b/gi, "लाखों"],
  [/\blakh\b|\blaakh\b/gi, "लाख"],
  [/\bsetTimeout\b/g, "set timeout"],
  [/\bvar\b/g, "वार"], // JS `var` keyword (else Sarvam reads as "were"/"vur")
  [/\bhot\b/gi, "हॉट"], // else Sarvam reads as "hoth" (होठ)
  [/\bParser\b|\bparser\b/g, "पार्सर"], // else Sarvam spells out "P-R-C-er"
  [/\bfuture result\b/gi, "future रिज़ल्ट"], // else "future sult"
  [/चार\s+G\b/g, "फ़ोर जी"], // mobile 4G network, else Sarvam says Hindi "chaar G"
  [/\bfour\s+G\b/gi, "फ़ोर जी"],
  [/([A-Za-z_]\w*)\(\)/g, "$1"], // strip empty call parens so TTS doesn't swallow the function name
];

/** `say` → what Sarvam actually receives. */
export const speakable = (say: string) => LEXICON.reduce((s, [re, to]) => s.replace(re, to), say);

/** Digits are read unpredictably (English vs Hindi) — they must be written as words. Returns offending lines (1-based). */
export const digitLines = (lines: string[]) => lines.flatMap((l, i) => (/\d/.test(l) ? [i + 1] : []));
