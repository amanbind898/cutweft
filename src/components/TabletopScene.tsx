import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Board, PushIn, Prop, KeywordTitle, Tag, Thread, Magnifier, Tick, Burst } from "../tabletop";

export type TabletopBeat =
  | "mythHook"
  | "labChamber"
  | "outdoorCut"
  | "lungDanger"
  | "n95Solution"
  | "tableCallback";

export type TabletopSceneProps = {
  el: {
    kind: "tabletopScene";
    world: "teal" | "mustard" | "micro" | "blue" | "darkSlate";
    beat: TabletopBeat;
    height?: number;
  };
  at: number;
  starts: number[];
};

export const TabletopScene: React.FC<TabletopSceneProps> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Local frame relative to scene entrance
  const relFrame = Math.max(0, frame - Math.round(at * fps));
  const relSec = relFrame / fps;

  // Staggered relative frame triggers from sentence start offsets
  const fStart = (index: number, fallbackSec: number) => {
    const sAbs = starts[index];
    if (sAbs === undefined) return Math.round(fallbackSec * fps);
    return Math.max(0, Math.round((sAbs - at) * fps));
  };

  const f0 = 0;
  const f1 = fStart(1, 3.5);
  const f2 = fStart(2, 7.0);

  // Asset paths
  const locketImg = "pollution-locket-tech/art/locket-hero.png";
  const handImg = "pollution-locket-tech/art/hand.png";
  const scissorsImg = "pollution-locket-tech/art/scissors.png";
  const labBoxImg = "pollution-locket-tech/art/lab-chamber.png";
  const lungsImg = "pollution-locket-tech/art/lungs.png";
  const n95Img = "pollution-locket-tech/art/n95-mask.png";
  const n95MacroImg = "pollution-locket-tech/art/n95-weave-macro.png";

  const renderBeatContent = () => {
    switch (el.beat) {
      // -----------------------------------------------------------------------
      // BEAT 1: MYTH HOOK (Teal Tabletop)
      // -----------------------------------------------------------------------
      case "mythHook":
        return (
          <>
            {/* Red Kalava Thread Tangling */}
            <Thread
              at={f0 + 6}
              draw={28}
              width={8}
              segments={[
                { d: "M 200 1200 C 350 900, 420 1150, 540 920 C 660 700, 780 1000, 840 850" },
                { d: "M 540 920 C 480 820, 360 840, 420 740 C 480 640, 620 660, 560 560" },
              ]}
            />

            {/* Wearable Locket Dropping in */}
            <Prop
              src={locketImg}
              x={370}
              y={560}
              w={340}
              at={f0 + 4}
              enter="drop"
              rot={-4}
              z={5}
            />

            {/* Indian Hand Reaching in from Bottom Right */}
            <Prop
              src={handImg}
              x={380}
              y={1050}
              w={720}
              at={f0 + 8}
              enter="slideB"
              rot={-5}
              z={10}
            />

            {/* Handwritten Kraft Tag */}
            <Tag
              text="3-FOOT BUBBLE?"
              x={130}
              y={1080}
              at={f1 + 4}
              rot={-8}
              w={360}
            />

            {/* Signature Top-Left Keyword Titles */}
            <KeywordTitle
              l1="Delhi Air"
              l2="500+ AQI"
              grad="gold"
              at1={f0}
              at2={f0 + 12}
              out={f1 - 2}
            />
            <KeywordTitle
              l1="Wearable Locket"
              l2="₹3,000 Gimmick?"
              grad="gold"
              at1={f1}
              at2={f1 + 14}
              out={f2 - 2}
            />
            <KeywordTitle
              l1="Big Confusion"
              l2="Let's Untangle It"
              grad="cyan"
              at1={f2}
              at2={f2 + 12}
              wipe
            />
          </>
        );

      // -----------------------------------------------------------------------
      // BEAT 2: LAB CHAMBER TRICK (Mustard Board)
      // -----------------------------------------------------------------------
      case "labChamber":
        return (
          <>
            {/* Acrylic Test Chamber with Sealed Smoke */}
            <Prop
              src={labBoxImg}
              x={160}
              y={500}
              w={760}
              at={f0 + 4}
              enter="drop"
              rot={0}
              z={4}
            />

            {/* Locket inside the Chamber */}
            <Prop
              src={locketImg}
              x={440}
              y={640}
              w={200}
              at={f0 + 8}
              enter="pop"
              rot={2}
              z={6}
            />

            {/* Kraft Tag: SEALED LAB ONLY */}
            <Tag
              text="SEALED LAB ONLY"
              x={140}
              y={1140}
              at={f1 + 4}
              rot={-5}
              w={380}
            />

            {/* Signature Keyword Titles */}
            <KeywordTitle
              l1="Demo Video"
              l2="Sealed Acrylic Box"
              grad="cyan"
              at1={f0}
              at2={f0 + 12}
              out={f1 - 2}
            />
            <KeywordTitle
              l1="Zero Airflow"
              l2="Smoke Settles"
              grad="gold"
              at1={f1}
              at2={f1 + 14}
              out={f2 - 2}
            />
            <KeywordTitle
              l1="Stagnant Air"
              l2="Ions Ground Soot"
              grad="cyan"
              at1={f2}
              at2={f2 + 12}
              wipe
            />
          </>
        );

      // -----------------------------------------------------------------------
      // BEAT 3: OUTDOOR REALITY & SCISSORS CUT (Mustard Board)
      // -----------------------------------------------------------------------
      case "outdoorCut": {
        const cutFrame = f1 + 8;
        return (
          <>
            {/* Red Thread Connecting Locket to Bubble */}
            <Thread
              at={f0 + 2}
              draw={16}
              cutAt={cutFrame}
              width={8}
              segments={[
                { d: "M 220 860 Q 420 720 620 840", fallsOnCut: false },
                { d: "M 620 840 Q 740 920 880 820", fallsOnCut: true },
              ]}
            />

            {/* Wearable Locket on the Left */}
            <Prop
              src={locketImg}
              x={160}
              y={620}
              w={300}
              at={f0 + 4}
              enter="pop"
              rot={-6}
              z={5}
            />

            {/* Scissors Sliding in to SNIP the Thread */}
            <Prop
              src={scissorsImg}
              x={480}
              y={720}
              w={420}
              at={cutFrame - 8}
              enter="slideR"
              rot={-15}
              z={12}
            />

            {/* Kraft Tag: BUBBLE POPS */}
            <Tag
              text="BUBBLE POPS"
              x={140}
              y={1140}
              at={f2 + 4}
              rot={-7}
              w={360}
            />

            {/* Signature Keyword Titles */}
            <KeywordTitle
              l1="Real Outdoors"
              l2="No Link"
              grad="pink"
              at1={f0}
              at2={f0 + 12}
              out={f1 - 2}
              wipe
            />
            <KeywordTitle
              l1="2 KM/H Breeze"
              l2="Blows Ions Away"
              grad="red"
              at1={f1}
              at2={f1 + 14}
              out={f2 - 2}
            />
            <KeywordTitle
              l1="Wind Dispersal"
              l2="Bubble Collapses"
              grad="red"
              at1={f2}
              at2={f2 + 12}
              wipe
            />
          </>
        );
      }

      // -----------------------------------------------------------------------
      // BEAT 4: LUNG DANGER (Micro World)
      // -----------------------------------------------------------------------
      case "lungDanger":
        return (
          <>
            {/* Anatomical Lungs with Soot Speckles */}
            <Prop
              src={lungsImg}
              x={160}
              y={560}
              w={760}
              at={f0 + 4}
              enter="pop"
              rot={0}
              z={5}
            />

            {/* Microscopic Particulate Inhalation Bursts */}
            <Burst
              src="stickers/droplet.png"
              x={540}
              y={580}
              at={f0 + 8}
              n={16}
              spread={120}
              gravity={2.0}
              life={32}
              size={18}
              seed="lungs-soot-1"
            />
            <Burst
              src="stickers/droplet.png"
              x={540}
              y={640}
              at={f1 + 4}
              n={20}
              spread={150}
              gravity={2.2}
              life={36}
              size={22}
              seed="lungs-soot-2"
            />

            {/* Kraft Tag: ZERO FILTER */}
            <Tag
              text="ZERO FILTER"
              x={140}
              y={1160}
              at={f1 + 6}
              rot={-6}
              w={360}
            />

            {/* Signature Keyword Titles */}
            <KeywordTitle
              l1="No Protection"
              l2="Soot In Lungs"
              grad="pink"
              at1={f0}
              at2={f0 + 12}
              out={f1 - 2}
            />
            <KeywordTitle
              l1="PM 2.5 Particles"
              l2="In Bloodstream"
              grad="pink"
              at1={f1}
              at2={f1 + 14}
              out={f2 - 2}
            />
            <KeywordTitle
              l1="Neck Purifier"
              l2="Zero Defense"
              grad="red"
              at1={f2}
              at2={f2 + 12}
              wipe
            />
          </>
        );

      // -----------------------------------------------------------------------
      // BEAT 5: REAL N95 SOLUTION (Mustard Board)
      // -----------------------------------------------------------------------
      case "n95Solution":
        return (
          <>
            {/* Pristine 3D N95 Mask Dropping in */}
            <Prop
              src={n95Img}
              x={140}
              y={540}
              w={560}
              at={f0 + 4}
              enter="drop"
              rot={-4}
              z={5}
            />

            {/* Round Magnifier Circle Inspecting Electrostatic Weave */}
            <Magnifier
              src={n95MacroImg}
              cx={760}
              cy={780}
              r={190}
              at={f1 + 6}
              zoom={1.2}
            />

            {/* Red Hand-Drawn Tick Slamming onto the Mask */}
            <Tick
              x={320}
              y={680}
              at={f2 + 4}
              size={260}
              color="#10B981"
            />

            {/* Kraft Tag: PROVEN SHIELD */}
            <Tag
              text="PROVEN SHIELD"
              x={140}
              y={1140}
              at={f1 + 4}
              rot={-6}
              w={380}
              color="#059669"
            />

            {/* Signature Keyword Titles */}
            <KeywordTitle
              l1="Real Defense"
              l2="Certified N95"
              grad="green"
              at1={f0}
              at2={f0 + 12}
              out={f1 - 2}
            />
            <KeywordTitle
              l1="Electrostatic Weave"
              l2="Physical Barrier"
              grad="green"
              at1={f1}
              at2={f1 + 14}
              out={f2 - 2}
            />
            <KeywordTitle
              l1="95% Trap Rate"
              l2="Wind Independent"
              grad="green"
              at1={f2}
              at2={f2 + 12}
              wipe
            />
          </>
        );

      // -----------------------------------------------------------------------
      // BEAT 6: TABLETOP CALLBACK & CTA (Teal Tabletop - Bookend)
      // -----------------------------------------------------------------------
      case "tableCallback":
        return (
          <>
            {/* Old Locket Pushed Aside to the Left */}
            <Prop
              src={locketImg}
              x={120}
              y={680}
              w={240}
              at={f0 + 2}
              enter="fade"
              rot={18}
              z={4}
            />

            {/* N95 Mask in the Center Right */}
            <Prop
              src={n95Img}
              x={440}
              y={560}
              w={480}
              at={f0 + 4}
              enter="pop"
              rot={-5}
              z={6}
            />

            {/* Indian Hand Reaching Firmly for the N95 Mask */}
            <Prop
              src={handImg}
              x={360}
              y={960}
              w={740}
              at={f0 + 6}
              enter="slideB"
              rot={-4}
              z={10}
            />

            {/* Kraft Tag: REAL SAFETY */}
            <Tag
              text="WEAR N95"
              x={140}
              y={1120}
              at={f1 + 4}
              rot={-8}
              w={340}
              color="#059669"
            />

            {/* Signature Keyword Titles */}
            <KeywordTitle
              l1="Don't Waste ₹3000"
              l2="On Gimmicks"
              grad="gold"
              at1={f0}
              at2={f0 + 12}
              out={f1 - 2}
            />
            <KeywordTitle
              l1="Wear N95"
              l2="Stay Safe"
              grad="pink"
              at1={f1}
              at2={f1 + 14}
              out={f2 - 2}
            />
            <KeywordTitle
              l1="At Your Home Too?"
              l2="Tell Us In Comments"
              grad="gold"
              at1={f2}
              at2={f2 + 12}
              wipe
            />
          </>
        );
    }
  };

  return (
    <AbsoluteFill data-bleed style={{ overflow: "hidden" }}>
      {/* Coloured World Board */}
      <Board world={el.world} />

      {/* Slow Camera Move on Every Shot */}
      <PushIn dur={180} from={1.0} to={1.05} dy={-10}>
        {renderBeatContent()}
      </PushIn>
    </AbsoluteFill>
  );
};
