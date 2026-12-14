import React from "react";
import { AbsoluteFill, Img, Sequence, Series, staticFile, useVideoConfig } from "remotion";
import { Short } from "../types";
import { Atmosphere } from "./Atmosphere";
import { HeaderHUD } from "./HeaderHUD";
import { PeriodicTable25D } from "./PeriodicTable25D";
import { GeminiChatBox } from "./GeminiChatBox";
import { KeywordTitle, PushIn, ShotFX } from "../tabletop";
import { Caption } from "../components/Caption";
import { AudioLayer } from "../components/AudioLayer";
import { FollowChip } from "../components/Chrome";
import { MONO_FONT, TITLE_FONT } from "./theme";

export type GeminiPeriodicVideoProps = {
  short: Short;
  voice?: boolean;
  music?: boolean;
  sfx?: boolean;
  musicVolume?: number;
  sfxVolume?: number;
};

export const GeminiPeriodicVideo: React.FC<GeminiPeriodicVideoProps> = ({
  short,
  voice = true,
  music = true,
  sfx = true,
  musicVolume = 1,
  sfxVolume = 1,
}) => {
  const { fps } = useVideoConfig();

  // Durations per scene
  const scenes = short.scenes;
  const durs = scenes.map((s, i) => {
    const nextStart = i + 1 < scenes.length ? scenes[i + 1].start : short.total;
    return Math.max(30, Math.round((nextStart - s.start) * fps));
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#020617", overflow: "hidden" }}>
      {/* Top Header HUD */}
      <HeaderHUD category="GOOGLE DEEPMIND · GEMINI 4" handle={short.handle} />

      <Series>
        {/* ================================================================= */}
        {/* BEAT 1: THE INSIDER HOOK (Gemini Chat UI Proof -> 2.5D Periodic Table) */}
        {/* ================================================================= */}
        <Series.Sequence durationInFrames={durs[0] ?? 495}>
          <ShotFX dur={durs[0] ?? 495} inFx="cut" outFx="zoom">
            <PushIn dur={durs[0] ?? 495} from={1.0} to={1.06} dy={-8}>
              <Atmosphere mode="testingLab" glowColor="rgba(6, 182, 212, 0.22)" />

              {/* Phase 1: Real Gemini Chat UI showing Hydrogen, Neon, Carbon in dropdown (frames 0..308) */}
              <Sequence from={0} durationInFrames={308}>
                <GeminiChatBox at={4} />
              </Sequence>

              {/* Phase 2: 2.5D Periodic Table Grid reveal when periodic table code is named (frames 300..end) */}
              <Sequence from={300} durationInFrames={Math.max(60, (durs[0] ?? 475) - 300)}>
                <PeriodicTable25D mode="overview" at={0} highlightAt={12} />
              </Sequence>
            </PushIn>
          </ShotFX>

          {/* Gemini Aurora Logo & Google 4-Color Brand Header */}
          <div
            style={{
              position: "absolute",
              left: 120,
              top: 135,
              display: "flex",
              alignItems: "center",
              gap: 20,
              zIndex: 30,
            }}
          >
            <Img
              src={staticFile("logos/gemini_white_logo.png")}
              style={{
                height: 60,
                objectFit: "contain",
                filter: "drop-shadow(0 0 30px rgba(66, 133, 244, 0.85)) drop-shadow(0 0 15px rgba(236, 72, 153, 0.6))",
              }}
            />
            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <div
                style={{
                  fontFamily: MONO_FONT,
                  fontSize: 16,
                  fontWeight: 900,
                  letterSpacing: 3,
                  textTransform: "uppercase",
                  color: "#94A3B8",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <span>GOOGLE DEEPMIND</span>
                {/* 4 Google Brand Dots: Blue, Red, Yellow, Green */}
                <span style={{ display: "inline-flex", gap: 5 }}>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#4285F4", boxShadow: "0 0 8px #4285F4" }} />
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#EA4335", boxShadow: "0 0 8px #EA4335" }} />
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#FBBC05", boxShadow: "0 0 8px #FBBC05" }} />
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#34A853", boxShadow: "0 0 8px #34A853" }} />
                </span>
              </div>
              <div
                style={{
                  fontFamily: MONO_FONT,
                  fontSize: 22,
                  fontWeight: 900,
                  color: "#22D3EE",
                  letterSpacing: 2,
                  textTransform: "uppercase",
                }}
              >
                THE PERIODIC TABLE CODE 🧪
              </div>
            </div>
          </div>
        </Series.Sequence>

        {/* ================================================================= */}
        {/* BEAT 2: LIGHTWEIGHT SPEED — HYDROGEN (Z=1) */}
        {/* ================================================================= */}
        <Series.Sequence durationInFrames={durs[1] ?? 360}>
          <ShotFX dur={durs[1] ?? 360} inFx="whip" outFx="zoom">
            <PushIn dur={durs[1] ?? 360} from={1.0} to={1.05} dy={-6}>
              <Atmosphere mode="testingLab" glowColor="rgba(0, 240, 255, 0.25)" />

              {/* Hydrogen Quantum Orbit Hero */}
              <PeriodicTable25D mode="hydrogen" at={4} />
            </PushIn>
          </ShotFX>

          {/* Keyword Titles */}
          <KeywordTitle
            l1="Hydrogen (Z = 1)"
            l2="Sub-50ms Edge AI"
            grad="cyan"
            x={120}
            top={150}
            size1={44}
            size2={58}
            at1={6}
            at2={20}
          />
        </Series.Sequence>

        {/* ================================================================= */}
        {/* BEAT 3: THE BALANCED SWEET SPOT — NEON (Z=10) */}
        {/* ================================================================= */}
        <Series.Sequence durationInFrames={durs[2] ?? 360}>
          <ShotFX dur={durs[2] ?? 360} inFx="whip" outFx="zoom">
            <PushIn dur={durs[2] ?? 360} from={1.0} to={1.05} dy={-6}>
              <Atmosphere mode="testingLab" glowColor="rgba(236, 72, 153, 0.25)" />

              {/* Neon Dynamic Thinking Hero */}
              <PeriodicTable25D mode="neon" at={4} />
            </PushIn>
          </ShotFX>

          {/* Keyword Titles */}
          <KeywordTitle
            l1="Neon (Z = 10)"
            l2="Balanced Powerhouse"
            grad="pink"
            x={120}
            top={150}
            size1={44}
            size2={58}
            at1={6}
            at2={20}
          />
        </Series.Sequence>

        {/* ================================================================= */}
        {/* BEAT 4: HEAVY REASONING POWERHOUSE — CARBON (Z=6) */}
        {/* ================================================================= */}
        <Series.Sequence durationInFrames={durs[3] ?? 360}>
          <ShotFX dur={durs[3] ?? 360} inFx="whip" outFx="zoom">
            <PushIn dur={durs[3] ?? 360} from={1.0} to={1.05} dy={-6}>
              <Atmosphere mode="windPhysics" glowColor="rgba(245, 158, 11, 0.22)" />

              {/* Carbon Tetrahedral Covalent Bond Hero */}
              <PeriodicTable25D mode="carbon" at={4} />
            </PushIn>
          </ShotFX>

          {/* Keyword Titles */}
          <KeywordTitle
            l1="Carbon (Z = 6)"
            l2="Deep Reasoning Brain"
            grad="gold"
            x={120}
            top={150}
            size1={44}
            size2={58}
            at1={6}
            at2={20}
          />
        </Series.Sequence>

        {/* ================================================================= */}
        {/* BEAT 5: THE CLOUD FLAGSHIPS — GROUP 18 NOBLE GASES (ARGON Z=18) */}
        {/* ================================================================= */}
        <Series.Sequence durationInFrames={durs[4] ?? 360}>
          <ShotFX dur={durs[4] ?? 360} inFx="zoom" outFx="zoom">
            <PushIn dur={durs[4] ?? 360} from={1.0} to={1.05} dy={-6}>
              <Atmosphere mode="smogCity" glowColor="rgba(16, 185, 129, 0.25)" />

              {/* Group 18 Noble Gases Hero */}
              <PeriodicTable25D mode="noble" at={4} />
            </PushIn>
          </ShotFX>

          {/* Keyword Titles */}
          <KeywordTitle
            l1="Group 18 Noble Gases"
            l2="Zero-Drift Cloud Flagships"
            grad="green"
            x={120}
            top={150}
            size1={44}
            size2={58}
            at1={6}
            at2={20}
          />
        </Series.Sequence>

        {/* ================================================================= */}
        {/* BEAT 6: LADDER VS MAP — PARETO ECOSYSTEM & AUDIENCE POLL */}
        {/* ================================================================= */}
        <Series.Sequence durationInFrames={durs[5] ?? 360}>
          <ShotFX dur={durs[5] ?? 360} inFx="zoom" outFx="cut">
            <PushIn dur={durs[5] ?? 360} from={1.0} to={1.04} dy={-4}>
              <Atmosphere mode="testingLab" glowColor="rgba(6, 182, 212, 0.2)" />

              {/* 4 Elemental Models Pareto Map + Community Poll */}
              <PeriodicTable25D mode="bonding" at={4} />
            </PushIn>
          </ShotFX>

          {/* Keyword Titles */}
          <KeywordTitle
            l1="Ladder vs Map"
            l2="Choose Right Element!"
            grad="gold"
            x={120}
            top={150}
            size1={44}
            size2={58}
            at1={6}
            at2={20}
          />
        </Series.Sequence>
      </Series>

      {/* Burned-in Captions */}
      <Caption
        sentences={short.scenes.flatMap((s) => s.sentences)}
        mode="pop"
        safe={true}
      />

      {/* Follow chip animation across the entire video */}
      <FollowChip total={short.total} at="bottom" />

      {/* Audio Layer: Voice, SFX, and Music */}
      <AudioLayer
        data={short}
        voice={voice}
        sfx={sfx}
        music={music}
        musicVolume={musicVolume}
        sfxVolume={sfxVolume}
      />
    </AbsoluteFill>
  );
};
