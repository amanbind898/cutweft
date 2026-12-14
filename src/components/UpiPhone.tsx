import React from "react";
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ArchTime, El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type PhoneEl = Extract<El, { kind: "upiPhone" }>;
type Screen = PhoneEl["screens"][number]["screen"];

const PW = 450; // phone width (alone)
const PW_NOTES = 430; // phone width when note cards sit beside it (content box is 840)
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/**
 * A real-looking UPI payment app on a phone (generic app, no brand imitation): `scan` (viewfinder finds the QR,
 * the UPI ID pops) → `amount` (payee + ₹ typed + "Pay") → `pin` (keypad, dots fill) → `encrypt` (dots scramble
 * into cipher text, lock) → `success` (green tick). Screens slide in on their `{ s, at }`. `notes` = cards in the
 * column beside the phone (logo or sticker + short English text), each landing on its word.
 */
export const UpiPhone: React.FC<{ el: PhoneEl; at: number; starts: number[] }> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const abs = (x: ArchTime) => (x.s !== undefined ? starts[x.s] ?? at : at) + x.at;
  const PWv = el.notes?.length ? PW_NOTES : PW;
  // real-phone proportions (~19.5:9 → height ≈ 2.1 × width); `height` can only make it shorter, never stretched
  const PH = Math.min(el.height ?? 900, Math.round(PWv * 2.1));
  const times = el.screens.map(abs);
  let cur = 0;
  times.forEach((x, i) => { if (t >= x) cur = i; });
  const appear = spring({ frame: frame - Math.round(at * fps), fps, config: { damping: 13, stiffness: 140 } });
  const notes = el.notes ?? [];

  return (
    <div style={{ display: "flex", gap: 40, alignItems: "center", justifyContent: notes.length ? "flex-start" : "center", width: 840 }}>
      <div style={{ position: "relative", width: PWv, height: PH, flex: "none", borderRadius: 64, background: "#05070D", padding: 16,
        boxShadow: `0 40px 80px rgba(0,0,0,.55), 0 0 0 3px #2B3445, 0 0 60px rgba(${T.accentRgb},.18)`,
        opacity: Math.min(1, appear * 1.5), transform: `translateY(${(1 - appear) * 80}px) rotate(${(1 - appear) * -4}deg)` }}>
        <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 50, overflow: "hidden", background: "#F8FAFC" }}>
          {el.screens.map((sc, i) => {
            const t0 = times[i];
            if (t < t0 - 0.05 || i < cur - 1) return null;
            const inK = i === 0 ? 1 : interpolate(t, [t0, t0 + 0.35], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
            const outK = i < cur ? interpolate(t, [times[i + 1], times[i + 1] + 0.35], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }) : 0;
            if (outK >= 1) return null;
            return (
              <div key={i} style={{ position: "absolute", inset: 0, transform: `translateX(${(1 - inK) * 100 - outK * 30}%)`, opacity: 1 - outK * 0.6 }}>
                <ScreenView screen={sc.screen} lt={t - t0} el={el} />
              </div>
            );
          })}
          {/* status bar + notch */}
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 48, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 34px",
            font: `700 20px ${T.font}`, color: el.screens[cur]?.screen === "scan" || el.screens[cur]?.screen === "success" ? "#fff" : "#0F172A", zIndex: 5 }}>
            <span>6:42</span><span>5G ▮▮▮</span>
          </div>
          <div style={{ position: "absolute", top: 12, left: "50%", width: 120, height: 32, borderRadius: 16, background: "#05070D", transform: "translateX(-50%)", zIndex: 6 }} />
        </div>
      </div>
      {notes.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 24, width: 840 - PW_NOTES - 40 }}>
          {notes.map((n, i) => {
            const t0 = abs(n);
            const k = spring({ frame: frame - Math.round(t0 * fps), fps, config: { damping: 12, stiffness: 160 } });
            if (k <= 0.001) return <div key={i} style={{ height: 0 }} />;
            const col = n.tone === "hot" ? T.danger : n.tone === "ok" ? T.ok : T.accent;
            const latest = notes.every((m, j) => j <= i || t < abs(m));
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, padding: "20px 22px", borderRadius: T.radius.m, ...T.glass,
                border: `3px solid ${latest ? col : T.line}`, boxShadow: latest ? `0 0 26px ${col}55` : "none",
                opacity: Math.min(1, k * 1.5) * (latest ? 1 : 0.55), transform: `translateX(${(1 - k) * 60}px) scale(${0.85 + 0.15 * k})` }}>
                {(n.logo || n.sticker) && (
                  <div style={{ width: 92, height: 92, flex: "none", borderRadius: 22, background: n.logo ? "linear-gradient(160deg,#fff,#E2E8F0)" : "transparent", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Img src={staticFile(n.logo ? `logos/${n.logo}.svg` : `stickers/${n.sticker}.png`)} style={{ width: n.logo ? 66 : 92, height: n.logo ? 66 : 92, objectFit: "contain" }} />
                  </div>
                )}
                <div style={{ font: `800 32px/1.12 ${T.font}`, color: T.text }}>{n.text}</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const ScreenView: React.FC<{ screen: Screen; lt: number; el: PhoneEl }> = ({ screen, lt, el }) => {
  const { fps } = useVideoConfig();
  const payee = el.payee ?? "Bhau Vada Pav";
  const vpa = el.vpa ?? "bhauvadapav@sbi";
  const amount = el.amount ?? "25";
  const bank = el.bank ?? "hdfcbank";
  const bankName = el.bankName ?? "HDFC Bank ••4521";
  const pop = (d: number) => spring({ frame: Math.round((lt - d) * fps), fps, config: { damping: 11, stiffness: 180 } });

  if (screen === "scan") {
    const found = pop(1.0);
    const line = (Math.sin(lt * 3.2) + 1) / 2;
    return (
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 40%, #3A3F55, #0B0E17 75%)", display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 120 }}>
        <div style={{ font: `800 30px ${T.font}`, color: "#fff" }}>Scan any QR</div>
        <div style={{ position: "relative", marginTop: 50, width: 300, height: 300, background: "#fff", borderRadius: 18, padding: 22, transform: `scale(${0.92 + 0.08 * found})`,
          boxShadow: found > 0.5 ? `0 0 0 8px ${T.ok}, 0 0 50px ${T.ok}` : "none" }}>
          <svg viewBox="0 0 21 21" width="100%" height="100%" shapeRendering="crispEdges">
            {Array.from({ length: 441 }).map((_, k) => {
              const i = k % 21, j = Math.floor(k / 21);
              const f = (i < 7 && j < 7) || (i > 13 && j < 7) || (i < 7 && j > 13);
              if (f) return null;
              return rnd(k) > 0.52 ? <rect key={k} x={i} y={j} width={1} height={1} fill="#0F172A" /> : null;
            })}
            {[[0, 0], [14, 0], [0, 14]].map(([x, y]) => (
              <g key={`${x}${y}`}><rect x={x} y={y} width={7} height={7} fill="#0F172A" /><rect x={x + 1} y={y + 1} width={5} height={5} fill="#fff" /><rect x={x + 2} y={y + 2} width={3} height={3} fill="#0F172A" /></g>
            ))}
          </svg>
          {found < 0.5 && <div style={{ position: "absolute", left: -10, right: -10, top: `${line * 100}%`, height: 5, background: T.accent, boxShadow: `0 0 20px ${T.accent}` }} />}
        </div>
        {/* corner brackets */}
        <div style={{ marginTop: 50, opacity: found, transform: `translateY(${(1 - found) * 30}px)`, background: "#fff", borderRadius: 20, padding: "16px 24px", textAlign: "center" }}>
          <div style={{ font: `600 22px ${T.font}`, color: "#64748B" }}>UPI ID found</div>
          <div style={{ font: `800 32px ${T.mono}`, color: "#0F172A", marginTop: 4 }}>{vpa}</div>
        </div>
      </div>
    );
  }

  if (screen === "amount") {
    const shown = amount.slice(0, Math.max(0, Math.min(amount.length, Math.floor((lt - 0.4) / 0.22) + 1)));
    const press = pop(1.6);
    return (
      <div style={{ position: "absolute", inset: 0, background: "#F8FAFC", display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 100 }}>
        <div style={{ width: 120, height: 120, borderRadius: 60, background: "#F59E0B", display: "flex", alignItems: "center", justifyContent: "center", font: `900 58px ${T.font}`, color: "#fff" }}>{(payee[0] || "B").toUpperCase()}</div>
        <div style={{ font: `800 36px ${T.font}`, color: "#0F172A", marginTop: 18 }}>Paying {payee}</div>
        <div style={{ font: `600 24px ${T.mono}`, color: "#475569", marginTop: 6 }}>{vpa}</div>
        <div style={{ font: `900 110px ${T.font}`, color: "#0F172A", marginTop: 50, letterSpacing: -3 }}>₹{shown || "0"}<span style={{ opacity: Math.floor(lt * 2.5) % 2 ? 0 : 0.5, fontWeight: 300 }}>|</span></div>
        <div style={{ marginTop: "auto", marginBottom: 30, width: "86%", display: "flex", alignItems: "center", gap: 14, padding: "14px 18px", borderRadius: 18, background: "#fff", border: "2px solid #E2E8F0" }}>
          <Img src={staticFile(`logos/${bank}.svg`)} style={{ width: 44, height: 44 }} />
          <div style={{ font: `700 24px ${T.font}`, color: "#0F172A" }}>{bankName}</div>
        </div>
        <div style={{ marginBottom: 40, width: "86%", height: 90, borderRadius: 45, background: "#16A34A", display: "flex", alignItems: "center", justifyContent: "center",
          font: `800 36px ${T.font}`, color: "#fff", transform: `scale(${1 - 0.06 * Math.sin(Math.min(1, press) * Math.PI)})`, boxShadow: press > 0.1 ? "0 0 0 10px rgba(22,163,74,.25)" : "none" }}>Pay ₹{amount}</div>
      </div>
    );
  }

  if (screen === "pin" || screen === "encrypt") {
    const digits = screen === "pin" ? Math.max(0, Math.min(4, Math.floor((lt - 0.3) / 0.3) + 1)) : 4;
    const scr = screen === "encrypt" ? interpolate(lt, [0.2, 1.1], [0, 1], clamp) : 0;
    const cipher = "7f3a c91e 04bd e8a2";
    const shownCipher = cipher.split("").map((ch, i) => (i / cipher.length < scr ? ch : ch === " " ? " " : "0123456789abcdef"[Math.floor(rnd(i * 7 + Math.floor(lt * 20)) * 16)])).join("");
    const lock = pop(1.0);
    return (
      <div style={{ position: "absolute", inset: 0, background: "#F8FAFC", display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 90 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Img src={staticFile(`logos/${bank}.svg`)} style={{ width: 46, height: 46 }} />
          <div style={{ font: `700 26px ${T.font}`, color: "#0F172A" }}>{bankName}</div>
        </div>
        <div style={{ font: `600 24px ${T.font}`, color: "#475569", marginTop: 10 }}>To {payee} · ₹{amount}.00</div>
        <div style={{ font: `800 28px ${T.font}`, color: "#0F172A", marginTop: 46, letterSpacing: 1 }}>{screen === "pin" ? "ENTER UPI PIN" : "PIN ENCRYPTED"}</div>
        {scr === 0 ? (
          <div style={{ display: "flex", gap: 22, marginTop: 28 }}>
            {[0, 1, 2, 3].map((k) => (
              <div key={k} style={{ width: 62, height: 72, borderBottom: `5px solid ${k < digits ? "#0F172A" : "#CBD5E1"}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {k < digits && <div style={{ width: 22, height: 22, borderRadius: 11, background: "#0F172A" }} />}
              </div>
            ))}
          </div>
        ) : (
          <div style={{ marginTop: 28, padding: "14px 18px", borderRadius: 14, background: "#0F172A", font: `700 30px ${T.mono}`, color: T.ok, letterSpacing: 1 }}>{shownCipher}</div>
        )}
        {screen === "encrypt" && (
          <div style={{ marginTop: 34, transform: `scale(${lock})`, opacity: Math.min(1, lock * 2) }}>
            <Img src={staticFile("stickers/locked.png")} style={{ width: 150, height: 150 }} />
          </div>
        )}
        {screen === "pin" && (
          <div style={{ marginTop: "auto", width: "100%", background: "#E2E8F0", padding: "18px 18px 40px", display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
            {["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "✓"].map((d, k) => {
              const pressed = [4, 0, 8, 2][digits - 1] === k && lt > 0.3 && (lt - 0.3) % 0.3 < 0.15 && digits <= 4;
              return (
                <div key={k} style={{ height: 76, borderRadius: 14, background: pressed ? "#94A3B8" : "#fff", display: "flex", alignItems: "center", justifyContent: "center", font: `700 34px ${T.font}`, color: d === "✓" ? "#16A34A" : "#0F172A" }}>{d}</div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // success
  const tick = pop(0.15);
  return (
    <div style={{ position: "absolute", inset: 0, background: "#16A34A", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
      <div style={{ width: 190, height: 190, borderRadius: 95, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${tick})` }}>
        <svg width="110" height="110" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="#16A34A" strokeWidth={3.2} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={24} strokeDashoffset={24 * (1 - Math.min(1, tick))} /></svg>
      </div>
      <div style={{ font: `900 80px ${T.font}`, color: "#fff", marginTop: 20 }}>₹{amount}</div>
      <div style={{ font: `700 32px ${T.font}`, color: "#DCFCE7" }}>Paid to {payee}</div>
      <div style={{ font: `600 22px ${T.mono}`, color: "#BBF7D0", marginTop: 20 }}>UPI Ref 431852796412</div>
      <div style={{ position: "absolute", bottom: 44, background: "#fff", borderRadius: 16, padding: "10px 18px" }}>
        <Img src={staticFile("logos/upi.svg")} style={{ width: 110, display: "block" }} />
      </div>
    </div>
  );
};
