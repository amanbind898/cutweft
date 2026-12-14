import React from "react";
import { Composition, Still } from "remotion";
import { ThumbJsPrototypes, ThumbUrl } from "./Thumbnail";
import { ShortVideo, schema, Props } from "./ShortVideo";
import { ExplainerShort, explainerShortMeta } from "./explainer-short/ExplainerShort";
import { jsPrototypesScript } from "./explainer-short/scripts/js-prototypes.script";
import { shorts } from "./data";

const FPS = 30;

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="ShortVideo"
      component={ShortVideo}
      schema={schema}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={Math.ceil(shorts["url-shortener"].total * FPS)}
      defaultProps={{
        short: "url-shortener",
        voice: true,
        sfx: false,
        music: true,
        captions: true,
        musicVolume: 1,
        sfxVolume: 1,
      }}
      calculateMetadata={({ props }: { props: Props }) => ({
        durationInFrames: Math.ceil(shorts[props.short].total * FPS),
      })}
    />
    {Object.keys(shorts).map((id) => (
      <Composition
        key={id}
        id={id}
        component={ShortVideo}
        schema={schema}
        width={1080}
        height={1920}
        fps={FPS}
        durationInFrames={Math.ceil(shorts[id].total * FPS)}
        defaultProps={{ short: id, voice: true, sfx: false, music: true, captions: true, musicVolume: 1, sfxVolume: 1 }}
        calculateMetadata={({ props }: { props: Props }) => ({
          durationInFrames: Math.ceil(shorts[props.short].total * FPS),
        })}
      />
    ))}
    <Composition
      id="JsPrototypesExplainer"
      component={ExplainerShort}
      defaultProps={{ script: jsPrototypesScript }}
      {...explainerShortMeta(jsPrototypesScript)}
    />
    <Still id="Thumb-js-prototypes" component={ThumbJsPrototypes} width={1080} height={1920} />
    <Still id="Thumb-url-shortener" component={ThumbUrl} width={1080} height={1920} />
  </>
);
