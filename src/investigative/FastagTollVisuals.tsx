import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CLAMP, COLORS, MONO_FONT, TITLE_FONT } from "./theme";

export type FastagVisualMode =
  | "hookTollLane"
  | "rfidCutaway"
  | "blacklistCache"
  | "netcPipeline"
  | "smsDelay"
  | "verdictTakeaway";

export type FastagTollVisualsProps = {
  mode: FastagVisualMode;
  at?: number;
};

export const FastagTollVisuals: React.FC<FastagTollVisualsProps> = ({ mode, at = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Snappy base spring entrance
  const sp = spring({
    frame: frame - at,
    fps,
    config: { damping: 12, stiffness: 110, mass: 0.8 },
  });

  // Delayed spring for hero metric cards (pops in right on spoken cue)
  const cardSp = spring({
    frame: frame - at - 12,
    fps,
    config: { damping: 11, stiffness: 120, mass: 0.8 },
  });

  // Pulse animation for radar waves / signals
  const pulse = (frame % 30) / 30;

  return (
    <div
      style={{
        position: "absolute",
        top: 220,
        left: 120,
        width: 840,
        height: 1240,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        opacity: sp,
        transform: `scale(${0.92 + sp * 0.08})`,
      }}
    >
      {/* ============================================================== */}
      {/* MODE 1: HOOK TOLL LANE (Car approach, RFID pulse, boom barrier) */}
      {/* ============================================================== */}
      {mode === "hookTollLane" && (
        <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          {/* Main Visual Stage: 2.5D Toll Plaza Gate */}
          <div
            style={{
              width: 840,
              height: 760,
              borderRadius: 28,
              background: "linear-gradient(180deg, rgba(15, 23, 42, 0.95) 0%, rgba(2, 6, 23, 0.98) 100%)",
              border: "2px solid rgba(6, 182, 212, 0.35)",
              boxShadow: "0 0 40px rgba(6, 182, 212, 0.15)",
              position: "relative",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            {/* Toll Plaza Canopy & Lane Header */}
            <div
              style={{
                width: "100%",
                height: 70,
                background: "rgba(11, 19, 43, 0.9)",
                borderBottom: "2px solid rgba(6, 182, 212, 0.3)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 28px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 14, height: 14, borderRadius: 999, background: "#10B981", boxShadow: "0 0 12px #10B981" }} />
                <span style={{ fontFamily: TITLE_FONT, fontSize: 24, fontWeight: 800, color: "#F8FAFC", letterSpacing: 1.5 }}>
                  KANKARKHERA PLAZA · LANE 04
                </span>
              </div>
              <div
                style={{
                  padding: "6px 16px",
                  borderRadius: 999,
                  background: "rgba(6, 182, 212, 0.15)",
                  border: "1.5px solid #06B6D4",
                  color: "#06B6D4",
                  fontFamily: MONO_FONT,
                  fontSize: 16,
                  fontWeight: 700,
                  letterSpacing: 1,
                }}
              >
                FASTag ONLY
              </div>
            </div>

            {/* Overhead RFID Scanner Gantry */}
            <div style={{ marginTop: 24, display: "flex", flexDirection: "column", alignItems: "center", position: "relative" }}>
              <div
                style={{
                  width: 320,
                  height: 48,
                  borderRadius: 12,
                  background: "linear-gradient(90deg, #1E293B, #334155, #1E293B)",
                  border: "2px solid #06B6D4",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 12,
                  boxShadow: "0 0 25px rgba(6, 182, 212, 0.3)",
                  zIndex: 2,
                }}
              >
                <div style={{ width: 10, height: 10, borderRadius: 999, background: "#06B6D4", boxShadow: "0 0 10px #06B6D4" }} />
                <span style={{ fontFamily: MONO_FONT, fontSize: 18, fontWeight: 700, color: "#E2E8F0", letterSpacing: 1 }}>
                  OVERHEAD RFID READER (865 MHz)
                </span>
              </div>

              {/* Pulsing Radar Wave Cone */}
              <div
                style={{
                  position: "absolute",
                  top: 48,
                  width: 380,
                  height: 240,
                  background: `radial-gradient(ellipse at 50% 0%, rgba(6, 182, 212, ${0.4 - pulse * 0.25}) 0%, transparent 75%)`,
                  clipPath: "polygon(20% 0%, 80% 0%, 100% 100%, 0% 100%)",
                  pointerEvents: "none",
                }}
              />
            </div>

            {/* Digital Stop-Clock Latency Meter */}
            <div
              style={{
                marginTop: 60,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                background: "rgba(2, 6, 23, 0.85)",
                padding: "16px 36px",
                borderRadius: 20,
                border: "2px solid rgba(6, 182, 212, 0.5)",
                boxShadow: "0 0 35px rgba(6, 182, 212, 0.25)",
                zIndex: 3,
              }}
            >
              <span style={{ fontFamily: MONO_FONT, fontSize: 16, fontWeight: 700, color: "#94A3B8", letterSpacing: 2 }}>
                BARRIER TRIGGER LATENCY
              </span>
              <span
                style={{
                  fontFamily: TITLE_FONT,
                  fontSize: 76,
                  fontWeight: 900,
                  color: "#06B6D4",
                  letterSpacing: 2,
                  textShadow: "0 0 25px rgba(6, 182, 212, 0.8)",
                  lineHeight: 1,
                  marginTop: 6,
                }}
              >
                {frame < at + 15 ? (0.05 * (frame - at)).toFixed(2) : "0.42"}s
              </span>
            </div>

            {/* Boom Barrier Arm Animation */}
            {(() => {
              const openAngle = interpolate(frame - at, [10, 24], [0, -68], CLAMP);
              const isGateOpen = frame >= at + 20;
              return (
                <div
                  style={{
                    position: "absolute",
                    bottom: 90,
                    width: 720,
                    height: 120,
                    display: "flex",
                    alignItems: "flex-end",
                    justifyContent: "flex-start",
                    paddingLeft: 40,
                  }}
                >
                  {/* Gate Stanchion */}
                  <div
                    style={{
                      width: 50,
                      height: 100,
                      borderRadius: 10,
                      background: "#334155",
                      border: "2px solid #64748B",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                      zIndex: 3,
                    }}
                  >
                    <div style={{ width: 16, height: 16, borderRadius: 999, background: isGateOpen ? "#10B981" : "#EF4444", boxShadow: `0 0 12px ${isGateOpen ? "#10B981" : "#EF4444"}` }} />
                  </div>

                  {/* Rotating Barrier Arm */}
                  <div
                    style={{
                      width: 580,
                      height: 22,
                      background: "repeating-linear-gradient(45deg, #EF4444, #EF4444 24px, #FFFFFF 24px, #FFFFFF 48px)",
                      borderRadius: 6,
                      transformOrigin: "left center",
                      transform: `rotate(${openAngle}deg)`,
                      boxShadow: "0 4px 16px rgba(0,0,0,0.6)",
                      border: "1.5px solid rgba(0,0,0,0.3)",
                      transition: "transform 0.1s ease-out",
                    }}
                  />
                </div>
              );
            })()}

            {/* Road Lane Surface */}
            <div
              style={{
                position: "absolute",
                bottom: 0,
                width: "100%",
                height: 90,
                background: "#0F172A",
                borderTop: "3px solid #334155",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div style={{ width: "80%", height: 6, background: "repeating-linear-gradient(90deg, #FACC15, #FACC15 40px, transparent 40px, transparent 80px)" }} />
            </div>
          </div>

          {/* Hero Metric Card at Bottom */}
          <div
            style={{
              width: 840,
              height: 160,
              borderRadius: 24,
              background: "rgba(11, 19, 43, 0.92)",
              backdropFilter: "blur(16px)",
              border: "2px solid rgba(6, 182, 212, 0.5)",
              boxShadow: "0 0 30px rgba(6, 182, 212, 0.2), inset 0 0 16px rgba(6, 182, 212, 0.1)",
              display: "flex",
              alignItems: "center",
              padding: "0 36px",
              gap: 32,
              opacity: cardSp,
              transform: `translateY(${(1 - cardSp) * 30}px)`,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", minWidth: 200 }}>
              <span style={{ fontFamily: TITLE_FONT, fontSize: 68, fontWeight: 900, color: "#06B6D4", lineHeight: 1, textShadow: "0 0 20px rgba(6, 182, 212, 0.7)" }}>
                0.42<span style={{ fontSize: 32 }}>s</span>
              </span>
              <span style={{ fontFamily: MONO_FONT, fontSize: 16, fontWeight: 700, color: "#94A3B8", letterSpacing: 1.5, marginTop: 4 }}>
                GATE CLEARANCE
              </span>
            </div>

            <div style={{ width: 2, height: 90, background: "rgba(255, 255, 255, 0.12)" }} />

            <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontFamily: TITLE_FONT, fontSize: 32, fontWeight: 800, color: "#F8FAFC", letterSpacing: 1 }}>
                  SPEED OVER BANK CALLS
                </span>
                <span
                  style={{
                    padding: "4px 12px",
                    borderRadius: 999,
                    background: "rgba(16, 185, 129, 0.2)",
                    border: "1px solid #10B981",
                    color: "#10B981",
                    fontFamily: MONO_FONT,
                    fontSize: 14,
                    fontWeight: 700,
                  }}
                >
                  HIGHWAY FLOW
                </span>
              </div>
              <span style={{ fontFamily: MONO_FONT, fontSize: 18, color: "#CBD5E1", letterSpacing: 0.5 }}>
                Toll booth cannot wait for 3-second bank round-trips!
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODE 2: PASSIVE RFID CUTAWAY (Zero Battery & Induction)         */}
      {/* ============================================================== */}
      {mode === "rfidCutaway" && (
        <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          {/* Main Visual Stage: 2.5D X-Ray Windshield FASTag Cutaway */}
          <div
            style={{
              width: 840,
              height: 760,
              borderRadius: 28,
              background: "linear-gradient(180deg, #090D1A 0%, #020617 100%)",
              border: "2px solid rgba(251, 188, 5, 0.4)",
              boxShadow: "0 0 40px rgba(251, 188, 5, 0.15)",
              position: "relative",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              padding: "24px 32px",
            }}
          >
            {/* Stage Title */}
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span style={{ fontFamily: TITLE_FONT, fontSize: 26, fontWeight: 800, color: "#FBBC05", letterSpacing: 2 }}>
                PASSIVE RFID ARCHITECTURE · NO BATTERY
              </span>
            </div>

            {/* 2.5D Exploded Windshield + FASTag Schematic */}
            <div
              style={{
                marginTop: 24,
                width: 760,
                height: 480,
                borderRadius: 20,
                background: "rgba(15, 23, 42, 0.8)",
                border: "1.5px solid rgba(251, 188, 5, 0.3)",
                boxShadow: "inset 0 0 30px rgba(251, 188, 5, 0.08)",
                position: "relative",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {/* Windshield Glass Horizon */}
              <div
                style={{
                  position: "absolute",
                  top: 30,
                  width: "90%",
                  height: 36,
                  borderRadius: 8,
                  background: "linear-gradient(90deg, rgba(255,255,255,0.05), rgba(255,255,255,0.2), rgba(255,255,255,0.05))",
                  border: "1px solid rgba(255,255,255,0.25)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span style={{ fontFamily: MONO_FONT, fontSize: 14, color: "#94A3B8", letterSpacing: 1.5 }}>
                  WINDSHIELD LAMINATED GLASS
                </span>
              </div>

              {/* Coiled Antenna Graphic (Gold Trace) */}
              <div
                style={{
                  width: 580,
                  height: 240,
                  borderRadius: 16,
                  border: "3px solid #FBBC05",
                  boxShadow: "0 0 25px rgba(251, 188, 5, 0.4), inset 0 0 25px rgba(251, 188, 5, 0.2)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  position: "relative",
                  background: "rgba(11, 19, 43, 0.6)",
                }}
              >
                {/* Secondary inner coil */}
                <div
                  style={{
                    width: 520,
                    height: 180,
                    borderRadius: 12,
                    border: "2.5px solid rgba(251, 188, 5, 0.7)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    position: "relative",
                  }}
                >
                  {/* Central Silicon Microchip */}
                  <div
                    style={{
                      width: 140,
                      height: 100,
                      borderRadius: 12,
                      background: "linear-gradient(135deg, #1E293B, #0F172A)",
                      border: "2px solid #38BDF8",
                      boxShadow: "0 0 25px rgba(56, 189, 248, 0.6)",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 4,
                      zIndex: 2,
                    }}
                  >
                    <span style={{ fontFamily: MONO_FONT, fontSize: 13, fontWeight: 700, color: "#38BDF8" }}>
                      EPC GEN 2
                    </span>
                    <span style={{ fontFamily: TITLE_FONT, fontSize: 20, fontWeight: 900, color: "#FFFFFF" }}>
                      CHIP
                    </span>
                    <span style={{ fontFamily: MONO_FONT, fontSize: 11, color: "#94A3B8" }}>
                      ZERO POWER
                    </span>
                  </div>
                </div>

                {/* Energy Induction Wave indicator */}
                <div
                  style={{
                    position: "absolute",
                    top: -20,
                    padding: "4px 16px",
                    borderRadius: 999,
                    background: "#FBBC05",
                    color: "#0F172A",
                    fontFamily: MONO_FONT,
                    fontSize: 13,
                    fontWeight: 800,
                    letterSpacing: 1,
                  }}
                >
                  UHF 865 - 867 MHz INDUCTION
                </div>
              </div>

              {/* Reflected Backscatter Signal */}
              <div
                style={{
                  marginTop: 20,
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  background: "rgba(6, 182, 212, 0.15)",
                  border: "1.5px solid #06B6D4",
                  borderRadius: 12,
                  padding: "10px 24px",
                }}
              >
                <div style={{ width: 10, height: 10, borderRadius: 999, background: "#06B6D4", boxShadow: "0 0 10px #06B6D4" }} />
                <span style={{ fontFamily: MONO_FONT, fontSize: 16, fontWeight: 700, color: "#E2E8F0" }}>
                  REFLECTED TID: <span style={{ color: "#06B6D4" }}>3416-89A0-E200-9941</span>
                </span>
              </div>
            </div>

            {/* Bottom Callout */}
            <div style={{ marginTop: 20, width: "100%", display: "flex", justifyContent: "space-around" }}>
              <span style={{ fontFamily: MONO_FONT, fontSize: 15, color: "#94A3B8" }}>
                ⚡ Wireless Power from RF field
              </span>
              <span style={{ fontFamily: MONO_FONT, fontSize: 15, color: "#94A3B8" }}>
                📡 Backscatter Modulation
              </span>
              <span style={{ fontFamily: MONO_FONT, fontSize: 15, color: "#94A3B8" }}>
                ⏳ Lifetime: 5+ Years
              </span>
            </div>
          </div>

          {/* Hero Metric Card at Bottom */}
          <div
            style={{
              width: 840,
              height: 160,
              borderRadius: 24,
              background: "rgba(11, 19, 43, 0.92)",
              backdropFilter: "blur(16px)",
              border: "2px solid rgba(251, 188, 5, 0.5)",
              boxShadow: "0 0 30px rgba(251, 188, 5, 0.2), inset 0 0 16px rgba(251, 188, 5, 0.1)",
              display: "flex",
              alignItems: "center",
              padding: "0 36px",
              gap: 32,
              opacity: cardSp,
              transform: `translateY(${(1 - cardSp) * 30}px)`,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", minWidth: 200 }}>
              <span style={{ fontFamily: TITLE_FONT, fontSize: 68, fontWeight: 900, color: "#FBBC05", lineHeight: 1, textShadow: "0 0 20px rgba(251, 188, 5, 0.7)" }}>
                ZERO
              </span>
              <span style={{ fontFamily: MONO_FONT, fontSize: 16, fontWeight: 700, color: "#94A3B8", letterSpacing: 1.5, marginTop: 4 }}>
                INTERNAL BATTERY
              </span>
            </div>

            <div style={{ width: 2, height: 90, background: "rgba(255, 255, 255, 0.12)" }} />

            <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontFamily: TITLE_FONT, fontSize: 32, fontWeight: 800, color: "#F8FAFC", letterSpacing: 1 }}>
                  PASSIVE RADIO INDUCTION
                </span>
                <span
                  style={{
                    padding: "4px 12px",
                    borderRadius: 999,
                    background: "rgba(251, 188, 5, 0.2)",
                    border: "1px solid #FBBC05",
                    color: "#FBBC05",
                    fontFamily: MONO_FONT,
                    fontSize: 14,
                    fontWeight: 700,
                  }}
                >
                  865 MHz UHF
                </span>
              </div>
              <span style={{ fontFamily: MONO_FONT, fontSize: 18, color: "#CBD5E1", letterSpacing: 0.5 }}>
                Overhead scanner's radio energy wakes up the chip instantly!
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODE 3: THE SECRET — LOCAL BLACKLIST CACHE                     */}
      {/* ============================================================== */}
      {mode === "blacklistCache" && (
        <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          {/* Split Screen Stage: Bank API vs Local Hotlist Cache */}
          <div
            style={{
              width: 840,
              height: 760,
              borderRadius: 28,
              background: "linear-gradient(180deg, #0B132B 0%, #020617 100%)",
              border: "2px solid rgba(16, 185, 129, 0.4)",
              boxShadow: "0 0 40px rgba(16, 185, 129, 0.15)",
              position: "relative",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              padding: "24px 28px",
              gap: 20,
            }}
          >
            {/* Title */}
            <div style={{ display: "flex", justifyContent: "center" }}>
              <span style={{ fontFamily: TITLE_FONT, fontSize: 26, fontWeight: 800, color: "#10B981", letterSpacing: 2 }}>
                HOW 50ms HAPPENS: THE ARCHITECTURE SPLIT
              </span>
            </div>

            {/* Split Comparison Cards */}
            <div style={{ display: "flex", gap: 20, width: "100%", height: 320 }}>
              {/* Left Column: Direct Bank Call (The Trap) */}
              <div
                style={{
                  flex: 1,
                  borderRadius: 20,
                  background: "rgba(239, 68, 68, 0.08)",
                  border: "2px solid rgba(239, 68, 68, 0.4)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "20px 16px",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                  <span style={{ fontFamily: MONO_FONT, fontSize: 14, color: "#EF4444", fontWeight: 700, letterSpacing: 1 }}>
                    THE MYTH
                  </span>
                  <span style={{ fontFamily: TITLE_FONT, fontSize: 22, fontWeight: 800, color: "#F8FAFC", textAlign: "center" }}>
                    LIVE BANK CALL
                  </span>
                </div>

                {/* Spinning loader */}
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 999,
                      border: "4px solid rgba(239, 68, 68, 0.2)",
                      borderTopColor: "#EF4444",
                      transform: `rotate(${frame * 12}deg)`,
                    }}
                  />
                  <span style={{ fontFamily: MONO_FONT, fontSize: 16, color: "#EF4444", fontWeight: 700 }}>
                    1.5s - 3.5s WAIT
                  </span>
                </div>

                <div
                  style={{
                    padding: "6px 16px",
                    borderRadius: 999,
                    background: "rgba(239, 68, 68, 0.2)",
                    border: "1px solid #EF4444",
                    color: "#EF4444",
                    fontFamily: MONO_FONT,
                    fontSize: 13,
                    fontWeight: 800,
                  }}
                >
                  HIGHWAY GRIDLOCK ❌
                </div>
              </div>

              {/* Right Column: Local Lane Hotlist Cache (The Truth) */}
              <div
                style={{
                  flex: 1,
                  borderRadius: 20,
                  background: "rgba(16, 185, 129, 0.1)",
                  border: "2px solid rgba(16, 185, 129, 0.5)",
                  boxShadow: "0 0 25px rgba(16, 185, 129, 0.2)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "20px 16px",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                  <span style={{ fontFamily: MONO_FONT, fontSize: 14, color: "#10B981", fontWeight: 700, letterSpacing: 1 }}>
                    THE REALITY
                  </span>
                  <span style={{ fontFamily: TITLE_FONT, fontSize: 22, fontWeight: 800, color: "#F8FAFC", textAlign: "center" }}>
                    LOCAL HOTLIST CACHE
                  </span>
                </div>

                {/* Instant Checkmark */}
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 999,
                      background: "#10B981",
                      boxShadow: "0 0 20px #10B981",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 28,
                      color: "#FFFFFF",
                      fontWeight: 900,
                    }}
                  >
                    ✓
                  </div>
                  <span style={{ fontFamily: MONO_FONT, fontSize: 16, color: "#10B981", fontWeight: 700 }}>
                    &lt; 50ms IN-MEMORY
                  </span>
                </div>

                <div
                  style={{
                    padding: "6px 16px",
                    borderRadius: 999,
                    background: "rgba(16, 185, 129, 0.2)",
                    border: "1px solid #10B981",
                    color: "#10B981",
                    fontFamily: MONO_FONT,
                    fontSize: 13,
                    fontWeight: 800,
                  }}
                >
                  GATE OPENS INSTANTLY ✅
                </div>
              </div>
            </div>

            {/* Interactive Local Exception Hotlist Table */}
            <div
              style={{
                width: "100%",
                height: 290,
                borderRadius: 18,
                background: "rgba(15, 23, 42, 0.85)",
                border: "1.5px solid rgba(255, 255, 255, 0.15)",
                padding: "16px 20px",
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: 8 }}>
                <span style={{ fontFamily: MONO_FONT, fontSize: 14, color: "#94A3B8", fontWeight: 700 }}>
                  NPCI SYNCED EXCEPTION LIST (BLACKLIST)
                </span>
                <span style={{ fontFamily: MONO_FONT, fontSize: 14, color: "#10B981" }}>
                  SYNCED 10 MIN AGO
                </span>
              </div>

              {/* Blacklisted item */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", background: "rgba(239, 68, 68, 0.1)", borderRadius: 8 }}>
                <span style={{ fontFamily: MONO_FONT, fontSize: 15, color: "#CBD5E1" }}>Tag ID: 1084-22X1 · Low Balance</span>
                <span style={{ fontFamily: MONO_FONT, fontSize: 14, color: "#EF4444", fontWeight: 700 }}>BLACKLISTED ❌</span>
              </div>

              {/* Blacklisted item */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", background: "rgba(239, 68, 68, 0.1)", borderRadius: 8 }}>
                <span style={{ fontFamily: MONO_FONT, fontSize: 15, color: "#CBD5E1" }}>Tag ID: 8901-55B9 · Invalid Class</span>
                <span style={{ fontFamily: MONO_FONT, fontSize: 14, color: "#EF4444", fontWeight: 700 }}>BLACKLISTED ❌</span>
              </div>

              {/* Kabir's Active Tag Check */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px 14px",
                  background: "rgba(16, 185, 129, 0.18)",
                  borderRadius: 10,
                  border: "1.5px solid #10B981",
                  boxShadow: "0 0 16px rgba(16, 185, 129, 0.2)",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <span style={{ fontFamily: MONO_FONT, fontSize: 15, color: "#F8FAFC", fontWeight: 700 }}>
                    Kabir's Tag: 3416-89A0 (UP-14-EA-1995)
                  </span>
                  <span style={{ fontFamily: MONO_FONT, fontSize: 12, color: "#94A3B8" }}>
                    Query: In Blacklist? → NO
                  </span>
                </div>
                <span style={{ fontFamily: MONO_FONT, fontSize: 15, color: "#10B981", fontWeight: 900 }}>
                  ALLOW (OPEN GATE) ⚡
                </span>
              </div>
            </div>
          </div>

          {/* Hero Metric Card at Bottom */}
          <div
            style={{
              width: 840,
              height: 160,
              borderRadius: 24,
              background: "rgba(11, 19, 43, 0.92)",
              backdropFilter: "blur(16px)",
              border: "2px solid rgba(16, 185, 129, 0.5)",
              boxShadow: "0 0 30px rgba(16, 185, 129, 0.2), inset 0 0 16px rgba(16, 185, 129, 0.1)",
              display: "flex",
              alignItems: "center",
              padding: "0 36px",
              gap: 32,
              opacity: cardSp,
              transform: `translateY(${(1 - cardSp) * 30}px)`,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", minWidth: 200 }}>
              <span style={{ fontFamily: TITLE_FONT, fontSize: 68, fontWeight: 900, color: "#10B981", lineHeight: 1, textShadow: "0 0 20px rgba(16, 185, 129, 0.7)" }}>
                &lt;50<span style={{ fontSize: 32 }}>ms</span>
              </span>
              <span style={{ fontFamily: MONO_FONT, fontSize: 16, fontWeight: 700, color: "#94A3B8", letterSpacing: 1.5, marginTop: 4 }}>
                LOCAL LOOKUP
              </span>
            </div>

            <div style={{ width: 2, height: 90, background: "rgba(255, 255, 255, 0.12)" }} />

            <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontFamily: TITLE_FONT, fontSize: 32, fontWeight: 800, color: "#F8FAFC", letterSpacing: 1 }}>
                  OFFLINE-FIRST ARCHITECTURE
                </span>
                <span
                  style={{
                    padding: "4px 12px",
                    borderRadius: 999,
                    background: "rgba(16, 185, 129, 0.2)",
                    border: "1px solid #10B981",
                    color: "#10B981",
                    fontFamily: MONO_FONT,
                    fontSize: 14,
                    fontWeight: 700,
                  }}
                >
                  EDGE CACHE
                </span>
              </div>
              <span style={{ fontFamily: MONO_FONT, fontSize: 18, color: "#CBD5E1", letterSpacing: 0.5 }}>
                Tag not in blacklist? Open gate immediately without waiting!
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODE 4: ASYNC NPCI NETC SETTLEMENT PIPELINE                    */}
      {/* ============================================================== */}
      {mode === "netcPipeline" && (
        <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          {/* Main Visual Stage: Distributed System 4-Node Pipeline */}
          <div
            style={{
              width: 840,
              height: 760,
              borderRadius: 28,
              background: "linear-gradient(180deg, #020617 0%, #0F172A 100%)",
              border: "2px solid rgba(56, 189, 248, 0.4)",
              boxShadow: "0 0 40px rgba(56, 189, 248, 0.15)",
              position: "relative",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              padding: "24px 28px",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", justifyContent: "center" }}>
              <span style={{ fontFamily: TITLE_FONT, fontSize: 26, fontWeight: 800, color: "#38BDF8", letterSpacing: 2 }}>
                ASYNCHRONOUS NETC CLEARING PIPELINE
              </span>
            </div>

            {/* 4 Pipeline Nodes */}
            <div style={{ display: "flex", flexDirection: "column", gap: 20, width: "100%" }}>
              {[
                { title: "TOLL LANE CONTROLLER", sub: "Buffers txn payload locally & triggers gate", color: "#06B6D4", icon: "🚗" },
                { title: "ACQUIRER BANK", sub: "Plaza bank aggregates batch settlement", color: "#3B82F6", icon: "🏦" },
                { title: "NPCI NETC CENTRAL SWITCH", sub: "National clearing hub routes to user's issuer", color: "#FBBC05", icon: "⚡" },
                { title: "ISSUING BANK / WALLET", sub: "Debits user balance (Paytm, SBI, HDFC)", color: "#10B981", icon: "💳" },
              ].map((node, i) => (
                <div
                  key={node.title}
                  style={{
                    width: "100%",
                    height: 100,
                    borderRadius: 16,
                    background: "rgba(15, 23, 42, 0.9)",
                    border: `2px solid ${node.color}66`,
                    boxShadow: `0 0 20px ${node.color}15`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "0 24px",
                    position: "relative",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                    <div
                      style={{
                        width: 50,
                        height: 50,
                        borderRadius: 12,
                        background: `${node.color}22`,
                        border: `1.5px solid ${node.color}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 24,
                      }}
                    >
                      {node.icon}
                    </div>
                    <div style={{ display: "flex", flexDirection: "column" }}>
                      <span style={{ fontFamily: TITLE_FONT, fontSize: 22, fontWeight: 800, color: "#F8FAFC" }}>
                        {node.title}
                      </span>
                      <span style={{ fontFamily: MONO_FONT, fontSize: 14, color: "#94A3B8" }}>
                        {node.sub}
                      </span>
                    </div>
                  </div>

                  <span
                    style={{
                      fontFamily: MONO_FONT,
                      fontSize: 14,
                      fontWeight: 700,
                      color: node.color,
                      padding: "4px 12px",
                      borderRadius: 999,
                      background: `${node.color}15`,
                      border: `1px solid ${node.color}`,
                    }}
                  >
                    STEP {i + 1}
                  </span>
                </div>
              ))}
            </div>

            {/* Background Batch Settle Callout */}
            <div
              style={{
                width: "100%",
                padding: "12px 24px",
                borderRadius: 12,
                background: "rgba(6, 182, 212, 0.12)",
                border: "1px solid rgba(6, 182, 212, 0.4)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <span style={{ fontFamily: MONO_FONT, fontSize: 15, color: "#E2E8F0" }}>
                Active Batch: ₹85.00 deduction queued
              </span>
              <span style={{ fontFamily: MONO_FONT, fontSize: 15, color: "#10B981", fontWeight: 700 }}>
                NON-BLOCKING I/O
              </span>
            </div>
          </div>

          {/* Hero Metric Card at Bottom */}
          <div
            style={{
              width: 840,
              height: 160,
              borderRadius: 24,
              background: "rgba(11, 19, 43, 0.92)",
              backdropFilter: "blur(16px)",
              border: "2px solid rgba(56, 189, 248, 0.5)",
              boxShadow: "0 0 30px rgba(56, 189, 248, 0.2), inset 0 0 16px rgba(56, 189, 248, 0.1)",
              display: "flex",
              alignItems: "center",
              padding: "0 36px",
              gap: 32,
              opacity: cardSp,
              transform: `translateY(${(1 - cardSp) * 30}px)`,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", minWidth: 200 }}>
              <span style={{ fontFamily: TITLE_FONT, fontSize: 68, fontWeight: 900, color: "#38BDF8", lineHeight: 1, textShadow: "0 0 20px rgba(56, 189, 248, 0.7)" }}>
                ASYNC
              </span>
              <span style={{ fontFamily: MONO_FONT, fontSize: 16, fontWeight: 700, color: "#94A3B8", letterSpacing: 1.5, marginTop: 4 }}>
                BACKGROUND BATCH
              </span>
            </div>

            <div style={{ width: 2, height: 90, background: "rgba(255, 255, 255, 0.12)" }} />

            <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontFamily: TITLE_FONT, fontSize: 32, fontWeight: 800, color: "#F8FAFC", letterSpacing: 1 }}>
                  NPCI NETC CLEARING HUB
                </span>
                <span
                  style={{
                    padding: "4px 12px",
                    borderRadius: 999,
                    background: "rgba(56, 189, 248, 0.2)",
                    border: "1px solid #38BDF8",
                    color: "#38BDF8",
                    fontFamily: MONO_FONT,
                    fontSize: 14,
                    fontWeight: 700,
                  }}
                >
                  DEFERRED
                </span>
              </div>
              <span style={{ fontFamily: MONO_FONT, fontSize: 18, color: "#CBD5E1", letterSpacing: 0.5 }}>
                Car leaves toll gate; banks settle money in background!
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODE 5: THE 30-SECOND SMS DELAY                                */}
      {/* ============================================================== */}
      {mode === "smsDelay" && (
        <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          {/* Main Stage: Timeline Split (Toll Clear vs SMS Arrival) */}
          <div
            style={{
              width: 840,
              height: 760,
              borderRadius: 28,
              background: "linear-gradient(180deg, #090D1A 0%, #020617 100%)",
              border: "2px solid rgba(245, 158, 11, 0.4)",
              boxShadow: "0 0 40px rgba(245, 158, 11, 0.15)",
              position: "relative",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              padding: "24px 28px",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", justifyContent: "center" }}>
              <span style={{ fontFamily: TITLE_FONT, fontSize: 26, fontWeight: 800, color: "#F59E0B", letterSpacing: 2 }}>
                THE HIGHWAY TIMELINE MYSTERY
              </span>
            </div>

            {/* Split Timeline Visualization */}
            <div style={{ display: "flex", flexDirection: "column", gap: 24, marginTop: 10 }}>
              {/* Event 1: Toll Gate Clearance */}
              <div
                style={{
                  width: "100%",
                  height: 140,
                  borderRadius: 18,
                  background: "rgba(16, 185, 129, 0.1)",
                  border: "2px solid #10B981",
                  display: "flex",
                  alignItems: "center",
                  padding: "0 28px",
                  gap: 24,
                }}
              >
                <div
                  style={{
                    width: 70,
                    height: 70,
                    borderRadius: 999,
                    background: "#10B981",
                    boxShadow: "0 0 20px #10B981",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 32,
                    fontWeight: 900,
                    color: "#FFFFFF",
                  }}
                >
                  ⚡
                </div>
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ fontFamily: MONO_FONT, fontSize: 16, color: "#10B981", fontWeight: 700 }}>
                      T = 0.42 SECONDS
                    </span>
                    <span style={{ padding: "2px 10px", borderRadius: 999, background: "#10B981", color: "#0F172A", fontFamily: MONO_FONT, fontSize: 12, fontWeight: 800 }}>
                      TOLL PLAZA
                    </span>
                  </div>
                  <span style={{ fontFamily: TITLE_FONT, fontSize: 24, fontWeight: 800, color: "#F8FAFC", marginTop: 4 }}>
                    Boom Barrier Swings Open
                  </span>
                  <span style={{ fontFamily: MONO_FONT, fontSize: 14, color: "#94A3B8" }}>
                    Verified via local blacklist cache; car drives through at 20 km/h.
                  </span>
                </div>
              </div>

              {/* Event 2: Distance Gap */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16 }}>
                <div style={{ width: 180, height: 2, background: "rgba(255,255,255,0.2)" }} />
                <span style={{ fontFamily: MONO_FONT, fontSize: 15, color: "#F59E0B", fontWeight: 700 }}>
                  🚗 1 KILOMETER DOWN THE HIGHWAY...
                </span>
                <div style={{ width: 180, height: 2, background: "rgba(255,255,255,0.2)" }} />
              </div>

              {/* Event 3: Bank SMS Push Notification */}
              <div
                style={{
                  width: "100%",
                  height: 180,
                  borderRadius: 18,
                  background: "rgba(15, 23, 42, 0.95)",
                  border: "2px solid #F59E0B",
                  boxShadow: "0 0 25px rgba(245, 158, 11, 0.2)",
                  display: "flex",
                  flexDirection: "column",
                  padding: "16px 24px",
                  gap: 12,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 12, height: 12, borderRadius: 999, background: "#F59E0B" }} />
                    <span style={{ fontFamily: TITLE_FONT, fontSize: 18, fontWeight: 800, color: "#F8FAFC" }}>
                      MESSAGES · NOW (+25 SECONDS)
                    </span>
                  </div>
                  <span style={{ fontFamily: MONO_FONT, fontSize: 14, color: "#F59E0B", fontWeight: 700 }}>
                    BANK ALERT
                  </span>
                </div>

                <div
                  style={{
                    padding: "12px 16px",
                    borderRadius: 12,
                    background: "rgba(245, 158, 11, 0.1)",
                    border: "1px solid rgba(245, 158, 11, 0.3)",
                    display: "flex",
                    flexDirection: "column",
                    gap: 4,
                  }}
                >
                  <span style={{ fontFamily: MONO_FONT, fontSize: 16, fontWeight: 700, color: "#FFFFFF" }}>
                    ₹85.00 debited from FASTag Wallet
                  </span>
                  <span style={{ fontFamily: MONO_FONT, fontSize: 14, color: "#CBD5E1" }}>
                    Toll Plaza: Kankarkhera Lane 04 · Txn: NETC-8921-99 · Avail Bal: ₹4,120
                  </span>
                </div>
              </div>
            </div>

            {/* Negative balance fail-safe note */}
            <div
              style={{
                width: "100%",
                padding: "12px 20px",
                borderRadius: 12,
                background: "rgba(239, 68, 68, 0.12)",
                border: "1px solid rgba(239, 68, 68, 0.4)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span style={{ fontFamily: MONO_FONT, fontSize: 15, color: "#CBD5E1" }}>
                What if balance was negative?
              </span>
              <span style={{ fontFamily: MONO_FONT, fontSize: 14, color: "#EF4444", fontWeight: 800 }}>
                BLACKLISTED AT NEXT TOLL!
              </span>
            </div>
          </div>

          {/* Hero Metric Card at Bottom */}
          <div
            style={{
              width: 840,
              height: 160,
              borderRadius: 24,
              background: "rgba(11, 19, 43, 0.92)",
              backdropFilter: "blur(16px)",
              border: "2px solid rgba(245, 158, 11, 0.5)",
              boxShadow: "0 0 30px rgba(245, 158, 11, 0.2), inset 0 0 16px rgba(245, 158, 11, 0.1)",
              display: "flex",
              alignItems: "center",
              padding: "0 36px",
              gap: 32,
              opacity: cardSp,
              transform: `translateY(${(1 - cardSp) * 30}px)`,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", minWidth: 200 }}>
              <span style={{ fontFamily: TITLE_FONT, fontSize: 68, fontWeight: 900, color: "#F59E0B", lineHeight: 1, textShadow: "0 0 20px rgba(245, 158, 11, 0.7)" }}>
                +25<span style={{ fontSize: 32 }}>s</span>
              </span>
              <span style={{ fontFamily: MONO_FONT, fontSize: 16, fontWeight: 700, color: "#94A3B8", letterSpacing: 1.5, marginTop: 4 }}>
                SMS NOTIFICATION
              </span>
            </div>

            <div style={{ width: 2, height: 90, background: "rgba(255, 255, 255, 0.12)" }} />

            <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontFamily: TITLE_FONT, fontSize: 32, fontWeight: 800, color: "#F8FAFC", letterSpacing: 1 }}>
                  OPTIMISTIC LATENCY
                </span>
                <span
                  style={{
                    padding: "4px 12px",
                    borderRadius: 999,
                    background: "rgba(245, 158, 11, 0.2)",
                    border: "1px solid #F59E0B",
                    color: "#F59E0B",
                    fontFamily: MONO_FONT,
                    fontSize: 14,
                    fontWeight: 700,
                  }}
                >
                  SPEED &gt; LOCKS
                </span>
              </div>
              <span style={{ fontFamily: MONO_FONT, fontSize: 18, color: "#CBD5E1", letterSpacing: 0.5 }}>
                Toll trusts the local cache first, verifies balance asynchronously!
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODE 6: ARCHITECTURE TAKEAWAY & VERDICT                        */}
      {/* ============================================================== */}
      {mode === "verdictTakeaway" && (
        <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          {/* Main Takeaway Card */}
          <div
            style={{
              width: 840,
              height: 760,
              borderRadius: 28,
              background: "linear-gradient(180deg, #020617 0%, #0B132B 100%)",
              border: "2px solid rgba(6, 182, 212, 0.5)",
              boxShadow: "0 0 45px rgba(6, 182, 212, 0.2)",
              position: "relative",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "40px",
              gap: 32,
            }}
          >
            {/* Verdict Stamp */}
            <div
              style={{
                padding: "16px 36px",
                borderRadius: 20,
                border: "4px solid #10B981",
                background: "rgba(16, 185, 129, 0.15)",
                boxShadow: "0 0 35px rgba(16, 185, 129, 0.4)",
                transform: "rotate(-3deg)",
              }}
            >
              <span
                style={{
                  fontFamily: TITLE_FONT,
                  fontSize: 48,
                  fontWeight: 900,
                  color: "#10B981",
                  letterSpacing: 3,
                  textShadow: "0 0 25px rgba(16, 185, 129, 0.8)",
                }}
              >
                OFFLINE-FIRST ARCHITECTURE
              </span>
            </div>

            {/* 3 Core System Design Takeaways */}
            <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 16 }}>
              {[
                { title: "1. PASSIVE HARDWARE", desc: "No battery; powered entirely by 865 MHz radio waves.", color: "#FBBC05" },
                { title: "2. LOCAL HOTLIST CACHE", desc: "Toll plaza checks a local blacklist under 50 milliseconds.", color: "#10B981" },
                { title: "3. ASYNC NETC SETTLEMENT", desc: "Banks settle transactions in background after car leaves.", color: "#06B6D4" },
              ].map((item) => (
                <div
                  key={item.title}
                  style={{
                    padding: "16px 24px",
                    borderRadius: 16,
                    background: "rgba(15, 23, 42, 0.9)",
                    border: `1.5px solid ${item.color}55`,
                    display: "flex",
                    flexDirection: "column",
                    gap: 4,
                  }}
                >
                  <span style={{ fontFamily: TITLE_FONT, fontSize: 22, fontWeight: 800, color: item.color }}>
                    {item.title}
                  </span>
                  <span style={{ fontFamily: MONO_FONT, fontSize: 16, color: "#CBD5E1" }}>
                    {item.desc}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Hero Metric Card at Bottom */}
          <div
            style={{
              width: 840,
              height: 160,
              borderRadius: 24,
              background: "rgba(11, 19, 43, 0.92)",
              backdropFilter: "blur(16px)",
              border: "2px solid rgba(6, 182, 212, 0.5)",
              boxShadow: "0 0 30px rgba(6, 182, 212, 0.2), inset 0 0 16px rgba(6, 182, 212, 0.1)",
              display: "flex",
              alignItems: "center",
              padding: "0 36px",
              gap: 32,
              opacity: cardSp,
              transform: `translateY(${(1 - cardSp) * 30}px)`,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", minWidth: 200 }}>
              <span style={{ fontFamily: TITLE_FONT, fontSize: 68, fontWeight: 900, color: "#06B6D4", lineHeight: 1, textShadow: "0 0 20px rgba(6, 182, 212, 0.7)" }}>
                100%
              </span>
              <span style={{ fontFamily: MONO_FONT, fontSize: 16, fontWeight: 700, color: "#94A3B8", letterSpacing: 1.5, marginTop: 4 }}>
                THROUGHPUT
              </span>
            </div>

            <div style={{ width: 2, height: 90, background: "rgba(255, 255, 255, 0.12)" }} />

            <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontFamily: TITLE_FONT, fontSize: 32, fontWeight: 800, color: "#F8FAFC", letterSpacing: 1 }}>
                  SYSTEM DESIGN SECRETS
                </span>
                <span
                  style={{
                    padding: "4px 12px",
                    borderRadius: 999,
                    background: "rgba(6, 182, 212, 0.2)",
                    border: "1px solid #06B6D4",
                    color: "#06B6D4",
                    fontFamily: MONO_FONT,
                    fontSize: 14,
                    fontWeight: 700,
                  }}
                >
                  EVERYDAY TECH
                </span>
              </div>
              <span style={{ fontFamily: MONO_FONT, fontSize: 18, color: "#CBD5E1", letterSpacing: 0.5 }}>
                Next time you cross a toll, tell your friend this secret!
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
