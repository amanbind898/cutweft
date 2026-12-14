import React, { useEffect, useRef, useState } from "react";
import {
  Plus,
  Minus,
  Scissors,
  Trash2,
  Copy,
  Type,
  Image as Photo,
  Music2,
  Eye,
  EyeOff,
  Magnet,
  Film as Reel,
  SquareSplitHorizontal,
} from "lucide-react";
import { Clip, Project, clamp, duration, FPS, tc } from "./model";
import { source } from "./Film";

export function drag(e: React.PointerEvent, move: (x: number, y: number) => void, end = () => {}) {
  const x = e.clientX,
    y = e.clientY;
  const action = (p: PointerEvent) => move(p.clientX - x, p.clientY - y);
  const finish = () => {
    window.removeEventListener("pointermove", action);
    window.removeEventListener("pointerup", finish);
    window.removeEventListener("pointercancel", finish);
    end();
  };
  window.addEventListener("pointermove", action);
  window.addEventListener("pointerup", finish);
  window.addEventListener("pointercancel", finish);
}
const peaks = new Map<string, Promise<number[]>>();
function Wave({ src, c, len }: { src: string; c: Clip; len: number }) {
  const [path, set] = useState("");
  useEffect(() => {
    let alive = true;
    if (!peaks.has(src))
      peaks.set(
        src,
        (async () => {
          const ctx = new OfflineAudioContext(1, 1, 24000);
          const data = (await ctx.decodeAudioData(await (await fetch(src)).arrayBuffer())).getChannelData(0);
          const values = Array.from({ length: 2400 }, (_, i) => {
            let n = 0;
            for (let j = Math.floor((i * data.length) / 2400); j < ((i + 1) * data.length) / 2400; j += 3)
              n = Math.max(n, Math.abs(data[j]));
            return n;
          });
          const max = Math.max(0.001, ...values);
          return values.map((x) => x / max);
        })(),
      );
    peaks
      .get(src)!
      .then((v) => {
        if (alive) set(v.map((y, i) => "M" + i + " " + (14 - 14 * y) + "v" + 28 * y).join(""));
      })
      .catch(() => {
        peaks.delete(src);
      });
    return () => {
      alive = false;
    };
  }, [src]);
  return (
    <svg
      className="wave"
      viewBox={[(2400 * c.offset) / len, 0, (2400 * c.length) / len, 28].join(" ")}
      preserveAspectRatio="none"
    >
      <path d={path} stroke="currentColor" strokeWidth=".82" />
    </svg>
  );
}
type Props = {
  p: Project;
  f: number;
  sel: string;
  choose: (id: string) => void;
  seek: (f: number) => void;
  apply: (p: Project, merge?: boolean) => void;
  split: () => void;
  copy: () => void;
  remove: () => void;
};
export function Timeline({ p, f, sel, choose, seek, apply, split, copy, remove }: Props) {
  const [zoom, setZoom] = useState(1),
    [snap, setSnap] = useState(true);
  const area = useRef<HTMLDivElement>(null),
    ruler = useRef<HTMLDivElement>(null);
  const total = duration(p),
    span = Math.max(total, 180),
    pct = (x: number) => (100 * x) / span + "%";
  const selected = p.clips.find((c) => c.id === sel);
  const lanes = [...new Set(p.clips.map((c) => c.lane))].sort((a, b) => a - b);
  const stride = Math.max(1, Math.ceil(span / (FPS * 12 * zoom)));
  useEffect(() => {
    const box = area.current;
    if (!box) return;
    const x = (f / span) * box.scrollWidth;
    if (x < box.scrollLeft || x > box.scrollLeft + box.clientWidth) box.scrollLeft = Math.max(0, x - 50);
  }, [f, span, zoom]);
  function scrub(e: React.PointerEvent) {
    const rect = ruler.current!.getBoundingClientRect(),
      target = e.clientX - rect.left;
    const go = (x: number) => seek(Math.round(((target + x) * span) / rect.width));
    go(0);
    drag(e, go);
  }
  function edit(e: React.PointerEvent, c: Clip, mode: string) {
    e.stopPropagation();
    e.preventDefault();
    choose(c.id);
    if (f < c.start || f >= c.start + c.length) seek(c.start + Math.min(24, c.length - 1));
    else seek(f);
    const ratio = span / ruler.current!.getBoundingClientRect().width;
    const max = p.assets.find((a) => a.id === c.asset)?.frames || (c.asset === "score" ? 720 : 108000);
    const stops = [
      0,
      f,
      ...p.clips.filter((a) => a.id !== c.id).flatMap((a) => [a.start, a.start + a.length]),
    ];
    let moved = false;
    drag(e, (x) => {
      if (Math.abs(x) < 2 && !moved) return;
      let d = Math.round(x * ratio);
      const edges =
        mode === "left" ? [c.start] : mode === "right" ? [c.start + c.length] : [c.start, c.start + c.length];
      const nearest = edges
        .flatMap((a) => stops.map((b) => b - a - d))
        .sort((a, b) => Math.abs(a) - Math.abs(b))[0];
      if (snap && Math.abs(nearest) < ratio * 6) d += nearest;
      const v = { ...c };
      // A lateral move onto occupied time creates a new lane, keeping both clips accessible.

      if (mode === "left") {
        d = clamp(
          d,
          Math.max(-c.start, ["audio", "video"].includes(c.kind) ? -c.offset : -c.start),
          c.length - 1,
        );
        v.start += d;
        v.length -= d;
        v.offset = Math.max(0, v.offset + d);
      } else if (mode === "right")
        v.length = clamp(c.length + d, 1, Math.min(max - c.offset, 108000 - c.start));
      else v.start = clamp(c.start + d, 0, 108000 - c.length);
      if (
        p.clips.some(
          (a) => a !== c && a.lane === c.lane && a.start < v.start + v.length && a.start + a.length > v.start,
        )
      )
        v.lane = Math.max(3, ...p.clips.map((a) => a.lane)) + 1;
      apply({ ...p, clips: p.clips.map((a) => (a.id === c.id ? v : a)) }, moved);
      moved = true;
    });
  }
  return (
    <section className="timeline">
      <div className="toolrow">
        <button
          title="Split at playhead (S)"
          onClick={split}
          disabled={!selected || f <= selected.start || f >= selected.start + selected.length}
        >
          <Scissors />
        </button>
        <button title="Duplicate (Ctrl+D)" disabled={!selected} onClick={copy}>
          <Copy />
        </button>
        <button title="Delete (Del)" disabled={!selected} onClick={remove}>
          <Trash2 />
        </button>
        <i />
        <button title="Snap to clip edges" aria-pressed={snap} onClick={() => setSnap(!snap)}>
          <Magnet />
        </button>
        <span className="grow" />
        <span className="mono">{tc(f)}</span>
        <i />
        <button title="Zoom out" onClick={() => setZoom(Math.max(1, zoom - 0.5))}>
          <Minus />
        </button>
        <input
          aria-label="Timeline zoom"
          type="range"
          min={1}
          max={8}
          step={0.1}
          value={zoom}
          onChange={(e) => setZoom(+e.target.value)}
        />
        <button title="Zoom in" onClick={() => setZoom(Math.min(8, zoom + 0.5))}>
          <Plus />
        </button>
        <button title="Fit timeline" onClick={() => setZoom(1)}>
          <SquareSplitHorizontal />
        </button>
      </div>
      <div className="tracks">
        <div className="labels">
          <div className="rulerLabel">TRACKS</div>
          {lanes.map((n) => {
            const clips = p.clips.filter((c) => c.lane === n),
              c = clips[0],
              hide = clips.every((a) => a.hidden);
            const Icon =
              c.kind === "text" ? Type : c.kind === "audio" ? Music2 : c.kind === "video" ? Reel : Photo;
            return (
              <div key={n} className="trackLabel">
                <Icon />
                <span>{["Title", "Subtitle", "Visuals", "Music"][n] || c.kind}</span>
                <button
                  title={hide ? "Show track" : "Hide track"}
                  onClick={() =>
                    apply({ ...p, clips: p.clips.map((a) => (a.lane === n ? { ...a, hidden: !hide } : a)) })
                  }
                >
                  {hide ? <EyeOff /> : <Eye />}
                </button>
              </div>
            );
          })}
        </div>
        <div className="scrolltime" ref={area}>
          <div style={{ width: zoom * 100 + "%", position: "relative" }} onPointerDown={scrub}>
            <div ref={ruler} className="ruler">
              {Array.from({ length: Math.ceil(span / (FPS * stride)) }, (_, i) => (
                <span key={i} style={{ left: pct(i * FPS * stride), width: pct(FPS * stride) }}>
                  {Math.floor((i * stride) / 60)}:{String((i * stride) % 60).padStart(2, "0")}
                </span>
              ))}
            </div>
            {lanes.map((n) => (
              <div className="lane" key={n}>
                {p.clips
                  .filter((c) => c.lane === n)
                  .map((c) => (
                    <div
                      key={c.id}
                      title={c.name}
                      className={"clip " + c.kind + (n === 1 ? " sub" : "") + (sel === c.id ? " chosen" : "")}
                      style={{ left: pct(c.start), width: pct(c.length), opacity: c.hidden ? 0.4 : 1 }}
                      onPointerDown={(e) => edit(e, c, "move")}
                    >
                      {c.kind === "image" ? (
                        <div className="strip" style={{ backgroundImage: 'url("' + source(p, c) + '")' }} />
                      ) : c.kind === "audio" ? (
                        <Wave
                          src={source(p, c)}
                          c={c}
                          len={p.assets.find((a) => a.id === c.asset)?.frames || 720}
                        />
                      ) : (
                        <span>
                          {c.kind === "text" ? <Type /> : <Reel />}
                          {c.name}
                        </span>
                      )}
                      {c.keys
                        .filter((k) => k.at >= c.offset && k.at < c.offset + c.length)
                        .map((k) => (
                          <button
                            key={k.at}
                            title="Go to keyframe"
                            className="key"
                            style={{ left: (100 * (k.at - c.offset)) / c.length + "%" }}
                            onPointerDown={(e) => {
                              e.stopPropagation();
                              choose(c.id);
                              seek(c.start + k.at - c.offset);
                            }}
                          />
                        ))}
                      <b onPointerDown={(e) => edit(e, c, "left")} />
                      <b onPointerDown={(e) => edit(e, c, "right")} />
                    </div>
                  ))}
              </div>
            ))}
            <div className="head" style={{ left: pct(f) }}>
              <div />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
