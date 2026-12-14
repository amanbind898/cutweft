import React from "react";
import { Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ArchTime, El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type StoryEl = Extract<El, { kind: "upiStory" }>;

/** soft top/bottom edges so the world melts into the page instead of sitting in a box */
const FADE = "linear-gradient(to bottom, transparent 0%, #000 9%, #000 84%, transparent 100%)";

/** deterministic 0..1 from an integer */
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * Flat animated story (the hook world): a vada pav stall on a Mumbai local station at dusk, trains passing. The customer raises the phone and scans the
 * QR (`scanAt`), the payment goes through (`payAt`, tick on the phone), the soundbox speaks (`dingAt`, sound rings +
 * "₹25 received"), then the twist (`freezeAt`): the world dims and a card shows the vendor's balance went up while
 * the money sent from your bank is still ₹0. `zoomAt` flies
 * the camera into the phone (the cut into the next scene). `end: true` = the closing shot (soundbox speaks at once).
 * Everything is drawn from the frame (deterministic). On-screen words are English.
 */
export const UpiStory: React.FC<{ el: StoryEl; at: number; starts: number[] }> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const abs = (x: ArchTime | undefined, fb: number) => (x ? (x.s !== undefined ? starts[x.s] ?? at : at) + x.at : fb);
  const H = el.height ?? 1000;
  const amount = el.amount ?? "₹25";

  const scanAt = abs(el.scanAt, el.end ? at - 12 : 1e9);
  const payAt = Math.max(abs(el.payAt, el.end ? at - 10 : 1e9), scanAt + 0.8);
  const dingAt = abs(el.dingAt, el.end ? at + 0.3 : 1e9);
  const freezeAt = abs(el.freezeAt, 1e9);
  const zoomAt = abs(el.zoomAt, 1e9);

  const appear = interpolate(t, [at - 0.1, at + 0.5], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const lt = t - at;
  // arm raise for the scan, and back down a little after paying
  const raise = interpolate(t, [scanAt - 0.1, scanAt + 0.45], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const beam = interpolate(t, [scanAt + 0.35, scanAt + 0.55, payAt - 0.1, payAt + 0.1], [0, 1, 1, 0], clamp);
  const paid = spring({ frame: frame - Math.round(payAt * fps), fps, config: { damping: 11, stiffness: 180 } });
  const ding = spring({ frame: frame - Math.round(dingAt * fps), fps, config: { damping: 9, stiffness: 170 } });
  const dingT = t - dingAt;
  const freeze = interpolate(t, [freezeAt, freezeAt + 0.4], [0, 1], clamp);
  const zoom = interpolate(t, [zoomAt, zoomAt + 0.9], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });

  // phone position follows the hand
  const hand = { x: interpolate(raise, [0, 1], [318, 372]), y: interpolate(raise, [0, 1], [700, 540]) };
  const phoneRot = interpolate(raise, [0, 1], [-8, 14]);
  const blink = (Math.floor((lt + 0.4) * 10) % 38) === 0;
  const uncleBlink = (Math.floor(lt * 10) % 31) === 0;

  // camera: slow drift; at zoomAt fly into the phone screen
  const camS = 1 + 0.03 * Math.min(1, lt / 8) + zoom * 4.2;
  const fx = interpolate(zoom, [0, 1], [500, hand.x + 4]);
  const fy = interpolate(zoom, [0, 1], [500, hand.y - 30]);
  const cam = `translate(${500 - fx * camS + (fx - 500) * 0} ${500 - fy * camS}) scale(${camS})`;

  const steam = (k: number) => {
    const p = ((lt * 0.45 + k / 3) % 1);
    const sx = 540 + k * 18;
    return <path key={k} d={`M ${sx} ${560 - p * 90} q 14 -16 0 -32 q -14 -16 0 -32`} stroke="#fff" strokeWidth={6} strokeLinecap="round" fill="none" opacity={Math.sin(p * Math.PI) * 0.7} />;
  };

  return (
    // full-bleed (no card/window): 1080 wide = edge to edge (the content box centres it), top + bottom fade into the background
    <div data-bleed style={{ position: "relative", width: 1080, height: H, flex: "none", overflow: "hidden", opacity: appear,
      WebkitMaskImage: FADE, maskImage: FADE }}>
      {/* viewBox 1260 wide drawn into 1080px: the stall + soundbox sit inside x 120…960 (tall phones crop the sides) */}
      <svg viewBox={`-130 ${500 - (H * 1260) / 1080 / 2} 1260 ${(H * 1260) / 1080}`} width={1080} height={H} style={{ display: "block" }}>
        <defs>
          <linearGradient id="us-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1B2350" />
            <stop offset="0.5" stopColor="#7B4B8E" />
            <stop offset="1" stopColor="#F59E6B" />
          </linearGradient>
          <linearGradient id="us-snow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9CA3AF" />
            <stop offset="1" stopColor="#6B7280" />
          </linearGradient>
          <clipPath id="us-screen"><rect x={-21} y={-40} width={42} height={80} rx={6} /></clipPath>
        </defs>
        <g transform={cam}>
          <rect x={-200} y={-200} width={1400} height={1400} fill="url(#us-sky)" />
          <circle cx={820} cy={170} r={54} fill="#FDBA74" opacity={0.9} />
          {/* city skyline with lit windows (parallax) */}
          <g transform={`translate(${-lt * 2} 0)`}>
            {Array.from({ length: 13 }).map((_, k) => {
              const w = 80 + rnd(k) * 60, h = 160 + rnd(k + 9) * 230, x = -120 + k * 105;
              return (
                <g key={k}>
                  <rect x={x} y={480 - h} width={w} height={h + 40} fill={k % 2 ? "#2A2550" : "#332C5E"} />
                  {Array.from({ length: Math.floor(h / 34) }).map((__, r) => [0, 1, 2].map((c) => rnd(k * 50 + r * 3 + c) > 0.55
                    ? <rect key={`${r}${c}`} x={x + 12 + c * (w - 24) / 3} y={480 - h + 16 + r * 34} width={12} height={16} fill="#FCD34D" opacity={0.8} />
                    : null))}
                </g>
              );
            })}
          </g>
          {/* platform roof edge + station board */}
          <rect x={-200} y={470} width={1400} height={40} fill="#374151" />
          <g transform="translate(60 330)">
            <rect x={0} y={0} width={20} height={150} fill="#1F2937" />
            <rect x={160} y={0} width={20} height={150} fill="#1F2937" />
            <rect x={-40} y={-20} width={260} height={84} rx={6} fill="#FACC15" stroke="#111827" strokeWidth={6} />
            <text x={90} y={38} textAnchor="middle" fontFamily={T.font} fontWeight={900} fontSize={44} fill="#111827" letterSpacing={3}>DADAR</text>
          </g>
          {/* local train passes every ~7 s */}
          {(() => {
            const p = ((lt + 1.5) % 7) / 2.2;
            if (p > 1) return null;
            const x = interpolate(p, [0, 1], [1100, -2300]);
            return (
              <g transform={`translate(${x} 0)`}>
                {[0, 1, 2].map((c) => (
                  <g key={c} transform={`translate(${c * 410} 0)`}>
                    <rect x={0} y={520} width={400} height={170} rx={16} fill="#7F1D1D" />
                    <rect x={0} y={600} width={400} height={30} fill="#FACC15" />
                    {[0, 1, 2, 3, 4].map((w) => <rect key={w} x={24 + w * 76} y={540} width={52} height={46} rx={6} fill="#FDE68A" opacity={0.85} />)}
                  </g>
                ))}
              </g>
            );
          })()}
          {/* platform floor with the yellow edge line */}
          <rect x={-200} y={690} width={1400} height={20} fill="#FACC15" />
          <rect x={-200} y={710} width={1400} height={600} fill="url(#us-snow)" />
          {/* ---- stall ---- */}
          <rect x={455} y={380} width={470} height={240} fill="#5C3A24" />
          <rect x={445} y={380} width={16} height={380} fill="#3F2716" />
          <rect x={918} y={380} width={16} height={380} fill="#3F2716" />
          {/* awning stripes */}
          {Array.from({ length: 10 }).map((_, k) => (
            <path key={k} d={`M ${430 + k * 52} 318 h 52 v 56 q -26 22 -52 0 Z`} fill={k % 2 ? "#FEF3C7" : "#EA580C"} />
          ))}
          <rect x={430} y={300} width={520} height={22} rx={4} fill="#C2410C" />
          {/* sign */}
          <rect x={515} y={222} width={350} height={70} rx={12} fill="#FFD23F" stroke="#3F2716" strokeWidth={6} />
          <text x={690} y={270} textAnchor="middle" fontFamily={T.font} fontWeight={900} fontSize={34} fill="#3F2716" letterSpacing={1}>BHAU VADA PAV</text>
          {/* menu board on the back wall, left of Bhau */}
          <rect x={478} y={396} width={124} height={88} rx={8} fill="#1F2937" stroke="#3F2716" strokeWidth={5} transform="rotate(-3 540 440)" />
          <text x={540} y={430} textAnchor="middle" fontFamily={T.font} fontWeight={800} fontSize={20} fill="#F1F5F9" transform="rotate(-3 540 440)">VADA PAV</text>
          <text x={540} y={468} textAnchor="middle" fontFamily={T.font} fontWeight={900} fontSize={30} fill="#FFD23F" transform="rotate(-3 540 440)">{amount}</text>

          {/* ---- uncle ---- */}
          <g>
            <path d="M 620 620 Q 618 500 690 492 Q 762 500 760 620 Z" fill="#E5E7EB" />
            <path d="M 650 520 h 80 v 100 h -80 Z" fill="#F97316" opacity={0.85} />
            <circle cx={641} cy={442} r={10} fill="#B97A50" />
            <circle cx={739} cy={442} r={10} fill="#B97A50" />
            <circle cx={690} cy={438} r={50} fill="#B97A50" />
            {/* hair + red headband */}
            <path d="M 642 430 Q 640 380 690 378 Q 742 380 738 430 Q 720 404 690 402 Q 660 404 642 430 Z" fill="#1F1310" />
            <rect x={641} y={412} width={98} height={10} rx={5} fill="#DC2626" />
            {uncleBlink ? (
              <>
                <rect x={668} y={428} width={14} height={3} fill="#1F1310" />
                <rect x={698} y={428} width={14} height={3} fill="#1F1310" />
              </>
            ) : (
              <>
                <circle cx={675} cy={430} r={5} fill="#1F1310" />
                <circle cx={705} cy={430} r={5} fill="#1F1310" />
              </>
            )}
            <path d="M 664 454 Q 690 440 716 454 Q 704 466 690 460 Q 676 466 664 454 Z" fill="#1F1310" />
            <path d={`M 678 464 Q 690 ${470 + ding * 6} 702 464`} stroke="#5A3A2A" strokeWidth={3} fill="none" />
          </g>

          {/* counter */}
          <rect x={440} y={600} width={500} height={26} rx={6} fill="#8A5A3B" />
          <rect x={455} y={626} width={470} height={134} fill="#6E4529" />
          {[0, 1, 2, 3].map((k) => <rect key={k} x={470 + k * 115} y={642} width={100} height={102} rx={8} fill="#7D5133" />)}

          {/* maggi bowl + steam */}
          {/* kadhai with frying vadas + a vada pav on a plate */}
          <path d="M 505 566 h 110 q -10 40 -55 40 q -45 0 -55 -40 Z" fill="#1F2937" />
          <ellipse cx={560} cy={566} rx={55} ry={11} fill="#B45309" />
          {[0, 1, 2].map((k) => <circle key={k} cx={535 + k * 25} cy={564} r={10} fill="#D97706" />)}
          <ellipse cx={460} cy={598} rx={40} ry={8} fill="#E5E7EB" />
          <path d="M 428 594 q 32 -40 64 0 Z" fill="#F5C78A" />
          <circle cx={460} cy={584} r={13} fill="#C2770E" />
          {[0, 1, 2].map(steam)}

          {/* real soundbox with its QR on the front (owner's image, cropped to its content; the QR is a mock-up, not a real payment code) */}
          <g transform={`translate(878 601) scale(${1 + ding * 0.04 * Math.max(0, Math.sin(dingT * 18)) * (dingT < 1.5 ? 1 : 0)}) translate(-878 -601)`}>
            <ellipse cx={878} cy={600} rx={88} ry={8} fill="rgba(0,0,0,.25)" />
            <image href={staticFile("upi-system-design/soundbox-story.png")} x={788} y={440} width={180} height={161} />
            {(beam > 0.5 || paid > 0.5) && <rect x={822} y={492} width={82} height={73} rx={6} fill="none" stroke={T.ok} strokeWidth={5} />}
          </g>
          {/* sound rings */}
          {dingT > 0 && dingT < 2.6 && [0, 1, 2].map((k) => {
            const p = ((dingT * 1.4 + k / 3) % 1);
            return <path key={k} d={`M ${972 + p * 40} ${490 - p * 30} a ${30 + p * 50} ${40 + p * 60} 0 0 1 0 ${80 + p * 90}`} stroke={T.ok} strokeWidth={6} fill="none" opacity={1 - p} />;
          })}

          {/* ---- customer (side view, facing the stall) ---- */}
          <g>
            <path d="M 150 1000 L 160 600 Q 165 548 220 545 Q 282 548 290 600 L 300 1000 Z" fill={T.mode === "light" ? "#0EA5E9" : "#0E7490"} />
            <circle cx={226} cy={500} r={52} fill="#D9A27A" />
            <path d="M 172 506 Q 164 440 226 444 Q 290 440 280 484 Q 250 470 230 478 Q 200 470 186 512 Z" fill="#1F1310" />
            {blink ? <rect x={252} y={500} width={14} height={3} fill="#1F1310" /> : <circle cx={259} cy={500} r={5} fill="#1F1310" />}
            <path d="M 262 522 q 8 4 14 0" stroke="#7A4B33" strokeWidth={3} fill="none" />
            {/* arm to the hand */}
            <path d={`M 250 600 Q ${interpolate(raise, [0, 1], [300, 330])} ${interpolate(raise, [0, 1], [690, 600])} ${hand.x - 6} ${hand.y + 18}`} stroke={T.mode === "light" ? "#0284C7" : "#155E75"} strokeWidth={40} strokeLinecap="round" fill="none" />
            <circle cx={hand.x - 4} cy={hand.y + 16} r={18} fill="#D9A27A" />
          </g>
          {/* phone */}
          <g transform={`translate(${hand.x} ${hand.y - 30}) rotate(${phoneRot})`}>
            <rect x={-26} y={-48} width={52} height={96} rx={10} fill="#0F172A" />
            <g clipPath="url(#us-screen)">
              <rect x={-21} y={-40} width={42} height={80} fill={paid > 0.3 ? T.ok : "#1E293B"} />
              {paid < 0.3 && raise > 0.5 && <rect x={-15} y={-14 + Math.sin(t * 9) * 12} width={30} height={3} fill={T.accent} />}
              {paid > 0.3 && <path d="M -10 0 l 7 8 l 14 -16" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" transform={`scale(${paid})`} />}
            </g>
          </g>
          {/* scan beam */}
          {beam > 0 && (
            <path d={`M ${hand.x + 20} ${hand.y - 40} L 826 496 L 826 562 Z`} fill={`rgba(${T.accentRgb},${0.22 * beam})`} stroke={`rgba(${T.accentRgb},${0.6 * beam})`} strokeWidth={2} />
          )}
        </g>
      </svg>

      {/* speech bubble from the soundbox — what it says out loud */}
      {ding > 0.02 && freeze < 0.5 && (
        <div style={{ position: "absolute", right: 46, top: `${((420 - (1000 - H) / 2) / H) * 100}%`, transform: `translateY(-100%) scale(${ding})`, transformOrigin: "85% 100%",
          background: "#fff", borderRadius: 26, padding: "16px 26px", boxShadow: "0 16px 30px rgba(0,0,0,.35)", border: `5px solid ${T.ok}` }}>
          <div style={{ font: `900 46px ${T.font}`, color: "#0F172A", lineHeight: 1 }}>{amount} received</div>
          <div style={{ position: "absolute", right: 60, bottom: -24, width: 0, height: 0, borderLeft: "18px solid transparent", borderRight: "18px solid transparent", borderTop: `24px solid ${T.ok}` }} />
        </div>
      )}

      {/* the twist: the world dims, the bank-to-bank road shows nothing moved */}
      {freeze > 0 && (
        <div style={{ position: "absolute", inset: 0, background: `rgba(11,18,32,${0.62 * freeze})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Twist k={freeze} t={t - freezeAt} />
        </div>
      )}
      {zoom > 0.6 && <div style={{ position: "absolute", inset: 0, background: "#0F172A", opacity: interpolate(zoom, [0.6, 1], [0, 1], clamp) }} />}
    </div>
  );
};

/**
 * The twist card (our own shot): the vendor's balance already went up, but the money sent from your bank to his
 * bank is still ₹0, so the "received" was a promise between the banks.
 */
const Twist: React.FC<{ k: number; t: number }> = ({ k, t }) => {
  const row1 = interpolate(t, [0.2, 0.6], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const row2 = interpolate(t, [0.9, 1.3], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const shake = t > 1.3 && t < 1.7 ? Math.sin(t * 60) * 5 : 0;
  const row = (logo: string, label: string, value: string, color: string, mark: string, p: number, dx = 0) => (
    <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "18px 24px", borderRadius: 22, background: "rgba(15,23,42,.92)", border: `4px solid ${color}`,
      opacity: p, transform: `translateX(${(1 - p) * 80 + dx}px)`, boxShadow: `0 0 30px ${color}55` }}>
      <div style={{ width: 92, height: 92, borderRadius: 22, background: "linear-gradient(160deg,#fff,#E2E8F0)", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
        <img src={staticFile(`logos/${logo}.svg`)} style={{ width: 66, height: 66, objectFit: "contain" }} />
      </div>
      <div style={{ flex: 1, font: `800 36px/1.1 ${T.font}`, color: "#E2E8F0" }}>{label}</div>
      <div style={{ font: `900 60px ${T.font}`, color }}>{value}</div>
      <div style={{ font: `900 52px ${T.font}`, color, width: 50, textAlign: "center" }}>{mark}</div>
    </div>
  );
  return (
    <div style={{ width: 760, display: "flex", flexDirection: "column", gap: 22, opacity: k, transform: `translateY(${(1 - k) * -30}px)` }}>
      {row("sbi", "Vendor's balance", "+₹25", T.ok, "✓", row1)}
      {row("hdfcbank", "Money sent to his bank", "₹0", T.danger, "✗", row2, shake)}
    </div>
  );
};
