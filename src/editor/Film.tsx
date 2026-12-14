import React from "react";
import { AbsoluteFill, Img, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import { landscape, soundtrack } from "./art";
import { atFrame, zOrder, Clip, Project, clamp, formats, duration, FPS } from "./model";

export function source(p: Project, c: Clip) {
  if (c.asset === "score") return soundtrack();
  if (/^sky[0-3]$/.test(c.asset)) return landscape(+c.asset[3]);
  return p.assets.find((a) => a.id === c.asset)?.src || "";
}
export function layerStyle(c: Clip, t: number, width: number, fps: number): React.CSSProperties {
  if (c.keys.length) c = { ...c, ...atFrame(c, t) };
  const enter = 1 - (1 - clamp(t / (fps * 0.65), 0, 1)) ** 3;
  const progress = t / Math.max(1, c.travel ?? c.length + c.offset);
  const zoom = c.motion === "Push in" ? 1 + progress * 0.12 : c.motion === "Drift" ? 1.12 : 1;
  const text = c.kind === "text";
  return {
    position: "absolute",
    left: c.x + (c.motion === "Drift" ? (progress - 0.5) * 10 : 0) + "%",
    top: c.y + "%",
    width: text ? "max-content" : "100%",
    height: text ? "auto" : "100%",
    whiteSpace: "pre",
    lineHeight: 1.15,
    transform:
      "translate(-50%,-50%) translateY(" +
      (c.motion === "Rise" ? (1 - enter) * 48 : 0) +
      "px) rotate(" +
      c.rotate +
      "deg) scale(" +
      c.scale * zoom +
      ")",
    opacity: c.opacity * (["Rise", "Fade"].includes(c.motion) ? enter : 1),
    fontFamily: c.font,
    fontWeight: c.bold ? 750 : 500,
    fontSize: (c.size * width) / 1920,
    letterSpacing: (c.tracking * width) / 1920,
    color: c.color,
    textAlign: "center",
    fontStyle: c.italic ? "italic" : "normal",
    textShadow: "0 4px 28px #08041938",
  };
}
const Layer = ({ c, p }: { c: Clip; p: Project }) => {
  const frame = useCurrentFrame(),
    { width, fps } = useVideoConfig();
  if (c.kind === "audio") return <Audio src={source(p, c)} volume={c.volume} trimBefore={c.offset} />;
  const cover: React.CSSProperties = { display: "block", width: "100%", height: "100%", objectFit: "cover" };
  return (
    <div data-layer={c.id} style={layerStyle(c, frame + c.offset, width, fps)}>
      {c.kind === "text" ? (
        c.name
      ) : c.kind === "video" ? (
        <Video src={source(p, c)} style={cover} trimBefore={c.offset} volume={c.volume} />
      ) : (
        <Img src={source(p, c)} style={cover} />
      )}
    </div>
  );
};
export function Film({ project }: { project: Project }) {
  return (
    <AbsoluteFill style={{ background: "#090a10", overflow: "hidden" }}>
      {[...project.clips]
        .filter((c) => !c.hidden)
        .sort(zOrder)
        .map((c) => (
          <Sequence key={c.id} from={c.start} durationInFrames={c.length} layout="none">
            <Layer c={c} p={project} />
          </Sequence>
        ))}
    </AbsoluteFill>
  );
}
export async function encode(
  project: Project,
  mp4: boolean,
  scale: number,
  signal: AbortSignal,
  progress: (n: number) => void,
) {
  const { renderMediaOnWeb } = await import("@remotion/web-renderer");
  const [width, height] = formats[project.format];
  const result = await renderMediaOnWeb({
    composition: {
      id: "StudioProject",
      component: Film,
      width,
      height,
      durationInFrames: duration(project),
      fps: FPS,
      defaultProps: { project },
    },
    inputProps: { project },
    container: mp4 ? "mp4" : "webm",
    videoCodec: mp4 ? "h264" : "vp8",
    audioCodec: mp4 ? "aac" : "opus",
    signal,
    scale,
    videoBitrate: "high",
    onProgress: ({ progress: p }) => progress(Math.round(p * 100)),
  });
  return result.getBlob();
}
