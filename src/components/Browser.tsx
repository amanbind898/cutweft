import React from "react";
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ArchTime, El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type BrowserEl = Extract<El, { kind: "browser" }>;
type Stage = "html" | "css" | "js";

const CODE: Record<Stage, string> = {
  html: "<button>Like 41</button>",
  css: "button { background: red; border-radius: 99px }",
  js: "button.onclick = () => likes++",
};
const STAGE_COLOR: Record<Stage, string> = { html: "#F97316", css: "#38BDF8", js: "#FACC15" };
const STAGE_LOGO: Record<Stage, string> = { html: "html5", css: "css3", js: "javascript" };
const ENGINES = [["chrome", "Chrome / Edge", "V8"], ["firefox", "Firefox", "SpiderMonkey"], ["safari", "Safari", "JavaScriptCore"]] as const;

/**
 * A browser window showing the running example — a Like button — as it gains each web layer:
 * "html" (unstyled default button), "css" (styled red pill), "js" (cursor clicks → 41 → 42 + hearts).
 * Optional 2.5D camera travel: at `engine` the camera zooms through the page (window chrome flies past fastest,
 * page next, engine room rises from behind) and reveals the JS engine: `engines` list, then the `jit` pipeline.
 * All times are {s?, at} like arch timelines (s = sentence index of the scene).
 */
export const Browser: React.FC<{ el: BrowserEl; at: number; starts: number[] }> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const abs = (x: ArchTime) => (x.s !== undefined ? starts[x.s] ?? at : at) + x.at;
  const W = el.width ?? 920; // default = 1080 − 2 × gutter; 830 in safe mode
  const H = el.height ?? 700;
  const scale = el.scale ?? 1;

  // --- stage timeline ---
  const stages = (el.stages ?? [{ at: 0, stage: "css" as Stage }]).map((x) => ({ ...x, t0: abs(x) }));
  const current = stages.filter((x) => t >= x.t0).pop() ?? stages[0];
  const stage: Stage = current.stage;
  const since = t - current.t0;
  const morph = spring({ frame: Math.round(since * fps), fps, config: { damping: 12, stiffness: 160 } });

  // --- js stage: cursor travels in, clicks at +0.6 s ---
  const CLICK = 0.6;
  const isJs = stage === "js";
  const clicked = isJs && since >= CLICK;
  const afterClick = since - CLICK;
  const cursorK = interpolate(since, [0, CLICK], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const squish = clicked ? 1 - 0.1 * Math.exp(-afterClick * 9) * Math.cos(afterClick * 30) : 1;
  const flip = clicked ? interpolate(afterClick, [0, 0.25], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) }) : 0;

  // --- 2.5D camera travel into the engine ---
  const k = el.engine ? interpolate(t, [abs(el.engine), abs(el.engine) + 0.9], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }) : 0;
  // engine rows land one by one, as the voice names each browser
  const rowK = (i: number) => (el.engines ? spring({ frame: frame - Math.round((abs(el.engines) + i * 1.4) * fps), fps, config: { damping: 12, stiffness: 170 } }) : 0);
  const jitK = el.jit ? spring({ frame: frame - Math.round(abs(el.jit) * fps), fps, config: { damping: 14 } }) : 0;

  const PAGE_TOP = 128;
  const btnCentre = { x: W / 2, y: PAGE_TOP + (H - PAGE_TOP - 70) / 2 };

  const likeCount = (
    <span style={{ display: "inline-block", position: "relative", height: "1.1em", overflow: "hidden", verticalAlign: "bottom" }}>
      <span style={{ display: "block", transform: `translateY(${-flip * 100}%)` }}>41</span>
      <span style={{ display: "block", transform: `translateY(${-flip * 100}%)` }}>42</span>
    </span>
  );

  const body = (
    <div style={{ position: "relative", width: W, height: H, borderRadius: 28, overflow: "hidden", ...T.glass, border: `3px solid ${T.line}` }}>
      {/* page (mid layer) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: PAGE_TOP, bottom: 0, background: "#F8FAFC",
        transform: `scale(${1 + k * 0.9})`, transformOrigin: `50% ${((btnCentre.y - PAGE_TOP) / (H - PAGE_TOP)) * 100}%`, opacity: 1 - k, filter: k > 0 ? `blur(${k * 6}px)` : undefined }}>
        {/* html: unstyled default button, top-left like a real bare page */}
        <div style={{ position: "absolute", left: 40, top: 40, opacity: stage === "html" ? 1 : 1 - morph,
          font: `400 36px "Times New Roman", serif`, color: "#000", background: "#EFEFEF", border: "2px solid #767676", borderRadius: 4, padding: "6px 16px" }}>
          Like 41
        </div>
        {/* css / js: styled pill, centred */}
        {stage !== "html" && (
          <div style={{ position: "absolute", left: "50%", top: btnCentre.y - PAGE_TOP, transform: `translate(-50%, -50%) scale(${(stage === "css" ? 0.6 + 0.4 * morph : 1) * squish})`,
            opacity: stage === "css" ? morph : 1,
            display: "flex", alignItems: "center", gap: 22, padding: "26px 54px", borderRadius: 999,
            background: "linear-gradient(180deg, #FB7185 0%, #E11D48 100%)", boxShadow: "0 18px 40px rgba(225,29,72,.45), inset 0 2px 0 rgba(255,255,255,.35)",
            font: `900 76px ${T.font}`, color: "#fff" }}>
            <svg width="78" height="78" viewBox="0 0 24 24" style={{ filter: "drop-shadow(0 2px 3px rgba(0,0,0,.25))" }}>
              <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 4.3 2.4.7-1.2 2.2-2.4 4.3-2.4 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z" fill="#fff" />
            </svg>
            {isJs ? likeCount : "41"}
          </div>
        )}
        {/* the layer's logo stamps onto the page each time the stage changes */}
        <div style={{ position: "absolute", right: 30, top: 26, width: 120, height: 120, transform: `scale(${0.3 + 0.7 * morph}) rotate(${(1 - morph) * -25}deg)`, opacity: Math.min(1, morph * 2) }}>
          <Img src={staticFile(`logos/${STAGE_LOGO[stage]}.svg`)} style={{ width: 120, height: 120, filter: "drop-shadow(0 10px 16px rgba(0,0,0,.25))" }} />
        </div>
        {/* js: hearts burst + "+1" */}
        {clicked && afterClick < 1.1 && Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
          const d = interpolate(afterClick, [0, 0.9], [40, 230], { ...clamp, easing: Easing.out(Easing.cubic) });
          return (
            <Img key={i} src={staticFile("stickers/red_heart.png")} style={{ position: "absolute", width: 54, height: 54,
              left: W / 2 - 27 + Math.cos(a) * d, top: btnCentre.y - PAGE_TOP - 27 + Math.sin(a) * d * 0.8,
              opacity: interpolate(afterClick, [0, 0.2, 1.0], [0, 1, 0], clamp), transform: `rotate(${i * 40}deg) scale(${0.6 + 0.4 * (i % 2)})` }} />
          );
        })}
        {clicked && (
          <div style={{ position: "absolute", left: W / 2 + 170, top: btnCentre.y - PAGE_TOP - 90 - afterClick * 40, font: `900 56px ${T.font}`, color: "#E11D48",
            opacity: interpolate(afterClick, [0, 0.15, 1.2], [0, 1, 0], clamp) }}>+1</div>
        )}
        {/* cursor */}
        {isJs && (
          <svg width="64" height="64" viewBox="0 0 24 24" style={{ position: "absolute",
            left: interpolate(cursorK, [0, 1], [W - 120, W / 2 + 40]), top: interpolate(cursorK, [0, 1], [H - PAGE_TOP - 140, btnCentre.y - PAGE_TOP + 10]),
            transform: `scale(${clicked && afterClick < 0.15 ? 0.85 : 1})` }}>
            <path d="M4 2l15 9-7 1.5L9 20z" fill="#0B1220" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
          </svg>
        )}
        {/* code strip: the real code for this layer */}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 74, background: "#0B1220", display: "flex", alignItems: "center", gap: 18, padding: "0 22px" }}>
          <span style={{ display: "flex", alignItems: "center", gap: 8, font: `800 24px ${T.mono}`, color: "#0B1220", background: STAGE_COLOR[stage], padding: "4px 12px 4px 6px", borderRadius: 8 }}>
            <Img src={staticFile(`logos/${STAGE_LOGO[stage]}.svg`)} style={{ width: 32, height: 32 }} />{stage.toUpperCase()}
          </span>
          <span style={{ font: `700 ${W < 920 ? 23 : 28}px ${T.mono}`, color: T.text, whiteSpace: "nowrap" }}>{CODE[stage]}</span>
        </div>
      </div>

      {/* engine room (far layer, rises into view) */}
      {k > 0 && (
        <div style={{ position: "absolute", inset: 0, padding: "36px 40px", display: "flex", flexDirection: "column", gap: 26,
          opacity: k, transform: `scale(${0.75 + 0.25 * k})`, background: `radial-gradient(ellipse at 50% 30%, rgba(${T.accentRgb},.14), transparent 70%)` }}>
          <div style={{ font: `800 30px ${T.mono}`, color: T.accent, letterSpacing: 3 }}>INSIDE THE BROWSER · JS ENGINE</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {ENGINES.map(([logo, b, e], i) => {
              const r = rowK(i);
              return (
                <div key={b} style={{ display: "flex", alignItems: "center", gap: 18, padding: "10px 22px 10px 14px", borderRadius: 18, ...T.glass,
                  opacity: Math.min(1, r * 2), transform: `translateX(${(1 - r) * -80}px)` }}>
                  <Img src={staticFile(`logos/${logo}.svg`)} style={{ width: 70, height: 70, transform: `rotate(${(1 - r) * -180}deg) scale(${0.4 + 0.6 * r})` }} />
                  <span style={{ font: `700 30px ${T.font}`, color: T.sub, flex: 1 }}>{b}</span>
                  <span style={{ font: `900 ${W < 920 ? 36 : 42}px ${T.font}`, color: T.text }}>{e}</span>
                </div>
              );
            })}
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", opacity: jitK, transform: `translateY(${(1 - jitK) * 30}px)` }}>
            <div style={{ font: `700 32px ${T.mono}`, color: "#FACC15", padding: "18px 20px", borderRadius: 16, ...T.glass }}>likes++</div>
            <span style={{ font: `900 44px ${T.font}`, color: T.accent }}>→</span>
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 18px", borderRadius: 16, ...T.glass, border: `2px solid ${T.accent}` }}>
              <Img src={staticFile("stickers/gear.png")} style={{ width: 62, height: 62, transform: `rotate(${t * 120}deg)` }} />
              <span style={{ font: `800 30px ${T.font}`, color: T.text }}>JIT</span>
            </div>
            <span style={{ font: `900 44px ${T.font}`, color: T.accent }}>→</span>
            <div style={{ font: `700 30px ${T.mono}`, color: T.ok, padding: "18px 20px", borderRadius: 16, ...T.glass }}>0101 1100</div>
          </div>
        </div>
      )}

      {/* window chrome (near layer — flies past fastest when zooming) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: PAGE_TOP, background: "#111827",
        transform: `translateY(${-k * 160}px) scale(${1 + k * 0.4})`, opacity: 1 - k }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "18px 22px 10px" }}>
          {["#F87171", "#FBBF24", "#34D399"].map((c) => <span key={c} style={{ width: 20, height: 20, borderRadius: "50%", background: c }} />)}
          <span style={{ marginLeft: 18, display: "flex", alignItems: "center", gap: 10, font: `700 24px ${T.font}`, color: T.sub, background: "#1F2937", padding: "8px 22px 8px 14px", borderRadius: "12px 12px 0 0" }}>
            <Img src={staticFile("logos/javascript.svg")} style={{ width: 26, height: 26, borderRadius: 4 }} />Like demo
          </span>
        </div>
        <div style={{ margin: "0 22px", height: 50, borderRadius: 25, background: "#1F2937", display: "flex", alignItems: "center", padding: "0 22px", gap: 12, font: `600 26px ${T.mono}`, color: T.sub }}>
          <span style={{ color: T.ok }}>🔒</span>{el.url ?? "example.com/like"}
        </div>
      </div>
    </div>
  );

  if (scale === 1) return body;
  return (
    <div style={{ width: W * scale, height: H * scale, margin: "0 auto" }}>
      <div style={{ width: W, height: H, transform: `scale(${scale})`, transformOrigin: "top left" }}>{body}</div>
    </div>
  );
};
