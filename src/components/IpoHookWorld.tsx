import React from "react";
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ArchTime, El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type HookWorldEl = Extract<El, { kind: "ipoHookWorld" }>;

const FADE = "linear-gradient(to bottom, transparent 0%, #000 7%, #000 91%, transparent 100%)";

/**
 * Full-bleed 2.5D Mumbai investor desk world (`data-bleed`, 1080px wide, all focal subjects in x 130…950):
 * - Real Gemini Pixar-style room plate (`desk-plate.png`: warm Edison bulb, Mumbai night skyline window, dark walnut desk).
 * - Real Gemini Pixar-style character cutouts (`investor-shocked.png` for hook, `investor-confident.png` for outro),
 *   flipped cleanly to face the live monitors / weighing scale on the left.
 * - `mode: "hook"`: Dual live market monitors (Anthropic ₹5.4L Cr surge + Claude logo vs China STAR50 −40% crash) + ticker tape.
 * - `mode: "outro"`: Visual loop-back to the exact same Mumbai desk with the Golden Weighing Scale tipping HYPE → EARNINGS.
 */
export const IpoHookWorld: React.FC<{ el: HookWorldEl; at: number; starts: number[] }> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const abs = (x: ArchTime | undefined, fb: number) => (x ? (x.s !== undefined ? starts[x.s] ?? at : at) + x.at : fb);

  const H = el.height ?? 920;
  const lt = Math.max(0, t - at);
  const appear = interpolate(t, [at - 0.08, at + 0.35], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

  const isOutro = el.mode === "outro";
  const alertT = abs(el.alertAt, starts[1] ?? at + 2.8);
  const tipT = abs(el.tipAt, starts[0] ? starts[0] + 0.5 : at + 0.5);

  const alertSpring = spring({ frame: Math.max(0, frame - Math.round(alertT * fps)), fps, config: { damping: 11, stiffness: 180 } });
  const alertOn = !isOutro && t >= alertT;

  const bubbleSpring = spring({
    frame: Math.max(0, frame - Math.round((isOutro ? (starts[1] ?? at + 2.2) : alertT + 0.2) * fps)),
    fps,
    config: { damping: 11, stiffness: 190 },
  });

  // Counter rolling up immediately on Frame 0 (zero dead hook frames!)
  const raiseVal = interpolate(lt, [0, 1.8], [0.4, 5.4], { ...clamp, easing: Easing.out(Easing.cubic) });

  // Weighing scale tilt in outro mode: starts tilted to HYPE (-10 deg), tips decisively to EARNINGS (+15 deg)
  const tipK = interpolate(t, [tipT, tipT + 1.15], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const scaleAngle = interpolate(tipK, [0, 1], [-10, 15]);

  // Unified 2.5D camera push (applied to ONE wrapper so HTML assets + SVG monitors move as ONE rig!)
  const push = 1.0 + 0.032 * Math.min(1, lt / 8);

  // Character entrance + subtle breathing & reaction pop
  const actorEnter = spring({ frame: Math.max(0, frame - Math.round((at + 0.08) * fps)), fps, config: { damping: 15, stiffness: 115, mass: 0.9 } });
  const actorSlideX = (1 - actorEnter) * 260;
  const breathe = 1 + 0.012 * Math.sin(lt * 2.2);
  const shockPop = alertOn ? 1 + 0.035 * Math.sin(Math.min(1, alertSpring) * Math.PI) : 1;

  // Ticker tape continuous scroll: 80 monospace chars × ~14.7px ≈ 1176px → 1184px stride = zero blank gap
  const TICKER_STRIDE = 1184;
  const TICKER_TEXT =
    "NASDAQ: ANT · $64.4B RAISE\u00A0\u00A0●\u00A0\u00A0SHANGHAI STAR50: −40%\u00A0\u00A0●\u00A0\u00A0INDIAN SIPs INSIDE\u00A0\u00A0●\u00A0\u00A0";
  const tickerX = -((lt * 135) % TICKER_STRIDE);

  // Real desk surface sits near ~74% of plate height in both modes
  const deskY = isOutro ? 632 : 696;
  const actorTop = isOutro ? 215 : 228;
  const actorHeight = isOutro ? 790 : 880;

  return (
    <div
      data-bleed
      style={{
        position: "relative",
        width: 1080,
        height: H,
        flex: "none",
        overflow: "hidden",
        opacity: appear,
      }}
    >
      {/* Vertically feathered 2.5D world container (keeps bottom ticker & desk compliance crisp) */}
      <div
        style={{
          position: "relative",
          width: 1080,
          height: H,
          overflow: "hidden",
          WebkitMaskImage: FADE,
          maskImage: FADE,
        }}
      >
        {/* Unified camera-scaled world wrapper */}
        <div
          style={{
            position: "relative",
            width: 1080,
            height: H,
            transform: `scale(${push})`,
            transformOrigin: "50% 48%",
          }}
        >
          {/* 1. REAL GEMINI ROOM PLATE (warm Edison lamp, Mumbai night skyline, dark walnut desk) */}
          <Img
            src={staticFile("ai-ipo-vs-bubble/art/desk-plate.png")}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: isOutro ? "50% 66%" : "50% 64%",
              filter: isOutro ? "brightness(0.88) contrast(1.06)" : "brightness(0.82) contrast(1.08)",
            }}
          />
          {/* Soft atmospheric vignette for readability behind monitors/scale */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(ellipse 70% 60% at 38% 48%, rgba(6,10,20,0.38) 0%, rgba(6,10,20,0.12) 65%, rgba(6,10,20,0.42) 100%)",
            }}
          />

          {/* 2. REAL PIXAR-STYLE INVESTOR CHARACTER (flipped horizontally on right to look at monitors / scale!) */}
          <div
            style={{
              position: "absolute",
              left: (isOutro ? 820 : 828) + actorSlideX,
              top: actorTop,
              transform: "translateX(-50%)",
              zIndex: 4,
              pointerEvents: "none",
            }}
          >
            <Img
              src={staticFile(
                isOutro ? "ai-ipo-vs-bubble/art/investor-confident.png" : "ai-ipo-vs-bubble/art/investor-shocked.png"
              )}
              style={{
                height: actorHeight,
                width: "auto",
                display: "block",
                transformOrigin: "50% 35%",
                transform: `scaleX(-1) scale(${breathe * shockPop})`,
                filter: "drop-shadow(0 24px 32px rgba(0,0,0,0.72))",
              }}
            />
          </div>

          {/* 3. FOREGROUND LIVE OBJECTS ON THE REAL WALNUT DESK (Monitors or Golden Weighing Scale) */}
          <svg
            viewBox={`0 0 1080 ${H}`}
            width={1080}
            height={H}
            style={{ position: "absolute", inset: 0, zIndex: 5, display: "block" }}
          >
            <defs>
              <linearGradient id="hw-gold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FEF08A" />
                <stop offset="45%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#B45309" />
              </linearGradient>
              <linearGradient id="hw-green-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4ADE80" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#4ADE80" stopOpacity="0.02" />
              </linearGradient>
              <linearGradient id="hw-red-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.38" />
                <stop offset="100%" stopColor="#F43F5E" stopOpacity="0.02" />
              </linearGradient>
              <clipPath id="hw-mon-l">
                <rect x={140} y={248} width={332} height={258} rx={14} />
              </clipPath>
              <clipPath id="hw-mon-r">
                <rect x={512} y={274} width={188} height={214} rx={14} />
              </clipPath>
            </defs>

            {/* === MODE: HOOK — Cleanly separated dual live market monitors grounded on walnut desk === */}
            {!isOutro && (
              <g>
                {/* Desk contact shadows */}
                <ellipse cx={306} cy={deskY + 2} rx={96} ry={12} fill="#000" opacity={0.55} />
                <ellipse cx={606} cy={deskY + 2} rx={72} ry={10} fill="#000" opacity={0.5} />

                {/* Monitor 1 (Left — Anthropic Record IPO Surge, x=130..482) */}
                <rect x={288} y={516} width={36} height={deskY - 516} fill="#1E293B" />
                <rect x={232} y={deskY - 12} width={148} height={16} rx={6} fill="#334155" />
                <rect x={130} y={238} width={352} height={278} rx={20} fill="#070C17" stroke="#334155" strokeWidth={6} />
                <g clipPath="url(#hw-mon-l)">
                  <rect x={140} y={248} width={332} height={258} fill="#09111F" />
                  <ellipse cx={306} cy={304} rx={155} ry={80} fill="#4ADE80" opacity={0.1} />

                  <rect x={156} y={264} width={228} height={32} rx={8} fill="rgba(74,222,128,0.16)" stroke="#4ADE80" strokeWidth={1.5} />
                  <text x={270} y={286} textAnchor="middle" fontFamily={T.mono} fontWeight={800} fontSize={17} fill="#4ADE80" letterSpacing={0.5}>
                    NASDAQ · ANT IPO
                  </text>
                  <text x={156} y={360} fontFamily={T.font} fontWeight={900} fontSize={56} fill="#FFFFFF" letterSpacing={-2}>
                    ₹{raiseVal.toFixed(1)}L Cr
                  </text>
                  <text x={158} y={394} fontFamily={T.mono} fontWeight={700} fontSize={20} fill="#CBD5E1">
                    $64.4B RECORD RAISE
                  </text>

                  <line x1={140} y1={412} x2={472} y2={412} stroke="rgba(148,163,184,0.14)" strokeWidth={1.5} />
                  <path
                    d="M 140 492 L 195 480 L 245 484 L 298 460 L 352 450 L 408 432 L 472 418 L 472 506 L 140 506 Z"
                    fill="url(#hw-green-fill)"
                  />
                  <path
                    d="M 140 492 L 195 480 L 245 484 L 298 460 L 352 450 L 408 432 L 472 418"
                    fill="none"
                    stroke="#4ADE80"
                    strokeWidth={5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>

                {/* Monitor 2 (Center-Right — China STAR50 Crash Alert, x=502..710) */}
                <rect x={592} y={496} width={28} height={deskY - 496} fill="#1E293B" />
                <rect x={552} y={deskY - 12} width={108} height={16} rx={6} fill="#334155" />
                <g transform={`translate(606 381) scale(${alertOn ? 0.95 + alertSpring * 0.05 : 0.95}) translate(-606 -381)`}>
                  <rect
                    x={502}
                    y={264}
                    width={208}
                    height={234}
                    rx={18}
                    fill="#0A0E1A"
                    stroke={alertOn ? T.danger : "#334155"}
                    strokeWidth={alertOn ? 5 : 4}
                  />
                  <g clipPath="url(#hw-mon-r)">
                    <rect x={512} y={274} width={188} height={214} fill={alertOn ? "#180A12" : "#0B1220"} />
                    <text x={524} y={302} fontFamily={T.mono} fontWeight={800} fontSize={18} fill={T.danger}>
                      CHINA STAR50
                    </text>
                    <text
                      x={524}
                      y={360}
                      fontFamily={T.font}
                      fontWeight={900}
                      fontSize={50}
                      fill={alertOn ? T.danger : "#94A3B8"}
                      letterSpacing={-2}
                    >
                      −40%
                    </text>
                    <text x={524} y={392} fontFamily={T.mono} fontWeight={700} fontSize={17} fill="#FDA4AF">
                      −₹40L Cr WIPED
                    </text>
                    <line x1={512} y1={408} x2={700} y2={408} stroke="rgba(244,63,94,0.18)" strokeWidth={1.5} />
                    <path
                      d="M 512 420 L 548 434 L 574 428 L 610 452 L 638 446 L 668 470 L 700 482 L 700 488 L 512 488 Z"
                      fill="url(#hw-red-fill)"
                      opacity={alertOn ? 1 : 0.35}
                    />
                    <path
                      d="M 512 420 L 548 434 L 574 428 L 610 452 L 638 446 L 668 470 L 700 482"
                      fill="none"
                      stroke={T.danger}
                      strokeWidth={4.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity={alertOn ? 1 : 0.4}
                    />
                  </g>
                </g>
              </g>
            )}

            {/* === MODE: OUTRO — Sculptural Golden Weighing Scale on the real walnut desk === */}
            {isOutro && (
              <g transform={`translate(358 ${deskY - 234})`}>
                {/* Desk contact shadow */}
                <ellipse cx={0} cy={248} rx={138} ry={14} fill="#000" opacity={0.58} />
                {/* Pedestal base */}
                <rect x={-114} y={222} width={228} height={24} rx={8} fill="#1E293B" stroke="#F59E0B" strokeWidth={2.5} />
                <rect x={-76} y={204} width={152} height={22} rx={6} fill="#0F172A" stroke="#F59E0B" strokeWidth={2} />
                {/* Central gold column */}
                <rect x={-14} y={-90} width={28} height={298} rx={8} fill="url(#hw-gold)" />
                <rect x={-4} y={-84} width={6} height={284} rx={3} fill="#FEF9C3" opacity={0.38} />
                <circle cx={0} cy={-96} r={22} fill="#FDE68A" stroke="#92400E" strokeWidth={4} />

                {/* Rotating balance beam */}
                <g transform={`rotate(${scaleAngle} 0 -96)`}>
                  <rect x={-194} y={-106} width={388} height={18} rx={9} fill="url(#hw-gold)" />
                  <circle cx={-174} cy={-97} r={10} fill="#FEF3C7" />
                  <circle cx={174} cy={-97} r={10} fill="#FEF3C7" />

                  {/* Left pan: HYPE — two outer V-chains (±78px) cleanly clear HYPE circle */}
                  <g transform={`translate(-174 -97) rotate(${-scaleAngle})`}>
                    <line x1={0} y1={0} x2={-78} y2={138} stroke="#FCD34D" strokeWidth={3} opacity={0.92} />
                    <line x1={0} y1={0} x2={78} y2={138} stroke="#FCD34D" strokeWidth={3} opacity={0.92} />
                    <path d="M -82 138 Q 0 172 82 138 Z" fill="#F43F5E" stroke="#FDA4AF" strokeWidth={3} />
                    <circle cx={0} cy={99} r={34} fill="rgba(30,11,22,0.92)" stroke="#FDA4AF" strokeWidth={2.5} strokeDasharray="6 4" />
                    <text x={0} y={106} textAnchor="middle" fontFamily={T.font} fontWeight={900} fontSize={19} fill="#FFE4E6">
                      HYPE
                    </text>
                  </g>

                  {/* Right pan: EARNINGS (heavy solid gold bullion bars) */}
                  <g transform={`translate(174 -97) rotate(${-scaleAngle})`}>
                    <line x1={0} y1={0} x2={-78} y2={138} stroke="#FCD34D" strokeWidth={3} opacity={0.9} />
                    <line x1={0} y1={0} x2={78} y2={138} stroke="#FCD34D" strokeWidth={3} opacity={0.9} />
                    <path d="M -84 138 Q 0 174 84 138 Z" fill="#10B981" stroke="#A7F3D0" strokeWidth={3} />
                    <rect x={-58} y={98} width={116} height={38} rx={7} fill="url(#hw-gold)" stroke="#FEF3C7" strokeWidth={2} />
                    <rect x={-52} y={102} width={104} height={8} rx={3} fill="#FEF9C3" opacity={0.45} />
                    <rect x={-42} y={64} width={84} height={34} rx={7} fill="url(#hw-gold)" stroke="#FEF3C7" strokeWidth={2} />
                    <rect x={-36} y={68} width={72} height={7} rx={3} fill="#FEF9C3" opacity={0.45} />
                    <text x={0} y={124} textAnchor="middle" fontFamily={T.font} fontWeight={900} fontSize={18} fill="#0F172A">
                      EARNINGS
                    </text>
                  </g>
                </g>
              </g>
            )}
          </svg>

          {/* Real Claude logo badge locked inside the SAME scaled rig as Monitor 1 (ZERO drift!) */}
          {!isOutro && (
            <div
              style={{
                position: "absolute",
                left: 412,
                top: 258,
                width: 50,
                height: 50,
                borderRadius: 13,
                background: "linear-gradient(145deg, #FFFFFF, #E2E8F0)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 8px 18px rgba(0,0,0,0.45)",
                zIndex: 6,
              }}
            >
              <Img src={staticFile("logos/claude.svg")} style={{ width: 32, height: 32 }} />
            </div>
          )}
        </div>
      </div>

      {/* Quiet Editorial Disclaimer on wooden desk (Outro mode) */}
      {isOutro && (
        <div
          style={{
            position: "absolute",
            left: 120,
            right: 120,
            bottom: 24,
            textAlign: "center",
            font: `700 19px ${T.mono}`,
            color: "rgba(226,232,240,0.86)",
            letterSpacing: 1.8,
            textShadow: "0 2px 6px rgba(0,0,0,0.85)",
            pointerEvents: "none",
            zIndex: 8,
          }}
        >
          EDUCATIONAL ANALYSIS ONLY · NOT INVESTMENT ADVICE
        </div>
      )}

      {/* Bottom Live News Ticker Band (Hook mode) */}
      {!isOutro && (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: H - 84,
            width: 1080,
            height: 54,
            background: "rgba(11,18,32,0.94)",
            borderTop: "2px solid rgba(245,158,11,0.5)",
            borderBottom: "2px solid rgba(245,158,11,0.3)",
            overflow: "hidden",
            pointerEvents: "none",
            zIndex: 8,
          }}
        >
          <div
            style={{
              width: 1080,
              height: 54,
              WebkitMaskImage: "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)",
              maskImage: "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)",
            }}
          >
            <svg viewBox="0 0 1080 54" width={1080} height={54} style={{ display: "block" }}>
              <g transform={`translate(${tickerX} 35)`}>
                {[0, TICKER_STRIDE].map((offset) => (
                  <text
                    key={offset}
                    x={offset}
                    y={0}
                    fontFamily={T.mono}
                    fontWeight={700}
                    fontSize={22}
                    fill="#E2E8F0"
                    letterSpacing={1.5}
                  >
                    {TICKER_TEXT}
                  </text>
                ))}
              </g>
            </svg>
          </div>
        </div>
      )}

      {/* Expressive speech bubble cleanly anchored directly over the Pixar investor's head (inside x 120…960!) */}
      {bubbleSpring > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: isOutro ? 760 : 776,
            top: isOutro ? 196 : 206,
            transform: `translate(-50%, -100%) scale(${bubbleSpring})`,
            transformOrigin: "68% 100%",
            whiteSpace: "nowrap",
            padding: "11px 22px",
            borderRadius: 22,
            background: "#FFFFFF",
            border: `5px solid ${isOutro ? T.ok : T.danger}`,
            font: `900 34px ${T.font}`,
            color: "#0F172A",
            boxShadow: "0 14px 30px rgba(0,0,0,0.48)",
            zIndex: 10,
          }}
        >
          {isOutro ? "Check Earnings ✓" : "₹5.4L Cr IPO?!"}
          <div
            style={{
              position: "absolute",
              left: "68%",
              bottom: -20,
              transform: "translateX(-50%)",
              borderLeft: "14px solid transparent",
              borderRight: "14px solid transparent",
              borderTop: `20px solid ${isOutro ? T.ok : T.danger}`,
            }}
          />
        </div>
      )}
    </div>
  );
};
