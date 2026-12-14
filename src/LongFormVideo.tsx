import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { shorts } from "./data";
import { theme } from "./theme";
import { LongFormChrome } from "./components/longform/LongFormChrome";
import { LongFormCaption } from "./components/longform/LongFormCaption";
import { Ch1Origin } from "./components/longform/Ch1Origin";
import { Ch2WebPillars } from "./components/longform/Ch2WebPillars";
import { V8EngineParallax } from "./components/V8EngineParallax";
import { Ch5Ecosystem } from "./components/longform/Ch5Ecosystem";
import { AudioLayer } from "./components/AudioLayer";

export const longFormSchema = z.object({
  short: z.string().default("how-javascript-works"),
  voice: z.boolean().default(true),
  sfx: z.boolean().default(true),
  music: z.boolean().default(true),
  captions: z.boolean().default(true),
  musicVolume: z.number().min(0).max(1).default(0.8),
  sfxVolume: z.number().min(0).max(1).default(1),
});

export type LongFormProps = z.infer<typeof longFormSchema>;

export const LongFormVideo: React.FC<LongFormProps> = ({
  short = "how-javascript-works",
  voice = true,
  sfx = true,
  music = true,
  captions = true,
  musicVolume = 0.8,
  sfxVolume = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const data = shorts[short];
  if (!data) {
    return (
      <AbsoluteFill style={{ backgroundColor: theme.bg, color: "#fff", display: "flex", justifyContent: "center", alignItems: "center" }}>
        Short not found: {short}
      </AbsoluteFill>
    );
  }

  // Active scene/chapter determination
  const activeSceneIndex = data.scenes.findIndex((sc) => t >= sc.start && t < sc.end);
  const currentChapterIdx = Math.max(0, activeSceneIndex);
  const currentChapter = data.scenes[currentChapterIdx];
  const chapterTitle = currentChapter?.heading ?? currentChapter?.tag ?? "DEEP DIVE";

  const allSentences = data.scenes.flatMap((sc) => sc.sentences);

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg }}>
      {/* CHAPTER 1: THE ORIGIN & 10-DAY PROTOTYPE */}
      {data.scenes[0] && (
        <Sequence
          from={Math.round(data.scenes[0].start * fps)}
          durationInFrames={Math.round((data.scenes[0].end - data.scenes[0].start) * fps)}
        >
          <Ch1Origin />
        </Sequence>
      )}

      {/* CHAPTER 2: THE 3 PILLARS (HTML, CSS, JS) */}
      {data.scenes[1] && (
        <Sequence
          from={Math.round(data.scenes[1].start * fps)}
          durationInFrames={Math.round((data.scenes[1].end - data.scenes[1].start) * fps)}
        >
          <Ch2WebPillars />
        </Sequence>
      )}

      {/* CHAPTER 3: INSIDE V8 ENGINE (LEXER & AST GRAPH) */}
      {data.scenes[2] && (
        <Sequence
          from={Math.round(data.scenes[2].start * fps)}
          durationInFrames={Math.round((data.scenes[2].end - data.scenes[2].start) * fps)}
        >
          <V8EngineParallax phase="ast" />
        </Sequence>
      )}

      {/* CHAPTER 4: JIT EXECUTION (IGNITION & TURBOFAN) */}
      {data.scenes[3] && (
        <Sequence
          from={Math.round(data.scenes[3].start * fps)}
          durationInFrames={Math.round((data.scenes[3].end - data.scenes[3].start) * fps)}
        >
          <V8EngineParallax phase="jit" />
        </Sequence>
      )}

      {/* CHAPTER 5: BEYOND THE BROWSER & EVENT LOOP TEASER */}
      {data.scenes[4] && (
        <Sequence
          from={Math.round(data.scenes[4].start * fps)}
          durationInFrames={Math.round((data.scenes[4].end - data.scenes[4].start) * fps)}
        >
          <Ch5Ecosystem />
        </Sequence>
      )}

      {/* 16:9 Long-Form Captions */}
      {captions && <LongFormCaption sentences={allSentences} />}

      {/* 16:9 Chrome HUD: Chapter Title, Telemetry, Progress */}
      <LongFormChrome
        handle={data.handle}
        seriesTitle="JS UNDER THE HOOD · DEEP DIVE"
        chapterTitle={chapterTitle}
        chapterIndex={currentChapterIdx}
        totalChapters={data.scenes.length}
        totalDuration={data.total}
      />

      {/* Audio Engine: Voice Clips + SFX + Ducking Music */}
      <AudioLayer
        data={data}
        voice={voice}
        sfx={sfx}
        music={music}
        musicVolume={musicVolume}
        sfxVolume={sfxVolume}
      />
    </AbsoluteFill>
  );
};
