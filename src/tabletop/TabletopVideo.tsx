import React from "react";
import { AbsoluteFill, Series, staticFile, useVideoConfig } from "remotion";
import { Short } from "../types";
import { Board } from "./Board";
import { PushIn } from "./PushIn";
import { Prop } from "./Prop";
import { KeywordTitle } from "./KeywordTitle";
import { Tag } from "./Tag";
import { Thread } from "./Thread";
import { Magnifier } from "./Magnifier";
import { Tick } from "./Tick";
import { Burst } from "./Burst";
import { ShotFX } from "./ShotFX";
import { AudioLayer } from "../components/AudioLayer";

export type TabletopVideoProps = {
  short: Short;
  voice?: boolean;
  music?: boolean;
  sfx?: boolean;
  musicVolume?: number;
  sfxVolume?: number;
};

export const TabletopVideo: React.FC<TabletopVideoProps> = ({
  short,
  voice = true,
  music = true,
  sfx = true,
  musicVolume = 1,
  sfxVolume = 1,
}) => {
  const { fps } = useVideoConfig();

  // Asset paths
  const locketImg = "pollution-locket-tech/art/locket-hero.png";
  const handImg = "pollution-locket-tech/art/hand.png";
  const scissorsImg = "pollution-locket-tech/art/scissors.png";
  const labBoxImg = "pollution-locket-tech/art/lab-chamber.png";
  const lungsImg = "pollution-locket-tech/art/lungs.png";
  const n95Img = "pollution-locket-tech/art/n95-mask.png";
  const n95MacroImg = "pollution-locket-tech/art/n95-weave-macro.png";

  // Calculate durations for each of the 6 scenes
  const scenes = short.scenes;
  const durs = scenes.map((s, i) => {
    const nextStart = i + 1 < scenes.length ? scenes[i + 1].start : short.total;
    return Math.max(30, Math.round((nextStart - s.start) * fps));
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <Series>
        {/* ================================================================= */}
        {/* SHOT 1: THE MYTH HOOK (Teal Tabletop & Kalava Thread)            */}
        {/* ================================================================= */}
        <Series.Sequence durationInFrames={durs[0] ?? 473}>
          <ShotFX dur={durs[0] ?? 473} inFx="cut" outFx="zoom">
            <PushIn dur={durs[0] ?? 473} from={1.0} to={1.05} dy={-10}>
              <Board world="teal" />

              {/* Red Kalava Thread Tangling */}
              <Thread
                at={15}
                draw={28}
                width={8}
                segments={[
                  { d: "M 200 1200 C 350 900, 420 1150, 540 920 C 660 700, 780 1000, 840 850" },
                  { d: "M 540 920 C 480 820, 360 840, 420 740 C 480 640, 620 660, 560 560" },
                ]}
              />

              {/* Locket Hero Prop */}
              <Prop src={locketImg} x={370} y={540} w={340} at={10} enter="drop" rot={-4} z={5} />

              {/* Indian Hand Sliding in */}
              <Prop src={handImg} x={380} y={1020} w={720} at={25} enter="slideB" rot={-5} z={10} />

              {/* Kraft Tag */}
              <Tag text="3-FOOT BUBBLE?" x={130} y={1080} at={150} rot={-8} w={360} />
            </PushIn>
          </ShotFX>

          {/* Keyword Titles */}
          <KeywordTitle l1="Delhi Air" l2="500+ AQI" grad="gold" at1={15} at2={32} out={140} />
          <KeywordTitle l1="Wearable Locket" l2="₹3,000 Gimmick?" grad="gold" at1={147} at2={168} out={300} />
          <KeywordTitle l1="Big Confusion" l2="Let's Untangle It" grad="cyan" at1={307} at2={328} wipe />
        </Series.Sequence>

        {/* ================================================================= */}
        {/* SHOT 2: LAB CHAMBER TRICK (Mustard Board)                         */}
        {/* ================================================================= */}
        <Series.Sequence durationInFrames={durs[1] ?? 397}>
          <ShotFX dur={durs[1] ?? 397} inFx="zoom" outFx="whip">
            <PushIn dur={durs[1] ?? 397} from={1.0} to={1.05}>
              <Board world="mustard" />

              {/* Acrylic Test Chamber Cube with Smoke */}
              <Prop src={labBoxImg} x={160} y={480} w={760} at={10} enter="drop" rot={0} z={4} />

              {/* Locket inside the Chamber */}
              <Prop src={locketImg} x={440} y={620} w={200} at={20} enter="pop" rot={2} z={6} />

              {/* Kraft Tag: SEALED LAB ONLY */}
              <Tag text="SEALED LAB ONLY" x={140} y={1120} at={165} rot={-5} w={380} />
            </PushIn>
          </ShotFX>

          {/* Keyword Titles */}
          <KeywordTitle l1="Company Claim" l2="Sealed Box" grad="cyan" at1={24} at2={42} out={155} />
          <KeywordTitle l1="Zero Airflow" l2="Smoke Settles" grad="gold" at1={164} at2={182} out={250} />
          <KeywordTitle l1="Stagnant Air" l2="Ions Ground Soot" grad="cyan" at1={258} at2={276} wipe />
        </Series.Sequence>

        {/* ================================================================= */}
        {/* SHOT 3: OUTDOOR REALITY & SCISSORS CUT (Mustard Board)            */}
        {/* ================================================================= */}
        <Series.Sequence durationInFrames={durs[2] ?? 423}>
          <ShotFX dur={durs[2] ?? 423} inFx="whip" outFx="zoom">
            <PushIn dur={durs[2] ?? 423} from={1.0} to={1.05}>
              <Board world="mustard" />

              {/* Red Thread Connecting Locket to Bubble */}
              <Thread
                at={10}
                draw={18}
                cutAt={165}
                width={8}
                segments={[
                  { d: "M 220 860 Q 420 720 620 840", fallsOnCut: false },
                  { d: "M 620 840 Q 740 920 880 820", fallsOnCut: true },
                ]}
              />

              {/* Wearable Locket */}
              <Prop src={locketImg} x={160} y={620} w={300} at={10} enter="pop" rot={-6} z={5} />

              {/* Scissors Sliding in from Right to SNIP */}
              <Prop src={scissorsImg} x={480} y={720} w={420} at={145} enter="slideR" rot={-15} z={12} />

              {/* Kraft Tag: BUBBLE POPS */}
              <Tag text="BUBBLE POPS" x={140} y={1120} at={290} rot={-7} w={360} />
            </PushIn>
          </ShotFX>

          {/* Keyword Titles */}
          <KeywordTitle l1="Real Outdoors" l2="No Link" grad="pink" at1={24} at2={44} out={120} wipe />
          <KeywordTitle l1="2 KM/H Breeze" l2="Blows Ions Away" grad="red" at1={128} at2={150} out={280} />
          <KeywordTitle l1="Wind Dispersal" l2="Bubble Collapses" grad="red" at1={290} at2={310} wipe />
        </Series.Sequence>

        {/* ================================================================= */}
        {/* SHOT 4: LUNG DANGER (Micro World)                                 */}
        {/* ================================================================= */}
        <Series.Sequence durationInFrames={durs[3] ?? 391}>
          <ShotFX dur={durs[3] ?? 391} inFx="zoom" outFx="whip">
            <PushIn dur={durs[3] ?? 391} from={1.0} to={1.06}>
              <Board world="micro" />

              {/* Anatomical Human Lungs */}
              <Prop src={lungsImg} x={160} y={540} w={760} at={10} enter="pop" rot={0} z={5} />

              {/* Inhaled Soot Particle Bursts */}
              <Burst
                src="stickers/droplet.png"
                x={540}
                y={580}
                at={25}
                n={18}
                spread={120}
                gravity={2.0}
                life={34}
                size={20}
                seed="lungs-soot-1"
              />
              <Burst
                src="stickers/droplet.png"
                x={540}
                y={640}
                at={160}
                n={24}
                spread={150}
                gravity={2.2}
                life={38}
                size={24}
                seed="lungs-soot-2"
              />

              {/* Kraft Tag: ZERO FILTER */}
              <Tag text="ZERO FILTER" x={140} y={1140} at={165} rot={-6} w={360} />
            </PushIn>
          </ShotFX>

          {/* Keyword Titles */}
          <KeywordTitle l1="No Protection" l2="Soot In Lungs" grad="pink" at1={24} at2={44} out={150} />
          <KeywordTitle l1="PM 2.5 Particles" l2="In Bloodstream" grad="pink" at1={158} at2={180} out={265} />
          <KeywordTitle l1="Neck Purifier" l2="Zero Defense" grad="red" at1={272} at2={292} wipe />
        </Series.Sequence>

        {/* ================================================================= */}
        {/* SHOT 5: THE REAL N95 SOLUTION (Mustard Board)                     */}
        {/* ================================================================= */}
        <Series.Sequence durationInFrames={durs[4] ?? 525}>
          <ShotFX dur={durs[4] ?? 525} inFx="whip" outFx="zoom">
            <PushIn dur={durs[4] ?? 525} from={1.0} to={1.05}>
              <Board world="mustard" />

              {/* White Certified N95 Mask */}
              <Prop src={n95Img} x={140} y={520} w={560} at={15} enter="drop" rot={-4} z={5} />

              {/* Round Magnifier Circle Inspecting Electrostatic Weave */}
              <Magnifier src={n95MacroImg} cx={760} cy={780} r={190} at={200} zoom={1.2} />

              {/* Green Hand-Drawn Animated Checkmark */}
              <Tick x={320} y={660} at={385} size={260} color="#10B981" />

              {/* Kraft Tag: PROVEN SHIELD */}
              <Tag text="PROVEN SHIELD" x={140} y={1120} at={195} rot={-6} w={380} color="#059669" />
            </PushIn>
          </ShotFX>

          {/* Keyword Titles */}
          <KeywordTitle l1="Real Defense" l2="Certified N95" grad="green" at1={24} at2={48} out={190} />
          <KeywordTitle l1="Electrostatic Weave" l2="Physical Barrier" grad="green" at1={198} at2={224} out={370} />
          <KeywordTitle l1="95% Trap Rate" l2="Wind Independent" grad="green" at1={380} at2={404} wipe />
        </Series.Sequence>

        {/* ================================================================= */}
        {/* SHOT 6: BOOKEND TABLETOP CALLBACK (Teal Tabletop)                 */}
        {/* ================================================================= */}
        <Series.Sequence durationInFrames={durs[5] ?? 433}>
          <ShotFX dur={durs[5] ?? 433} inFx="zoom" outFx="cut">
            <PushIn dur={durs[5] ?? 433} from={1.0} to={1.05}>
              <Board world="teal" />

              {/* ₹3,000 Locket Pushed Aside to the Left */}
              <Prop src={locketImg} x={120} y={680} w={240} at={10} enter="fade" rot={18} z={4} />

              {/* N95 Mask in Center Right */}
              <Prop src={n95Img} x={440} y={540} w={480} at={15} enter="pop" rot={-5} z={6} />

              {/* Indian Hand Reaching in Firmly to Grab the N95 Mask */}
              <Prop src={handImg} x={360} y={940} w={740} at={25} enter="slideB" rot={-4} z={10} />

              {/* Kraft Tag: WEAR N95 */}
              <Tag text="WEAR N95" x={140} y={1100} at={160} rot={-8} w={340} color="#059669" />
            </PushIn>
          </ShotFX>

          {/* Keyword Titles */}
          <KeywordTitle l1="Don't Waste ₹3000" l2="On Gimmicks" grad="gold" at1={24} at2={44} out={150} />
          <KeywordTitle l1="Wear N95" l2="Stay Safe" grad="pink" at1={158} at2={180} out={260} />
          <KeywordTitle l1="At Your Home Too?" l2="Tell Us In Comments" grad="gold" at1={266} at2={290} wipe />
        </Series.Sequence>
      </Series>

      {/* Audio Synchronization */}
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
