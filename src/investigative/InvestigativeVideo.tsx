import React from "react";
import { AbsoluteFill, Audio, Sequence, Series, staticFile, useVideoConfig } from "remotion";
import { Short } from "../types";
import { Atmosphere } from "./Atmosphere";
import { TelemetryCard } from "./TelemetryCard";
import { Highlighter } from "./Highlighter";
import { WindDispersal } from "./WindDispersal";
import { SplitVerdictCard } from "./SplitVerdictCard";
import { HeaderHUD } from "./HeaderHUD";
import { ChamberWithLocket } from "./ChamberWithLocket";
import { LungsInfiltration } from "./LungsInfiltration";
import { Prop, KeywordTitle, Magnifier, Tick, Burst, PushIn, ShotFX } from "../tabletop";
import { Caption } from "../components/Caption";
import { AudioLayer } from "../components/AudioLayer";

export type InvestigativeVideoProps = {
  short: Short;
  voice?: boolean;
  music?: boolean;
  sfx?: boolean;
  musicVolume?: number;
  sfxVolume?: number;
};

export const InvestigativeVideo: React.FC<InvestigativeVideoProps> = ({
  short,
  voice = true,
  music = true,
  sfx = true,
  musicVolume = 1,
  sfxVolume = 1,
}) => {
  const { fps } = useVideoConfig();

  // Assets
  const locketHeroImg = "pollution-locket-tech/art/locket.png";
  const locketManImg = "pollution-locket-tech/art/lcoket-man.png";
  const labBoxImg = "pollution-locket-tech/art/lab-chamber.png";
  const lungsImg = "pollution-locket-tech/art/lungs.png";
  const n95Img = "pollution-locket-tech/art/n95-mask.png";
  const n95MacroImg = "pollution-locket-tech/art/n95-weave-macro.png";
  const smogBg = "pollution-locket-tech/art/delhi-smog-bg.jpg";

  // Durations
  const scenes = short.scenes;
  const durs = scenes.map((s, i) => {
    const nextStart = i + 1 < scenes.length ? scenes[i + 1].start : short.total;
    return Math.max(30, Math.round((nextStart - s.start) * fps));
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#020617", overflow: "hidden" }}>
      {/* Top Header HUD */}
      <HeaderHUD category="INVESTIGATIVE · PRODUCT MYTH" handle={short.handle} />

      <Series>
        {/* ================================================================= */}
        {/* BEAT 1: THE CRISIS HOOK (Real Delhi Smog + AQI Telemetry + Commuter + Hero Locket) */}
        {/* ================================================================= */}
        <Series.Sequence durationInFrames={durs[0] ?? 349}>
          <ShotFX dur={durs[0] ?? 349} inFx="cut" outFx="zoom">
            <PushIn dur={durs[0] ?? 349} from={1.0} to={1.05} dy={-10}>
              <Atmosphere mode="smogCity" plateSrc={smogBg} />

              {/* Commuter wearing locket in Delhi smog (Hook frames 0-108) */}
              <Prop src={locketManImg} x={140} y={640} w={800} at={5} enter="drop" z={10} exitAt={108} />

              {/* Dramatic Macro Hero Locket Debut (Sentence 2: frame 110) */}
              <Prop src={locketHeroImg} x={290} y={540} w={500} at={110} enter="drop" rot={-3} z={15} />

              {/* Telemetry Card: AQI 500+ Alert (Top-Right HUD, exits at 108) */}
              <TelemetryCard
                label="DELHI AIR QUALITY"
                value="518"
                unit="AQI · HAZARDOUS"
                tone="danger"
                x={540}
                y={220}
                w={420}
                at={15}
                out={108}
                countFrom={120}
                countTo={518}
              />
            </PushIn>
          </ShotFX>

          {/* Keyword Titles */}
          <KeywordTitle
            l1="Delhi Smog"
            l2="500+ AQI"
            grad="gold"
            x={120}
            top={220}
            size1={66}
            size2={86}
            at1={12}
            at2={26}
            out={108}
          />
          <KeywordTitle
            l1="Wearable Locket"
            l2="₹3,000 Gimmick?"
            grad="gold"
            x={120}
            top={220}
            size1={66}
            size2={86}
            at1={110}
            at2={128}
            out={225}
          />
          <KeywordTitle
            l1="Company Claim"
            l2="3-Foot Clean Bubble?"
            grad="cyan"
            x={120}
            top={220}
            size1={66}
            size2={84}
            at1={225}
            at2={248}
            wipe
          />

          {/* Synchronized Sound Effects for Beat 1 */}
          {sfx && (
            <>
              {/* AQI 518 Hazard Alert */}
              <Sequence from={15} durationInFrames={35}>
                <Audio src={staticFile("audio/sfx/alert.wav")} volume={0.35 * sfxVolume} />
              </Sequence>
              {/* ₹3,000 Locket reveal pop */}
              <Sequence from={110} durationInFrames={40}>
                <Audio src={staticFile("audio/sfx/tick.wav")} volume={0.5 * sfxVolume} />
              </Sequence>
            </>
          )}
        </Series.Sequence>

        {/* ================================================================= */}
        {/* BEAT 2: THE LAB CHAMBER TRICK (Testing Lab + Highlighter Swipe)   */}
        {/* ================================================================= */}
        <Series.Sequence durationInFrames={durs[1] ?? 303}>
          <ShotFX dur={durs[1] ?? 303} inFx="zoom" outFx="whip">
            <PushIn dur={durs[1] ?? 303} from={1.0} to={1.05}>
              <Atmosphere mode="testingLab" />

              {/* Lab Test Chamber with Locket inside transparent glass */}
              <ChamberWithLocket x={140} y={490} w={800} at={10} locketAt={20} />

              {/* Telemetry Card: 0.0 KM/H Airflow (Positioned cleanly below title, out at 125) */}
              <TelemetryCard
                label="CHAMBER AIRFLOW"
                value="0.0"
                unit="KM/H (STAGNANT)"
                tone="cyan"
                x={120}
                y={365}
                w={450}
                at={15}
                out={125}
              />

              {/* Vox-Style Evidence Highlighter */}
              <Highlighter
                title="MANUFACTURER LAB TEST"
                source="SEALED CUBE DEMO"
                textPrefix="Smoke clears inside closed box with"
                highlightText="ZERO AIRFLOW"
                textSuffix="allowing ions to settle."
                x={120}
                y={1160}
                w={840}
                at={129}
                highlightAt={145}
              />
            </PushIn>
          </ShotFX>

          {/* Keyword Titles (Top-Left) */}
          <KeywordTitle
            l1="Demo Video"
            l2="Sealed Box Trick"
            grad="cyan"
            x={120}
            top={210}
            size1={64}
            size2={82}
            at1={24}
            at2={42}
            out={125}
          />
          <KeywordTitle
            l1="Zero Airflow"
            l2="Smoke Settles"
            grad="gold"
            x={120}
            top={210}
            size1={64}
            size2={82}
            at1={129}
            at2={148}
            out={195}
          />
          <KeywordTitle
            l1="Stagnant Air"
            l2="Ions Ground Soot"
            grad="cyan"
            x={120}
            top={210}
            size1={64}
            size2={82}
            at1={197}
            at2={218}
            wipe
          />

          {/* Synchronized Sound Effects for Beat 2 */}
          {sfx && (
            <Sequence from={145} durationInFrames={40}>
              <Audio src={staticFile("audio/sfx/whoosh.mp3")} volume={0.35 * sfxVolume} />
            </Sequence>
          )}
        </Series.Sequence>

        {/* ================================================================= */}
        {/* BEAT 3: OUTDOOR WIND PHYSICS FAILURE (Real Breeze Simulation)     */}
        {/* ================================================================= */}
        <Series.Sequence durationInFrames={durs[2] ?? 350}>
          <ShotFX dur={durs[2] ?? 350} inFx="whip" outFx="zoom">
            <PushIn dur={durs[2] ?? 350} from={1.0} to={1.05}>
              <Atmosphere mode="windPhysics" />

              {/* Commuter standing centered outdoors in breeze */}
              <Prop src={locketManImg} x={180} y={660} w={720} at={10} enter="pop" z={8} />

              {/* Dynamic Streamlines & Collapsing Bubble Centered on Commuter (blowAt = 109) */}
              <WindDispersal at={10} blowAt={109} centerX={540} centerY={820} />

              {/* Telemetry Card: Outdoor Breeze Speed (Exits at 105 before title 2) */}
              <TelemetryCard
                label="OUTDOOR BREEZE"
                value="2.0"
                unit="KM/H"
                tone="danger"
                x={540}
                y={360}
                w={420}
                at={15}
                out={105}
              />
            </PushIn>
          </ShotFX>

          {/* Keyword Titles (Top-Left) */}
          <KeywordTitle
            l1="Real Outdoors"
            l2="No Protection"
            grad="pink"
            x={120}
            top={210}
            size1={64}
            size2={82}
            at1={24}
            at2={44}
            out={105}
            wipe
          />
          <KeywordTitle
            l1="2 KM/H Breeze"
            l2="Blows Ions Away"
            grad="red"
            x={120}
            top={210}
            size1={64}
            size2={82}
            at1={109}
            at2={130}
            out={250}
          />
          <KeywordTitle
            l1="Wind Dispersal"
            l2="Bubble Collapses"
            grad="red"
            x={120}
            top={210}
            size1={64}
            size2={82}
            at1={253}
            at2={275}
            wipe
          />

          {/* Synchronized Sound Effects for Beat 3 */}
          {sfx && (
            <>
              {/* Breeze speed telemetry alert cue */}
              <Sequence from={15} durationInFrames={35}>
                <Audio src={staticFile("audio/sfx/alert.wav")} volume={0.35 * sfxVolume} />
              </Sequence>
              {/* Bubble POP sound + Wind Gust whoosh at exact blowAt = 109 */}
              <Sequence from={109} durationInFrames={45}>
                <Audio src={staticFile("audio/sfx/tick.wav")} volume={0.95 * sfxVolume} />
                <Audio src={staticFile("audio/sfx/whoosh.mp3")} volume={0.55 * sfxVolume} />
              </Sequence>
            </>
          )}
        </Series.Sequence>

        {/* ================================================================= */}
        {/* BEAT 4: BIOLOGICAL INFILTRATION (Microscopic Respiratory Danger)   */}
        {/* ================================================================= */}
        <Series.Sequence durationInFrames={durs[3] ?? 391}>
          <ShotFX dur={durs[3] ?? 391} inFx="zoom" outFx="whip">
            <PushIn dur={durs[3] ?? 391} from={1.0} to={1.06}>
              <Atmosphere mode="macroOrgan" />

              {/* Anatomical Human Lungs with Trachea Airway Particle Infiltration */}
              <LungsInfiltration at={10} />

              {/* Telemetry Card: PM2.5 Infiltration (Below title level) */}
              <TelemetryCard
                label="PARTICLE SIZE"
                value="2.5"
                unit="MICRONS (DEEP LUNG)"
                tone="danger"
                x={540}
                y={360}
                w={420}
                at={15}
              />
            </PushIn>
          </ShotFX>

          {/* Keyword Titles (Top-Left) */}
          <KeywordTitle
            l1="No Defense"
            l2="Soot In Lungs"
            grad="pink"
            x={120}
            top={210}
            size1={64}
            size2={82}
            at1={24}
            at2={44}
            out={120}
          />
          <KeywordTitle
            l1="PM 2.5 Particles"
            l2="In Bloodstream"
            grad="pink"
            x={120}
            top={210}
            size1={64}
            size2={82}
            at1={124}
            at2={144}
            out={200}
          />
          <KeywordTitle
            l1="Neck Purifier"
            l2="Zero Protection"
            grad="red"
            x={120}
            top={210}
            size1={64}
            size2={82}
            at1={204}
            at2={224}
            wipe
          />

          {/* Synchronized Sound Effects for Beat 4 */}
          {sfx && (
            <Sequence from={15} durationInFrames={35}>
              <Audio src={staticFile("audio/sfx/alert.wav")} volume={0.35 * sfxVolume} />
            </Sequence>
          )}
        </Series.Sequence>

        {/* ================================================================= */}
        {/* BEAT 5: THE REAL ENGINEERING FIX (Certified N95 Mask + Micro Weave) */}
        {/* ================================================================= */}
        <Series.Sequence durationInFrames={durs[4] ?? 482}>
          <ShotFX dur={durs[4] ?? 482} inFx="whip" outFx="zoom">
            <PushIn dur={durs[4] ?? 482} from={1.0} to={1.05}>
              <Atmosphere mode="testingLab" />

              {/* Pristine 3D Certified N95 Mask */}
              <Prop src={n95Img} x={140} y={520} w={560} at={15} enter="drop" rot={-4} z={10} />

              {/* Round Magnifier Circle Inspecting Electrostatic Weave (relFrame 202) */}
              <Magnifier src={n95MacroImg} cx={760} cy={780} r={190} at={202} zoom={1.2} />

              {/* Green Hand-Drawn Animated Checkmark Slamming Onto Mask (relFrame 355) */}
              <Tick x={320} y={660} at={355} size={260} color="#10B981" />

              {/* Telemetry Card: 95% Filtration (Below title level) */}
              <TelemetryCard
                label="FILTRATION EFFICIENCY"
                value="95%"
                unit="NIOSH CERTIFIED"
                tone="safe"
                x={540}
                y={360}
                w={420}
                at={15}
                countFrom={0}
                countTo={95}
              />
            </PushIn>
          </ShotFX>

          {/* Keyword Titles (Top-Left) */}
          <KeywordTitle
            l1="Real Defense"
            l2="Certified N95"
            grad="green"
            x={120}
            top={220}
            size1={64}
            size2={82}
            at1={24}
            at2={48}
            out={198}
          />
          <KeywordTitle
            l1="Electrostatic Weave"
            l2="Physical Barrier"
            grad="green"
            x={120}
            top={220}
            size1={64}
            size2={82}
            at1={202}
            at2={228}
            out={350}
          />
          <KeywordTitle
            l1="95% Trap Rate"
            l2="Wind Independent"
            grad="green"
            x={120}
            top={220}
            size1={64}
            size2={82}
            at1={355}
            at2={378}
            wipe
          />

          {/* Synchronized Sound Effects for Beat 5 */}
          {sfx && (
            <>
              {/* Magnifier reveal */}
              <Sequence from={202} durationInFrames={40}>
                <Audio src={staticFile("audio/sfx/whoosh.mp3")} volume={0.35 * sfxVolume} />
              </Sequence>
              {/* Green Checkmark slam */}
              <Sequence from={355} durationInFrames={40}>
                <Audio src={staticFile("audio/sfx/ding.mp3")} volume={0.65 * sfxVolume} />
                <Audio src={staticFile("audio/sfx/tick.wav")} volume={0.5 * sfxVolume} />
              </Sequence>
            </>
          )}
        </Series.Sequence>

        {/* ================================================================= */}
        {/* BEAT 6: THE EVIDENCE VERDICT (Split Comparison + Clear Advice)    */}
        {/* ================================================================= */}
        <Series.Sequence durationInFrames={durs[5] ?? 408}>
          <ShotFX dur={durs[5] ?? 408} inFx="zoom" outFx="cut">
            <PushIn dur={durs[5] ?? 408} from={1.0} to={1.05}>
              <Atmosphere mode="evidenceSplit" />

              {/* Split-Screen Evidence Verdict Card (stampAt = 140) */}
              <SplitVerdictCard at={15} stampAt={140} />
            </PushIn>
          </ShotFX>

          {/* Keyword Titles (Top-Left) */}
          <KeywordTitle
            l1="Don't Waste ₹3000"
            l2="On Gimmicks"
            grad="gold"
            x={120}
            top={220}
            size1={64}
            size2={82}
            at1={24}
            at2={44}
            out={136}
          />
          <KeywordTitle
            l1="Wear N95"
            l2="Stay Safe"
            grad="pink"
            x={120}
            top={220}
            size1={64}
            size2={82}
            at1={140}
            at2={160}
            out={255}
          />
          <KeywordTitle
            l1="Save Your Lungs"
            l2="Share This"
            grad="gold"
            x={120}
            top={220}
            size1={64}
            size2={82}
            at1={260}
            at2={282}
            wipe
          />

          {/* Synchronized Sound Effects for Beat 6 */}
          {sfx && (
            <>
              {/* USELESS stamp slam */}
              <Sequence from={140} durationInFrames={40}>
                <Audio src={staticFile("audio/sfx/impact.wav")} volume={0.75 * sfxVolume} />
              </Sequence>
              {/* PROVEN stamp slam with positive chime */}
              <Sequence from={148} durationInFrames={40}>
                <Audio src={staticFile("audio/sfx/impact.wav")} volume={0.6 * sfxVolume} />
                <Audio src={staticFile("audio/sfx/ding.mp3")} volume={0.55 * sfxVolume} />
              </Sequence>
            </>
          )}
        </Series.Sequence>
      </Series>

      {/* Burned-in Voice Captions (Bottom-Anchored at y: 1650) */}
      <Caption sentences={short.scenes.flatMap((s) => s.sentences)} mode="pop" safe />

      {/* Synchronized Audio Layer */}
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
