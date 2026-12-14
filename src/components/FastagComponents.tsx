import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ArchTime } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

const absTime = (x: ArchTime | undefined, fb: number, starts: number[], at: number) => {
  if (!x) return fb;
  return (x.s !== undefined ? starts[x.s] ?? at : at) + x.at;
};

// =========================================================================
// 1. FASTAG LANE (Scene 1: View matching 4th image - Front Car at Toll Booth)
// =========================================================================
export const FastagLane: React.FC<{
  at: number;
  starts: number[];
  scanAt?: ArchTime;
  barrierAt?: ArchTime;
  carSpeed?: number;
  height?: number;
}> = ({ at, starts, scanAt, barrierAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const scanT = absTime(scanAt, at + 0.4, starts, at);
  const barrierT = absTime(barrierAt, at + 1.5, starts, at);

  // Exact 4-step choreography requested by user:
  // 1. COME: Car enters from top (y=70, scale 0.68) and glides smoothly into the toll gate (y=230, scale 0.94).
  // 2. STOP: Car comes to a complete STOP at arriveT and idles while RFID scans & timer counts 0.00s -> 0.42s.
  // 3. BARRIER OPEN: Boom barrier swings up (0 deg -> -75 deg) at barrierT, light turns green.
  // 4. ZOOM OUT: Car starts accelerating at departT (after barrier is up) and zooms down past camera off-screen!

  const arriveT = at + 1.5;
  const departT = barrierT + 0.25;
  const exitT = departT + 1.35;

  let carY = 145;
  let carScale = 0.82;
  let carOpacity = 1;

  if (t < arriveT) {
    // 1. CAR COMES IN (smooth ease-out deceleration into a stop)
    const p = interpolate(t, [at, arriveT], [0, 1], {
      ...clamp,
      easing: (x) => 1 - Math.pow(1 - x, 3),
    });
    carY = interpolate(p, [0, 1], [40, 145]);
    carScale = interpolate(p, [0, 1], [0.60, 0.82]);
  } else if (t < departT) {
    // 2. CAR IS COMPLETELY STOPPED AT TOLL GATE (IDLING BEFORE CLOSED BARRIER)
    // Completely uncropped: whole car, full tires, and ground shadow are 100% visible
    carY = 145;
    carScale = 0.82;
    carOpacity = 1;
  } else {
    // 4. BARRIER OPEN -> CAR ACCELERATES & ZOOMS OUT PAST VIEWER
    const p = interpolate(t, [departT, exitT], [0, 1], {
      ...clamp,
      easing: (x) => x * x,
    });
    carY = interpolate(p, [0, 1], [145, 780]);
    carScale = interpolate(p, [0, 1], [0.82, 2.0]);
    carOpacity = interpolate(p, [0, 0.65, 1], [1, 1, 0], clamp);
  }

  // Engine vibration while stopped, road bounce while moving
  const isStopped = t >= arriveT && t < departT;
  const suspensionBounce = isStopped
    ? Math.sin(frame * 0.8) * 0.8
    : (t < exitT ? Math.sin(frame * 0.4) * 2.5 : 0);

  // Radar wave pulse from overhead RFID transceiver (active while scanning)
  const isScanning = t >= scanT && t < departT;
  const scanAge = Math.max(0, t - scanT);
  const waveCycle = (scanAge * 3) % 1;

  // Barrier lift spring physics: swings up at barrierT
  const isBarrierOpen = t >= barrierT;
  const barrierProgress = spring({
    frame: frame - Math.round(barrierT * fps),
    fps,
    config: { damping: 12, stiffness: 160 },
  });
  // Barrier pivots upwards diagonally: 0 deg (closed across lane) to -75 deg (raised)
  const barrierAngle = interpolate(barrierProgress, [0, 1], [0, -75]);

  // Digital stop-clock: 0.00s -> 0.42s (counts while car is stopped until barrier opens)
  const timerElapsed = interpolate(t, [arriveT, barrierT], [0, 0.42], clamp);
  const formattedTime = (isBarrierOpen ? 0.42 : timerElapsed).toFixed(2);

  return (
    <div
      style={{
        position: "relative",
        width: 840,
        height: 860,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      {/* OPEN STAGE HIGHWAY LANE & TOLL GATE (OPEN EDGES, ZERO BOX CAGE) */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: 700,
          overflow: "visible",
        }}
      >
        {/* Road Surface & Outward Perspective Lane (Bleeding freely off canvas, no vertical walls) */}
        <div
          style={{
            position: "absolute",
            left: -120,
            right: -120,
            top: 0,
            bottom: -40,
            background: "radial-gradient(ellipse 90% 85% at 50% 60%, #0F1D33 0%, #080E1A 65%, transparent 100%)",
            pointerEvents: "none",
          }}
        >
          {/* Angled Perspective Lane Markings (Spreading wider at bottom, no rectangle box) */}
          <svg
            width="100%"
            height="100%"
            style={{ position: "absolute", inset: 0 }}
            viewBox="0 0 1080 740"
            preserveAspectRatio="none"
          >
            {/* Left Lane Edge Line - angles outward */}
            <line x1="380" y1="20" x2="60" y2="720" stroke="rgba(255,255,255,0.18)" strokeWidth="3.5" />
            {/* Right Lane Edge Line - angles outward */}
            <line x1="700" y1="20" x2="1020" y2="720" stroke="rgba(255,255,255,0.18)" strokeWidth="3.5" />
          </svg>

          {/* Yellow Dashed Center Stripe in True Highway Perspective */}
          {[
            { y: 30, h: 25, w: 6, o: 0.35 },
            { y: 100, h: 40, w: 8, o: 0.5 },
            { y: 200, h: 55, w: 10, o: 0.7 },
            { y: 330, h: 75, w: 12, o: 0.85 },
            { y: 490, h: 100, w: 15, o: 0.95 },
          ].map((d, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: "50%",
                transform: "translateX(-50%)",
                top: d.y,
                width: d.w,
                height: d.h,
                borderRadius: 4,
                background: `rgba(251,191,36,${d.o})`,
                boxShadow: `0 0 12px rgba(251,191,36,${d.o * 0.5})`,
              }}
            />
          ))}
        </div>

        {/* TOLL PLAZA BOOTH CABIN (ON THE LEFT - EXACTLY LIKE REFERENCE IMAGE 4) */}
        <div
          style={{
            position: "absolute",
            left: -10,
            top: 70,
            width: 180,
            height: 380,
            zIndex: 6,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {/* Overhead RFID Antenna Transceiver Tower on Booth Roof */}
          <div
            style={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              marginBottom: -4,
              zIndex: 8,
            }}
          >
            {/* Antenna Mast */}
            <svg width="44" height="48" viewBox="0 0 44 48" fill="none">
              <line x1="22" y1="48" x2="22" y2="12" stroke="#22D3EE" strokeWidth="4" />
              <circle cx="22" cy="10" r="6" fill="#22D3EE" />
              {/* Antenna radiating wave rings */}
              <path d="M12 18 A14 14 0 0 1 32 18" stroke="#22D3EE" strokeWidth="2.5" strokeLinecap="round" opacity={0.6 + Math.sin(frame * 0.3) * 0.3} />
              <path d="M6 24 A22 22 0 0 1 38 24" stroke="#22D3EE" strokeWidth="2" strokeLinecap="round" opacity={0.4 + Math.sin(frame * 0.3 + 1) * 0.3} />
            </svg>
          </div>

          {/* Booth Roof Canopy with FASTag Logo Badge */}
          <div
            style={{
              width: 180,
              height: 34,
              borderRadius: "6px 6px 2px 2px",
              background: "#1E293B",
              border: "1.5px solid #38BDF8",
              boxShadow: "0 4px 18px rgba(0,0,0,0.6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "2px 8px",
            }}
          >
            <Img
              src={staticFile("fastag-toll-system/art/fastag_logo.png")}
              style={{ height: 22, width: "auto", objectFit: "contain" }}
            />
          </div>

          {/* Booth Cabin Body */}
          <div
            style={{
              width: 150,
              height: 280,
              background: "linear-gradient(180deg, #1E293B 0%, #0F172A 100%)",
              border: "2px solid #334155",
              borderRadius: "0 0 8px 8px",
              boxShadow: "10px 15px 30px rgba(0,0,0,0.7)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              padding: 12,
              position: "relative",
            }}
          >
            {/* Toll Operator Window */}
            <div
              style={{
                width: "100%",
                height: 90,
                background: "linear-gradient(135deg, rgba(56,189,248,0.25) 0%, rgba(15,23,42,0.8) 100%)",
                border: "2px solid rgba(56,189,248,0.4)",
                borderRadius: 4,
                boxShadow: "inset 0 0 15px rgba(56,189,248,0.3)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <span style={{ fontFamily: T.mono, fontSize: 11, color: "#38BDF8", fontWeight: 800 }}>LANE 04</span>
            </div>

            {/* Lane Status Indicator Light */}
            <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 8 }}>
              <div
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: "50%",
                  background: isBarrierOpen ? "#4ADE80" : "#F43F5E",
                  boxShadow: `0 0 16px ${isBarrierOpen ? "#4ADE80" : "#F43F5E"}`,
                }}
              />
              <span style={{ fontFamily: T.font, fontSize: 12, fontWeight: 800, color: isBarrierOpen ? "#4ADE80" : "#F43F5E" }}>
                {isBarrierOpen ? "OPEN" : "STOP"}
              </span>
            </div>

            {/* Boom Barrier Pivot Base */}
            <div
              style={{
                position: "absolute",
                bottom: 20,
                right: -24,
                width: 44,
                height: 90,
                background: "#334155",
                border: "2px solid #64748B",
                borderRadius: 6,
                zIndex: 10,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: "50%",
                  background: isBarrierOpen ? "#4ADE80" : "#EF4444",
                  boxShadow: `0 0 12px ${isBarrierOpen ? "#4ADE80" : "#EF4444"}`,
                }}
              />
            </div>
          </div>
        </div>

        {/* DIAGONAL BOOM BARRIER ARM (EXTENDING FROM TOLL BOOTH ACROSS ROAD) */}
        <div
          style={{
            position: "absolute",
            left: 170,
            top: 360,
            zIndex: 7,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              width: 540,
              height: 22,
              background: "repeating-linear-gradient(45deg, #EF4444, #EF4444 26px, #FFFFFF 26px, #FFFFFF 52px)",
              borderRadius: 4,
              transformOrigin: "left center",
              transform: `rotate(${barrierAngle}deg)`,
              boxShadow: "0 8px 30px rgba(0,0,0,0.85)",
              border: "1.5px solid rgba(0,0,0,0.6)",
              transition: "transform 0.08s ease-out",
            }}
          />
        </div>

        {/* CONCENTRIC RADIO WAVE ARCS (BETWEEN OVERHEAD SCANNER & WINDSHIELD FASTAG) */}
        {isScanning && (
          <div
            style={{
              position: "absolute",
              left: 140,
              top: 100,
              width: 480,
              height: 320,
              zIndex: 5,
              pointerEvents: "none",
            }}
          >
            {[0, 1, 2].map((idx) => {
              const waveProgress = (waveCycle + idx * 0.33) % 1;
              const waveOpacity = interpolate(waveProgress, [0, 0.4, 1], [0.1, 0.8, 0], clamp);
              const waveRadius = interpolate(waveProgress, [0, 1], [40, 260]);
              return (
                <svg
                  key={idx}
                  width="480"
                  height="320"
                  viewBox="0 0 480 320"
                  style={{ position: "absolute", inset: 0 }}
                >
                  <path
                    d={`M ${40 + waveRadius * 0.3} ${20 + waveRadius * 0.8} Q ${180 + waveRadius * 0.5} ${waveRadius * 1.1} ${300 + waveRadius * 0.6} ${20 + waveRadius * 0.9}`}
                    fill="none"
                    stroke="#22D3EE"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    opacity={waveOpacity}
                    style={{ filter: "drop-shadow(0 0 10px #22D3EE)" }}
                  />
                </svg>
              );
            })}
          </div>
        )}

        {/* FRONT-FACING WHITE SUV (HEAD-ON VIEW MATCHING REFERENCE IMAGE 4) */}
        {carOpacity > 0.01 && (
          <div
            style={{
              position: "absolute",
              left: "54%",
              top: carY + suspensionBounce,
              transform: `translateX(-50%) scale(${carScale})`,
              zIndex: t >= departT ? 8 : 4,
              opacity: carOpacity,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              filter: "drop-shadow(0 30px 45px rgba(0,0,0,0.95))",
              pointerEvents: "none",
            }}
          >
            {/* Windshield FASTag Target Ring with Backscatter Wave Arcs */}
            {isScanning && t < departT && (
              <div
                style={{
                  position: "absolute",
                  top: "13%",
                  left: "50%",
                  transform: "translateX(-50%)",
                  zIndex: 8,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                }}
              >
                {/* Radio wave arcs emitting upward from windshield tag */}
                <svg width="100" height="40" viewBox="0 0 100 40" style={{ marginBottom: 4 }}>
                  <path d="M 20 30 Q 50 10 80 30" fill="none" stroke="#FBBC05" strokeWidth="3" strokeLinecap="round" opacity={0.8} />
                  <path d="M 32 36 Q 50 22 68 36" fill="none" stroke="#FBBC05" strokeWidth="2.5" strokeLinecap="round" opacity={0.6} />
                </svg>

                {/* Pulsing Target Highlight on FASTag Sticker */}
                <div
                  style={{
                    width: 38,
                    height: 20,
                    borderRadius: 4,
                    border: "2px solid #FBBC05",
                    boxShadow: "0 0 18px #FBBC05, inset 0 0 8px #FBBC05",
                    background: "rgba(251,188,5,0.4)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <span style={{ fontSize: 9, fontWeight: 900, color: "#FFFFFF", fontFamily: T.mono }}>TAG</span>
                </div>
              </div>
            )}

            {/* Head-On Front SUV Cutout Asset */}
            <Img
              src={staticFile("fastag-toll-system/art/white_suv_front.png")}
              style={{
                width: 580,
                height: "auto",
                objectFit: "contain",
              }}
            />
          </div>
        )}

        {/* FLOATING STOPWATCH LATENCY COUNTER (AIRY, NO CARD BOX) */}
        <div
          style={{
            position: "absolute",
            top: 75,
            right: 10,
            zIndex: 7,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
          }}
        >
          <span style={{ fontFamily: T.mono, fontSize: 13, fontWeight: 700, color: "#94A3B8", letterSpacing: 1.5 }}>
            BARRIER LATENCY
          </span>
          <span
            style={{
              fontFamily: T.font,
              fontSize: 64,
              fontWeight: 900,
              color: isBarrierOpen ? "#4ADE80" : "#22D3EE",
              textShadow: isBarrierOpen ? "0 0 25px rgba(74,222,128,0.9)" : "0 0 25px rgba(34,211,238,0.9)",
              lineHeight: 1,
            }}
          >
            {formattedTime}s
          </span>
        </div>
      </div>

      {/* BOTTOM TAKEAWAY: CLEAN FLOATING BANNER (BORDERLESS, NO RECTANGLES) */}
      <div
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "16px 20px",
          background: "linear-gradient(90deg, transparent, rgba(15,23,42,0.4), transparent)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 24 }}>⚡</span>
          <span style={{ fontFamily: T.font, fontSize: 22, fontWeight: 800, color: "#F8FAFC" }}>
            SPEED OVER BANK CALLS
          </span>
        </div>
        <div
          style={{
            padding: "6px 16px",
            borderRadius: 999,
            background: "rgba(34,211,238,0.15)",
            border: "1px solid #22D3EE",
            color: "#22D3EE",
            fontFamily: T.mono,
            fontSize: 14,
            fontWeight: 800,
          }}
        >
          0.42s HIGHWAY FLOW
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 2. FASTAG CUTAWAY (Scene 2: Authentic Example Card, Official Logo & Full Labeling)
// =========================================================================
export const FastagCutaway: React.FC<{
  at: number;
  starts: number[];
  pulseAt?: ArchTime;
  backscatterAt?: ArchTime;
  height?: number;
}> = ({ at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Synchronized beats with voice sentences:
  // s0: "FASTag sticker ke andar koi BATTERY nahi hoti." -> Card in, NO BATTERY callout highlighted
  // s1: "Overhead scanner ki radio waves se tag ko wireless power milti hai," -> Dipole Antenna + Induction waves illuminate!
  // s2: "aur wo apna unique code hawa mein wapas reflect kar deta hai." -> Silicon Microchip + TID reflection pill pops in!
  const s0 = starts?.[0] ?? at;
  const s1 = starts?.[1] ?? at + 1.8;
  const s2 = starts?.[2] ?? at + 3.8;

  const cardSp = spring({ frame: frame - Math.round(s0 * fps), fps, config: { damping: 12, stiffness: 140 } });
  const antennaSp = spring({ frame: frame - Math.round(s1 * fps), fps, config: { damping: 12, stiffness: 150 } });
  const tidSp = spring({ frame: frame - Math.round(s2 * fps), fps, config: { damping: 11, stiffness: 160 } });

  const isAntennaActive = t >= s1;
  const isTidActive = t >= s2;
  const pulse = Math.sin(frame * 0.25) * 0.5 + 0.5;

  return (
    <div
      style={{
        position: "relative",
        width: 840,
        height: 860,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      {/* CARD BREAKDOWN & LABELING STAGE (OPEN STAGE, NO ENCLOSING CARD CAGE) */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: 690,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          opacity: cardSp,
          transform: `scale(${0.92 + 0.08 * cardSp})`,
        }}
      >
        {/* Subtle Ambient Radial Induction Glow (Intensifies when radio waves power it at s1) */}
        <div
          style={{
            position: "absolute",
            width: 700,
            height: 480,
            borderRadius: "50%",
            background: isAntennaActive
              ? `radial-gradient(circle, rgba(251,188,5,${0.35 + pulse * 0.2}) 0%, rgba(34,211,238,0.2) 45%, transparent 70%)`
              : "radial-gradient(circle, rgba(34,211,238,0.12) 0%, transparent 60%)",
            filter: "blur(50px)",
            pointerEvents: "none",
            transition: "background 0.3s ease",
          }}
        />

        {/* ----------------- CALLOUT LABELS (MATCHING REFERENCE IMAGE 1) ----------------- */}
        {/* Top-Left Callout: FASTag Trademark */}
        <div
          style={{
            position: "absolute",
            top: 24,
            left: 20,
            zIndex: 6,
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "8px 16px",
            borderRadius: 999,
            background: "rgba(15,23,42,0.92)",
            border: "1.5px solid #FB923C",
            boxShadow: "0 0 16px rgba(251,146,60,0.35)",
            opacity: cardSp,
          }}
        >
          <span style={{ fontSize: 16 }}>🏷️</span>
          <span style={{ fontFamily: T.mono, fontSize: 13, fontWeight: 800, color: "#FB923C" }}>
            FASTAG TRADEMARK
          </span>
        </div>

        {/* Top-Right Callout: Encrypted QR Code */}
        <div
          style={{
            position: "absolute",
            top: 24,
            right: 20,
            zIndex: 6,
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "8px 16px",
            borderRadius: 999,
            background: "rgba(15,23,42,0.92)",
            border: "1.5px solid #38BDF8",
            boxShadow: "0 0 16px rgba(56,189,248,0.35)",
            opacity: cardSp,
          }}
        >
          <span style={{ fontSize: 16 }}>🏁</span>
          <span style={{ fontFamily: T.mono, fontSize: 13, fontWeight: 800, color: "#38BDF8" }}>
            ENCRYPTED QR & BARCODE
          </span>
        </div>

        {/* ----------------- AUTHENTIC EXAMPLE FASTAG CARD ----------------- */}
        <div
          style={{
            position: "relative",
            width: 720,
            height: 380,
            background: "#FFFFFF",
            borderRadius: 16,
            boxShadow: "0 25px 60px rgba(0,0,0,0.95), 0 0 40px rgba(34,211,238,0.25)",
            zIndex: 3,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "16px 24px",
            overflow: "hidden",
            border: "2px solid rgba(255,255,255,0.4)",
          }}
        >
          {/* Top Blue Arrow Border */}
          <div
            style={{
              width: "100%",
              height: 12,
              background: "#1E3A8A",
              clipPath: "polygon(0% 0%, 96% 0%, 100% 50%, 96% 100%, 0% 100%)",
            }}
          />

          {/* Upper Row: Class 4 Circle Badge & Official FASTag Logo */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: 4,
            }}
          >
            {/* Tag Class 4 Circle */}
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: "50%",
                border: "3.5px solid #1E3A8A",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: T.font,
                fontSize: 26,
                fontWeight: 900,
                color: "#1E3A8A",
              }}
            >
              4
            </div>

            {/* Official FASTag Logo */}
            <div style={{ flex: 1, display: "flex", justifyContent: "center" }}>
              <Img
                src={staticFile("fastag-toll-system/art/fastag_logo.png")}
                style={{ height: 68, width: "auto", objectFit: "contain" }}
              />
            </div>

            {/* Spacer for symmetry */}
            <div style={{ width: 48 }} />
          </div>

          {/* Middle Band: Bank Partner + Customer Care + Barcode */}
          <div
            style={{
              width: "100%",
              height: 105,
              background: "#312E81",
              borderRadius: 8,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 20px",
              boxShadow: "inset 0 2px 8px rgba(0,0,0,0.3)",
            }}
          >
            {/* Bank Partner Badge */}
            <div
              style={{
                background: "#FFFFFF",
                borderRadius: 6,
                padding: "8px 14px",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <div
                style={{
                  width: 22,
                  height: 22,
                  background: "#1E3A8A",
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 2,
                  padding: 2,
                }}
              >
                <div style={{ background: "#EF4444" }} />
                <div style={{ background: "#FFFFFF" }} />
                <div style={{ background: "#FFFFFF" }} />
                <div style={{ background: "#1E3A8A" }} />
              </div>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontFamily: T.font, fontSize: 13, fontWeight: 900, color: "#1E3A8A", lineHeight: 1 }}>
                  HDFC BANK
                </span>
                <span style={{ fontFamily: T.font, fontSize: 8, color: "#64748B", fontWeight: 700 }}>
                  We understand your world
                </span>
              </div>
            </div>

            {/* Customer Care info */}
            <div style={{ textAlign: "center" }}>
              <div style={{ fontFamily: T.font, fontSize: 11, color: "#E0E7FF", fontWeight: 700 }}>
                Customer Care
              </div>
              <div style={{ fontFamily: T.mono, fontSize: 16, color: "#FFFFFF", fontWeight: 900, letterSpacing: 1 }}>
                1800 120 1243
              </div>
            </div>

            {/* Barcode & Number */}
            <div
              style={{
                background: "#FFFFFF",
                borderRadius: 6,
                padding: "6px 12px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <div style={{ display: "flex", gap: 3, height: 32, alignItems: "flex-end" }}>
                {[3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 2, 4, 1, 2, 3, 1].map((w, i) => (
                  <div key={i} style={{ width: w, height: "100%", background: "#0F172A" }} />
                ))}
              </div>
              <span style={{ fontFamily: T.mono, fontSize: 10, color: "#0F172A", fontWeight: 800, marginTop: 3 }}>
                607318-001-0874275
              </span>
            </div>
          </div>

          {/* Lower Section: RFID Dipole Antenna Strip & Microchip Cutaway Glow */}
          <div
            style={{
              position: "relative",
              width: "100%",
              height: 70,
              background: isAntennaActive ? "rgba(251,191,36,0.12)" : "#F1F5F9",
              borderRadius: 6,
              border: `1.5px dashed ${isAntennaActive ? "#D97706" : "#94A3B8"}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 20px",
              overflow: "hidden",
              transition: "all 0.3s ease",
            }}
          >
            {/* Metallic Copper Antenna Traces running horizontally (Lights up at s1) */}
            <svg
              width="100%"
              height="100%"
              style={{ position: "absolute", inset: 0, opacity: isAntennaActive ? 1 : 0.4 }}
              viewBox="0 0 670 70"
            >
              {/* Left dipole wing */}
              <path
                d="M 20 35 L 260 35 L 260 20 L 280 20 L 280 50 L 260 50 L 260 35"
                fill="none"
                stroke={isAntennaActive ? "#F59E0B" : "#D97706"}
                strokeWidth={isAntennaActive ? 7 : 5}
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ filter: isAntennaActive ? "drop-shadow(0 0 8px #F59E0B)" : undefined }}
              />
              {/* Right dipole wing */}
              <path
                d="M 650 35 L 410 35 L 410 20 L 390 20 L 390 50 L 410 50 L 410 35"
                fill="none"
                stroke={isAntennaActive ? "#F59E0B" : "#D97706"}
                strokeWidth={isAntennaActive ? 7 : 5}
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ filter: isAntennaActive ? "drop-shadow(0 0 8px #F59E0B)" : undefined }}
              />
            </svg>

            {/* Central Microchip (Glows with induction pulse when s2 is reached) */}
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                transform: `translate(-50%, -50%) scale(${isTidActive ? 1.05 + pulse * 0.08 : 1})`,
                width: 52,
                height: 52,
                borderRadius: 8,
                background: "#0F172A",
                border: `2.5px solid ${isTidActive ? "#FBBC05" : "#64748B"}`,
                boxShadow: isTidActive ? `0 0 ${25 + pulse * 20}px #FBBC05` : "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 4,
                transition: "all 0.3s ease",
              }}
            >
              <div style={{ width: 18, height: 18, background: isTidActive ? "#FBBC05" : "#64748B", borderRadius: 3 }} />
            </div>

            <span style={{ fontFamily: T.mono, fontSize: 11, color: isAntennaActive ? "#D97706" : "#64748B", fontWeight: 800, zIndex: 3 }}>
              ETCHED ANTENNA (865 MHz)
            </span>
            <span style={{ fontFamily: T.mono, fontSize: 11, color: isAntennaActive ? "#F59E0B" : "#94A3B8", fontWeight: 900, zIndex: 3 }}>
              {isAntennaActive ? "⚡ WIRELESS INDUCTION POWER" : "PASSIVE (NO BATTERY)"}
            </span>
          </div>

          {/* Bottom Authority Logos: NHAI · NPCI · IHMCL */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "0 10px",
            }}
          >
            <span style={{ fontFamily: T.font, fontSize: 12, fontWeight: 900, color: "#1E3A8A" }}>
              NHAI · MoRTH
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Img src={staticFile("logos/npci.svg")} style={{ height: 18, width: "auto" }} />
            </div>
            <span style={{ fontFamily: T.font, fontSize: 12, fontWeight: 900, color: "#1E3A8A" }}>
              IHMCL NETC
            </span>
          </div>

          {/* Bottom Blue Arrow Border */}
          <div
            style={{
              width: "100%",
              height: 12,
              background: "#1E3A8A",
              clipPath: "polygon(4% 0%, 100% 0%, 100% 100%, 4% 100%, 0% 50%)",
            }}
          />
        </div>

        {/* ----------------- LOWER CALLOUT LABELS ----------------- */}
        <div
          style={{
            width: "100%",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: 24,
            padding: "0 20px",
            zIndex: 6,
          }}
        >
          {/* Tag Class 4 Callout */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "8px 16px",
              borderRadius: 999,
              background: "rgba(15,23,42,0.92)",
              border: "1.5px solid #818CF8",
              boxShadow: "0 0 16px rgba(129,140,248,0.35)",
              opacity: cardSp,
            }}
          >
            <span style={{ fontSize: 16 }}>🚗</span>
            <span style={{ fontFamily: T.mono, fontSize: 13, fontWeight: 800, color: "#818CF8" }}>
              TAG CLASS 4 (CAR / SUV)
            </span>
          </div>

          {/* Antenna / Induction Callout (Highlights prominently at s1) */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "8px 16px",
              borderRadius: 999,
              background: isAntennaActive ? "rgba(34,211,238,0.2)" : "rgba(15,23,42,0.92)",
              border: `1.5px solid ${isAntennaActive ? "#22D3EE" : "#64748B"}`,
              boxShadow: isAntennaActive ? "0 0 20px rgba(34,211,238,0.5)" : "none",
              opacity: antennaSp,
              transform: `scale(${0.9 + 0.1 * antennaSp})`,
              transition: "all 0.3s ease",
            }}
          >
            <span style={{ fontSize: 16 }}>📡</span>
            <span style={{ fontFamily: T.mono, fontSize: 13, fontWeight: 800, color: isAntennaActive ? "#22D3EE" : "#94A3B8" }}>
              COPPER DIPOLE ANTENNA
            </span>
          </div>
        </div>

        {/* Floating TID Reflection Pill (Pops in dynamically at s2 when tag code reflects) */}
        <div
          style={{
            marginTop: 18,
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "10px 28px",
            borderRadius: 999,
            background: "rgba(15,23,42,0.95)",
            border: `1.5px solid ${isTidActive ? "#FBBC05" : "#64748B"}`,
            boxShadow: isTidActive ? "0 0 28px rgba(251,188,5,0.6)" : "none",
            zIndex: 6,
            opacity: tidSp,
            transform: `scale(${0.85 + 0.15 * tidSp})`,
            transition: "all 0.3s ease",
          }}
        >
          <div style={{ width: 12, height: 12, borderRadius: 999, background: isTidActive ? "#FBBC05" : "#64748B", boxShadow: isTidActive ? "0 0 12px #FBBC05" : "none" }} />
          <span style={{ fontFamily: T.mono, fontSize: 15, fontWeight: 700, color: "#F8FAFC" }}>
            TID: <span style={{ color: isTidActive ? "#FBBC05" : "#94A3B8" }}>E200 3412 0138 FC00 0CCC F6E8</span>
          </span>
        </div>
      </div>

      {/* BOTTOM TAKEAWAY BANNER */}
      <div
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "16px 20px",
          background: "linear-gradient(90deg, transparent, rgba(15,23,42,0.4), transparent)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 24 }}>⚡</span>
          <span style={{ fontFamily: T.font, fontSize: 22, fontWeight: 800, color: "#FBBC05" }}>
            PASSIVE RFID · ZERO BATTERY
          </span>
        </div>
        <div
          style={{
            padding: "6px 16px",
            borderRadius: 999,
            background: "rgba(251,188,5,0.15)",
            border: "1px solid #FBBC05",
            color: "#FBBC05",
            fontFamily: T.mono,
            fontSize: 14,
            fontWeight: 800,
          }}
        >
          865 MHz INDUCTION
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 3. FASTAG EDGE CACHE (Scene 3: Open Arena Comparison, Dynamically Synchronized)
// =========================================================================
export const FastagEdgeCache: React.FC<{
  at: number;
  starts: number[];
  checkAt?: ArchTime;
  allowAt?: ArchTime;
  height?: number;
}> = ({ at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Synchronized beats with voice sentences:
  // s0: "Toll booth tumhare BANK ko phone nahi karta!" -> Left column (Cloud Bank 3.0s Timeout ❌) activates & spins
  // s1: "Plaza server pe LOCAL cache hoti." -> Right column (Local Hotlist <50ms ✅) springs in with green check
  // s2: "Tag blacklist mein nahi, gate OPEN!" -> Terminal lookup for Kabir's SUV checks & confirms ALLOW GATE ⚡
  const s0 = starts?.[0] ?? at;
  const s1 = starts?.[1] ?? at + 2.0;
  const s2 = starts?.[2] ?? at + 4.2;

  const cloudSp = spring({ frame: frame - Math.round(s0 * fps), fps, config: { damping: 12, stiffness: 140 } });
  const localSp = spring({ frame: frame - Math.round(s1 * fps), fps, config: { damping: 12, stiffness: 140 } });
  const terminalSp = spring({ frame: frame - Math.round(s2 * fps), fps, config: { damping: 11, stiffness: 150 } });

  const isLocalActive = t >= s1;
  const isTerminalActive = t >= s2;

  return (
    <div
      style={{
        position: "relative",
        width: 840,
        height: 860,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      {/* OPEN ARENA COMPARISON */}
      <div style={{ display: "flex", flexDirection: "column", gap: 32, padding: "20px 0" }}>
        {/* Duel Row */}
        <div style={{ display: "flex", gap: 28, width: "100%" }}>
          {/* Cloud Bank Call (Active at s0) */}
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 16,
              padding: "24px",
              background: "radial-gradient(circle at 50% 50%, rgba(244,63,94,0.15), transparent 70%)",
              opacity: cloudSp,
              transform: `scale(${0.92 + 0.08 * cloudSp})`,
            }}
          >
            <span style={{ fontFamily: T.label, fontSize: 16, color: "#F43F5E", fontWeight: 800, letterSpacing: 2 }}>
              THE MYTH: CLOUD BANK CALL
            </span>

            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: "50%",
                border: "4px solid rgba(244,63,94,0.2)",
                borderTopColor: "#F43F5E",
                transform: `rotate(${frame * 12}deg)`,
              }}
            />

            <span style={{ fontFamily: T.font, fontSize: 32, fontWeight: 900, color: "#F43F5E" }}>
              3.0s TIMEOUT
            </span>
            <span style={{ fontFamily: T.mono, fontSize: 15, color: "#FDA4AF" }}>
              Causes Highway Gridlock ❌
            </span>
          </div>

          <div style={{ width: 1, background: "rgba(255,255,255,0.12)" }} />

          {/* Local Hotlist Cache (Springs in prominently at s1) */}
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 16,
              padding: "24px",
              background: isLocalActive
                ? "radial-gradient(circle at 50% 50%, rgba(74,222,128,0.2), transparent 70%)"
                : "radial-gradient(circle at 50% 50%, rgba(255,255,255,0.05), transparent 70%)",
              opacity: localSp,
              transform: `scale(${0.92 + 0.08 * localSp})`,
              transition: "all 0.3s ease",
            }}
          >
            <span style={{ fontFamily: T.label, fontSize: 16, color: isLocalActive ? "#4ADE80" : "#94A3B8", fontWeight: 800, letterSpacing: 2 }}>
              THE REALITY: LOCAL HOTLIST
            </span>

            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: "50%",
                background: isLocalActive ? "#4ADE80" : "#334155",
                boxShadow: isLocalActive ? "0 0 30px #4ADE80" : "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 34,
                color: "#0F172A",
                fontWeight: 900,
                transition: "all 0.3s ease",
              }}
            >
              ✓
            </div>

            <span style={{ fontFamily: T.font, fontSize: 32, fontWeight: 900, color: isLocalActive ? "#4ADE80" : "#64748B" }}>
              &lt; 50ms IN-MEMORY
            </span>
            <span style={{ fontFamily: T.mono, fontSize: 15, color: isLocalActive ? "#86EFAC" : "#94A3B8" }}>
              Gate Opens Instantly ✅
            </span>
          </div>
        </div>

        {/* Live Blacklist Check Terminal (Reveals at s2 when tag is checked & cleared) */}
        <div
          style={{
            width: "100%",
            padding: "20px 28px",
            borderRadius: 16,
            background: "rgba(15,23,42,0.9)",
            border: `1.5px solid ${isTerminalActive ? "#4ADE80" : "rgba(255,255,255,0.15)"}`,
            boxShadow: isTerminalActive ? "0 0 30px rgba(74,222,128,0.3)" : "none",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            opacity: terminalSp,
            transform: `scale(${0.92 + 0.08 * terminalSp})`,
            transition: "border 0.3s ease, box-shadow 0.3s ease",
          }}
        >
          <div>
            <div style={{ fontFamily: T.font, fontSize: 20, fontWeight: 800, color: "#F8FAFC" }}>
              KABIR'S SUV (UP-14-EA-1995)
            </div>
            <div style={{ fontFamily: T.mono, fontSize: 14, color: isTerminalActive ? "#86EFAC" : "#94A3B8", marginTop: 4 }}>
              Tag 3416-89A0 checked against downloaded blacklist → {isTerminalActive ? "NOT FOUND (CLEAN)" : "WAITING"}
            </div>
          </div>
          <span style={{ fontFamily: T.mono, fontSize: 18, color: isTerminalActive ? "#4ADE80" : "#64748B", fontWeight: 900 }}>
            {isTerminalActive ? "ALLOW GATE ⚡" : "STANDBY"}
          </span>
        </div>
      </div>

      {/* BOTTOM TAKEAWAY */}
      <div
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "16px 20px",
          background: "linear-gradient(90deg, transparent, rgba(15,23,42,0.4), transparent)",
        }}
      >
        <span style={{ fontFamily: T.font, fontSize: 22, fontWeight: 800, color: "#4ADE80" }}>
          OFFLINE-FIRST EDGE CACHING
        </span>
        <span style={{ fontFamily: T.mono, fontSize: 14, color: "#94A3B8" }}>
          Toll plaza doesn't wait for banks!
        </span>
      </div>
    </div>
  );
};

// =========================================================================
// 4. FASTAG NETC PIPELINE (Scene 4: Borderless Flowing Network, Step-by-Step)
// =========================================================================
export const FastagNetcPipeline: React.FC<{
  at: number;
  starts: number[];
  stepAt?: ArchTime;
  height?: number;
}> = ({ at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Synchronized beats with voice sentences:
  // s0: "Gaadi nikalne ke BAAD asli settlement!" -> Node 1 (Lane Controller buffers locally) active
  // s1: "Lane server sends to Netc SWITCH." -> Node 2 (Acquirer) + Node 3 (NPCI NETC Switch) active with moving packet
  // s2: "Issuing bank se paisa DEDUCT hota." -> Node 4 (Issuing Bank) active: ₹85.00 deducted from balance!
  const s0 = starts?.[0] ?? at;
  const s1 = starts?.[1] ?? at + 2.0;
  const s2 = starts?.[2] ?? at + 4.2;

  const node1Sp = spring({ frame: frame - Math.round(s0 * fps), fps, config: { damping: 12, stiffness: 140 } });
  const node23Sp = spring({ frame: frame - Math.round(s1 * fps), fps, config: { damping: 12, stiffness: 140 } });
  const node4Sp = spring({ frame: frame - Math.round(s2 * fps), fps, config: { damping: 11, stiffness: 150 } });

  const isStep23Active = t >= s1;
  const isStep4Active = t >= s2;

  return (
    <div
      style={{
        position: "relative",
        width: 840,
        height: 860,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 20, padding: "20px 0" }}>
        {[
          { title: "1. TOLL LANE CONTROLLER", desc: "Buffers transaction locally & triggers boom barrier", color: "#22D3EE", sp: node1Sp, active: true },
          { title: "2. ACQUIRER BANK", desc: "Plaza bank batches transactions every few minutes", color: "#3B82F6", sp: node23Sp, active: isStep23Active },
          { title: "3. NPCI NETC SWITCH", desc: "Central national clearing hub routes to user wallet", color: "#FBBC05", sp: node23Sp, active: isStep23Active },
          { title: "4. ISSUING BANK / WALLET", desc: isStep4Active ? "Debited ₹85.00 from user balance in background ✅" : "Debits ₹85.00 from user balance in the background", color: "#4ADE80", sp: node4Sp, active: isStep4Active },
        ].map((node) => (
          <div
            key={node.title}
            style={{
              padding: "18px 24px",
              borderLeft: `4px solid ${node.active ? node.color : "#475569"}`,
              background: node.active
                ? "linear-gradient(90deg, rgba(15,23,42,0.9) 0%, transparent 100%)"
                : "linear-gradient(90deg, rgba(15,23,42,0.4) 0%, transparent 100%)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              opacity: node.sp,
              transform: `scale(${0.94 + 0.06 * node.sp})`,
              boxShadow: node.active ? `0 0 20px ${node.color}22` : "none",
              transition: "all 0.3s ease",
            }}
          >
            <div>
              <div style={{ fontFamily: T.font, fontSize: 21, fontWeight: 800, color: node.active ? "#F8FAFC" : "#64748B" }}>
                {node.title}
              </div>
              <div style={{ fontFamily: T.mono, fontSize: 14, color: node.active ? "#94A3B8" : "#475569", marginTop: 4 }}>
                {node.desc}
              </div>
            </div>
            <span
              style={{
                fontFamily: T.mono,
                fontSize: 13,
                fontWeight: 800,
                color: node.active ? node.color : "#475569",
                padding: "4px 10px",
                borderRadius: 999,
                background: node.active ? `${node.color}18` : "transparent",
                border: `1px solid ${node.active ? node.color : "#334155"}`,
              }}
            >
              {node.active ? "ACTIVE" : "STANDBY"}
            </span>
          </div>
        ))}
      </div>

      {/* BOTTOM TAKEAWAY */}
      <div
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "16px 20px",
          background: "linear-gradient(90deg, transparent, rgba(15,23,42,0.4), transparent)",
        }}
      >
        <span style={{ fontFamily: T.font, fontSize: 22, fontWeight: 800, color: "#38BDF8" }}>
          DEFERRED BATCH SETTLEMENT
        </span>
        <span style={{ fontFamily: T.mono, fontSize: 14, color: "#94A3B8" }}>
          Non-blocking highway transactions
        </span>
      </div>
    </div>
  );
};

// =========================================================================
// 5. FASTAG SMS HERO (Scene 5: Full-Width Expressway Plate, Dynamic SMS Alert)
// =========================================================================
export const FastagSmsHero: React.FC<{
  at: number;
  starts: number[];
  smsAt?: ArchTime;
  height?: number;
}> = ({ at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Synchronized beats with voice sentences:
  // s0: "Isliye Sms toll se AAGE jaakar aata." -> SMS Notification slides in with ding!
  // s1: "Optimistic architecture: SPEED over sync locks." -> Optimistic architecture badge highlights!
  // s2: "Agar balance negative? Next toll BLACKLIST!" -> Alert flips to warning: "NEGATIVE BALANCE → TAG AUTO-BLACKLISTED ⛔"!
  const s0 = starts?.[0] ?? at;
  const s1 = starts?.[1] ?? at + 2.0;
  const s2 = starts?.[2] ?? at + 4.5;

  const smsSp = spring({ frame: frame - Math.round((s0 + 0.3) * fps), fps, config: { damping: 11, stiffness: 140 } });
  const warningSp = spring({ frame: frame - Math.round(s2 * fps), fps, config: { damping: 11, stiffness: 150 } });

  const isWarningActive = t >= s2;

  return (
    <div
      style={{
        position: "relative",
        width: 840,
        height: 860,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      {/* HIGHWAY PERSPECTIVE PLATE (BLEEDING HORIZONTALLY) */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: 680,
          overflow: "visible",
        }}
      >
        {/* Full Highway Road Plate */}
        <div
          style={{
            position: "absolute",
            left: -80,
            right: -80,
            top: 0,
            bottom: 0,
            overflow: "hidden",
            borderRadius: 20,
            boxShadow: "0 20px 40px rgba(0,0,0,0.8)",
          }}
        >
          <Img
            src={staticFile("fastag-toll-system/art/highway_plate.png")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: "brightness(0.7) contrast(1.1)",
            }}
          />
        </div>

        {/* Floating Speedometer Badge */}
        <div
          style={{
            position: "absolute",
            top: 24,
            left: 0,
            padding: "8px 20px",
            borderRadius: 999,
            background: "rgba(2,6,23,0.85)",
            border: "1px solid rgba(255,255,255,0.2)",
            display: "flex",
            alignItems: "center",
            gap: 10,
            zIndex: 3,
          }}
        >
          <div style={{ width: 10, height: 10, borderRadius: 999, background: "#4ADE80", boxShadow: "0 0 8px #4ADE80" }} />
          <span style={{ fontFamily: T.mono, fontSize: 15, fontWeight: 700, color: "#F8FAFC" }}>
            SPEED: 95 KM/H · YAMUNA EXPRESSWAY
          </span>
        </div>

        {/* AUTHENTIC SMARTPHONE PUSH NOTIFICATION (FLOATING OPENLY, SLIDES IN AT s0) */}
        <div
          style={{
            position: "absolute",
            bottom: 50,
            left: "50%",
            transform: `translateX(-50%) translateY(${(1 - smsSp) * 40}px)`,
            width: 760,
            borderRadius: 20,
            background: "rgba(15,23,42,0.96)",
            backdropFilter: "blur(20px)",
            border: `2px solid ${isWarningActive ? "#EF4444" : "#F59E0B"}`,
            boxShadow: isWarningActive
              ? "0 15px 50px rgba(0,0,0,0.9), 0 0 40px rgba(239,68,68,0.5)"
              : "0 15px 50px rgba(0,0,0,0.9), 0 0 35px rgba(245,158,11,0.35)",
            padding: "20px 24px",
            display: "flex",
            flexDirection: "column",
            gap: 10,
            opacity: smsSp,
            zIndex: 4,
            transition: "border 0.3s ease, box-shadow 0.3s ease",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 20 }}>{isWarningActive ? "⚠️" : "💬"}</span>
              <span style={{ fontFamily: T.font, fontSize: 17, fontWeight: 800, color: "#F8FAFC" }}>
                {isWarningActive ? "SECURITY EXCEPTION · NETC SWITCH" : "MESSAGES · +25 SECONDS LATER"}
              </span>
            </div>
            <span style={{ fontFamily: T.mono, fontSize: 13, color: isWarningActive ? "#EF4444" : "#F59E0B", fontWeight: 700 }}>
              {isWarningActive ? "AUTO-BLACKLIST TRIGGER" : "BANK SMS ALERT"}
            </span>
          </div>

          <div
            style={{
              padding: "12px 18px",
              borderRadius: 12,
              background: isWarningActive ? "rgba(239,68,68,0.15)" : "rgba(245,158,11,0.12)",
              border: `1px solid ${isWarningActive ? "rgba(239,68,68,0.4)" : "rgba(245,158,11,0.3)"}`,
            }}
          >
            <div style={{ fontFamily: T.mono, fontSize: 16, fontWeight: 800, color: isWarningActive ? "#FCA5A5" : "#FFFFFF" }}>
              {isWarningActive
                ? "Insufficient Balance (-₹45.00) → Tag blacklisted for next plaza"
                : "₹85.00 debited from FASTag Wallet"}
            </div>
            <div style={{ fontFamily: T.mono, fontSize: 13, color: "#CBD5E1", marginTop: 4 }}>
              Plaza: Kankarkhera Lane 04 · Txn: NETC-9921 · {isWarningActive ? "Status: BLACKLISTED" : "Avail Bal: ₹4,120"}
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM TAKEAWAY */}
      <div
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "16px 20px",
          background: "linear-gradient(90deg, transparent, rgba(15,23,42,0.4), transparent)",
        }}
      >
        <span style={{ fontFamily: T.font, fontSize: 22, fontWeight: 800, color: "#F59E0B" }}>
          OPTIMISTIC ARCHITECTURE
        </span>
        <span style={{ fontFamily: T.mono, fontSize: 14, color: "#94A3B8" }}>
          Speed over synchronous locks!
        </span>
      </div>
    </div>
  );
};
