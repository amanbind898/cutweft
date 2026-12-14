import React, { useRef, useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { Player, PlayerRef } from "@remotion/player";
import {
  PanelsTopLeft,
  Layers3,
  Type,
  Music2,
  Image as Photo,
  FolderOpen,
  Plus,
  Undo2,
  Redo2,
  Download,
  Upload,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Maximize,
  Volume2,
  VolumeX,
  ChevronDown,
  Check,
  FilePlus2,
  Film as Reel,
  X,
  Monitor,
  Save,
  Cloud,
  LoaderCircle,
} from "lucide-react";
import {
  atFrame,
  setPose,
  togglePose,
  zOrder,
  active,
  Asset,
  clamp,
  clip,
  Clip,
  demo,
  duration,
  formats,
  FPS,
  fromFile,
  id,
  preset,
  Project,
  restore,
  saveFile,
  scenes,
  schema,
  store,
  tc,
} from "./model";
import { Film, encode, layerStyle, source } from "./Film";
import { landscape } from "./art";
import { Timeline, drag } from "./Timeline";
import { Inspector } from "./Inspector";
import "./style.css";

const nav = [
  ["Scenes", PanelsTopLeft],
  ["Media", Photo],
  ["Text", Type],
  ["Audio", Music2],
  ["Layers", Layers3],
] as const;
const accept =
  "image/jpeg,image/png,image/webp,video/mp4,video/webm,audio/mpeg,audio/wav,audio/ogg,audio/mp4";
function App({ initial }: { initial: Project }) {
  const [p, set] = useState(initial),
    [sel, choose] = useState(initial.clips[0]?.id || ""),
    [f, frame] = useState(Math.min(45, duration(initial) - 1));
  const [playing, run] = useState(false),
    [silent, mute] = useState(false),
    [tab, open] = useState("Scenes"),
    [menu, show] = useState(false),
    [box, focus] = useState(false);
  const [saved, status] = useState("Saving"),
    [message, notify] = useState(""),
    [exporting, modal] = useState(false),
    [progress, report] = useState(-1),
    [mp4, format] = useState(true),
    [hd, quality] = useState(true);
  const player = useRef<PlayerRef>(null),
    files = useRef<HTMLInputElement>(null),
    load = useRef<HTMLInputElement>(null);
  const before = useRef<Project[]>([]),
    after = useRef<Project[]>([]),
    current = useRef(p),
    last = useRef({ key: "", time: 0 }),
    abort = useRef<AbortController | null>(null);
  const total = duration(p),
    [w, h] = formats[p.format],
    c = p.clips.find((a) => a.id === sel);
  const local = c ? clamp(f - c.start, 0, c.length - 1) + c.offset : 0;
  function keyframe() {
    if (c && c.kind !== "audio" && active(c, f))
      apply({ ...p, clips: p.clips.map((a) => (c === a ? togglePose(c, local) : a)) });
  }
  const visuals = p.clips
    .filter((a) => a.kind === "image" || a.kind === "video")
    .sort((a, b) => a.start - b.start);
  const layers = p.clips.filter((a) => active(a, f) && a.kind !== "audio").sort(zOrder);
  const wrap = useRef<HTMLDivElement>(null),
    [factor, resize] = useState(0.3);
  useEffect(() => {
    const observer = new ResizeObserver((entries) => resize(entries[0].contentRect.width / w));
    observer.observe(wrap.current!);
    return () => observer.disconnect();
  }, [w]);
  useEffect(() => {
    const el = player.current!;
    const update = (e: { detail: { frame: number } }) => frame(e.detail.frame),
      start = () => {
        run(true);
        focus(false);
      },
      stop = () => run(false);
    el.addEventListener("frameupdate", update);
    el.addEventListener("play", start);
    el.addEventListener("pause", stop);
    el.addEventListener("ended", stop);
    return () => {
      el.removeEventListener("frameupdate", update);
      el.removeEventListener("play", start);
      el.removeEventListener("pause", stop);
      el.removeEventListener("ended", stop);
    };
  }, []);
  useEffect(() => {
    const flush = () => {
      if (document.hidden) void store(current.current).catch(() => status("Save failed"));
    };
    document.addEventListener("visibilitychange", flush);
    return () => document.removeEventListener("visibilitychange", flush);
  }, []);
  useEffect(() => {
    if (f >= total) seek(total - 1);
  }, [total, f]);
  useEffect(() => {
    status("Saving");
    const timer = setTimeout(
      () =>
        store(p)
          .then(() => {
            if (current.current === p) status("Saved");
          })
          .catch(() => status("Save failed")),
      280,
    );
    return () => clearTimeout(timer);
  }, [p]);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => notify(""), 5500);
    return () => clearTimeout(timer);
  }, [message]);
  function apply(next: Project, merge = false) {
    if (next.clips.length > 500 || next.clips.some((a) => a.start + a.length > 108000 || a.lane > 99)) {
      notify("Project limit reached. Use up to 500 clips and 60 minutes.");
      return;
    }
    if (!merge) {
      before.current = [...before.current.slice(-59), current.current];
      last.current.key = "";
    }
    after.current = [];
    set(next);
    current.current = next;
  }
  function patch(v: Partial<Clip>) {
    const key = sel + Object.keys(v).join(","),
      time = Date.now();
    apply(
      { ...p, clips: p.clips.map((a) => (a.id === sel ? setPose(a, local, v) : a)) },
      last.current.key === key && time - last.current.time < 550,
    );
    last.current = { key, time };
  }
  function undo(redo = false) {
    const from = redo ? after : before,
      to = redo ? before : after,
      next = from.current.pop();
    if (!next) return;
    player.current?.pause();
    to.current.push(p);
    current.current = next;
    set(next);
    last.current.key = "";
    if (!next.clips.some((a) => a.id === sel)) choose(next.clips[0]?.id || "");
  }
  function seek(n: number) {
    const t = clamp(n, 0, total - 1);
    player.current?.pause();
    player.current?.seekTo(t);
    frame(t);
    focus(false);
  }
  function jump(a: Clip) {
    choose(a.id);
    seek(a.start + Math.min(30, a.length - 1));
  }
  function insert(a: Clip) {
    const lane = p.clips
      .filter((b) => b.kind === a.kind && b.lane !== 1 && b.lane !== 0)
      .find(
        (b) =>
          !p.clips.some(
            (x) => x.lane === b.lane && x.start < a.start + a.length && x.start + x.length > a.start,
          ),
      )?.lane;
    if (
      p.clips.some((x) => x.lane === a.lane && x.start < a.start + a.length && x.start + x.length > a.start)
    )
      a.lane = lane ?? Math.max(3, ...p.clips.map((x) => x.lane)) + 1;
    if (a.lane > 99 || p.clips.length >= 500 || a.start + a.length > 108000) {
      notify("Project limit reached");
      return;
    }
    apply({ ...p, clips: [...p.clips, a] });
    choose(a.id);
    seek(a.start);
    focus(true);
    if (a.start >= total)
      setTimeout(() => {
        player.current?.seekTo(a.start);
        frame(a.start);
      }, 35);
  }
  function split() {
    if (p.clips.length >= 500) {
      notify("Clip limit reached");
      return;
    }
    if (!c || f <= c.start || f >= c.start + c.length) return;
    const part = f - c.start,
      travel = c.travel ?? c.offset + c.length,
      b = { ...c, travel, id: id(), start: f, offset: c.offset + part, length: c.length - part };
    apply({ ...p, clips: [...p.clips.map((a) => (a === c ? { ...c, travel, length: part } : a)), b] });
    choose(b.id);
  }
  function copy() {
    if (c) insert({ ...c, id: id(), start: c.start + c.length });
  }
  function remove() {
    if (c) {
      apply({ ...p, clips: p.clips.filter((a) => a !== c) });
      choose("");
      focus(false);
    }
  }
  function addScene(n: number) {
    const start = visuals.reduce((a, b) => Math.max(a, b.start + b.length), 0);
    if (p.clips.length > 497 || start + 180 > 108000) {
      notify("Project limit reached");
      return;
    }
    const group = preset(n, start);
    apply({ ...p, clips: [...p.clips, ...group] });
    choose(group[0].id);
    setTimeout(() => {
      player.current?.seekTo(start + 30);
      frame(start + 30);
    }, 40);
  }
  function addAsset(a: Asset) {
    insert(clip(a.kind, a.name, f, a.frames || 150, a.kind === "audio" ? 3 : 2, { asset: a.id }));
  }
  async function upload(list: File[]) {
    try {
      if (
        [...current.current.assets.map((a) => a.src.length * 0.75), ...list.map((a) => a.size)].reduce(
          (a, b) => a + b,
          0,
        ) >
        150 * 1024 * 1024
      )
        throw Error("Use up to 150 MB of imported media per project.");
      const assets = await Promise.all(list.map(fromFile));
      if (!assets.length) return;
      const prev = current.current;
      apply({ ...prev, assets: [...prev.assets, ...assets] });
      open(assets.every((a) => a.kind === "audio") ? "Audio" : "Media");
      notify("Imported. Click an asset to add it at the playhead.");
    } catch (err) {
      notify(String(err));
    }
  }
  function replace(next: Project) {
    seek(0);
    apply(next);
    choose(next.clips[0]?.id || "");
    show(false);
    open("Scenes");
  }
  function handleKeys(e: KeyboardEvent) {
    if (e.key === "Escape") {
      show(false);
      focus(false);
      if (progress < 0) modal(false);
      return;
    }
    if (exporting || (e.target as HTMLElement).closest("input,textarea,select,[contenteditable]")) return;
    const mod = e.ctrlKey || e.metaKey,
      k = e.key.toLowerCase();
    if (mod && k === "z") undo(e.shiftKey);
    else if (mod && k === "y") undo(true);
    else if (mod && k === "d") copy();
    else if (mod && k === "s") download();
    else if (k === " ") player.current?.toggle();
    else if (k === "s") split();
    else if (k === "k") keyframe();
    else if (k === "delete" || k === "backspace") remove();
    else if (k === "arrowleft" || k === "arrowright")
      seek(f + (k === "arrowleft" ? -1 : 1) * (e.shiftKey ? 30 : 1));
    else return;
    e.preventDefault();
  }
  useEffect(() => {
    window.addEventListener("keydown", handleKeys);
    return () => window.removeEventListener("keydown", handleKeys);
  });
  function download() {
    if (!schema.safeParse(p).success) {
      notify("Project contains an invalid clip.");
      return;
    }
    saveFile(new Blob([JSON.stringify(p)], { type: "application/json" }), p.name + ".studio.json");
    show(false);
  }
  async function render() {
    report(0);
    abort.current = new AbortController();
    try {
      await document.fonts.ready;
      const blob = await encode(p, mp4, hd ? 1 : 0.5, abort.current.signal, report);
      saveFile(blob, p.name + (mp4 ? ".mp4" : ".webm"));
      modal(false);
      notify("Export complete");
    } catch (err) {
      if (!abort.current.signal.aborted)
        notify("Export failed. " + String(err).slice(0, 175) + " Try WebM in Chrome.");
    } finally {
      report(-1);
      abort.current = null;
    }
  }
  function onCanvas(e: React.PointerEvent, a: Clip, scale = false) {
    e.stopPropagation();
    e.preventDefault();
    choose(a.id);
    seek(f);
    focus(true);
    let moved = false;
    drag(e, (dx, dy) => {
      if (!moved && Math.hypot(dx, dy) < 2) return;
      const at = f - a.start + a.offset,
        pose = atFrame(a, at);
      const diff = scale
        ? { scale: clamp(pose.scale + (dx / (factor * w)) * 3, 0.05, 5) }
        : {
            x: clamp(pose.x + (100 * dx) / (w * factor), -100, 200),
            y: clamp(pose.y + (100 * dy) / (h * factor), -100, 200),
          };
      apply({ ...p, clips: p.clips.map((b) => (b === a ? setPose(a, at, diff) : b)) }, moved);
      moved = true;
    });
  }
  const size = p.assets.find((a) => a.id === c?.asset)?.frames || (c?.asset === "score" ? 720 : 108000);
  const sceneNow = layers.filter((a) => a.kind !== "text").slice(-1)[0];
  return (
    <main
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        void upload([...e.dataTransfer.files]);
      }}
      onPointerDown={(e) => {
        if (!(e.target as HTMLElement).closest(".projectMenu")) show(false);
      }}
    >
      <header>
        <div className="brand">
          <div className="logo">
            <b />
            <b />
            <b />
          </div>
          Cutweft
        </div>
        <i />
        <div className="projectMenu">
          <button onClick={() => show(!menu)}>
            {p.name}
            <ChevronDown size={14} />
          </button>
          {menu && (
            <div className="dropdown">
              <input
                aria-label="Project name"
                defaultValue={p.name}
                maxLength={120}
                onBlur={(e) => {
                  if (e.target.value.trim()) apply({ ...p, name: e.target.value.trim() });
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") e.currentTarget.blur();
                }}
              />
              <button onClick={() => replace({ ...demo(), name: "Untitled project", clips: [] })}>
                <FilePlus2 />
                New project
              </button>
              <button onClick={() => load.current?.click()}>
                <FolderOpen />
                Open project
              </button>
              <button onClick={download}>
                <Save />
                Save project file
              </button>
              <button onClick={() => replace(demo())}>
                <Reel />
                Load example
              </button>
            </div>
          )}
        </div>
        <span className="saved">
          <Cloud />
          {saved}
        </span>
        <span className="grow" />
        <button title="Undo (Ctrl+Z)" disabled={!before.current.length} onClick={() => undo()}>
          <Undo2 />
        </button>
        <button title="Redo (Ctrl+Shift+Z)" disabled={!after.current.length} onClick={() => undo(true)}>
          <Redo2 />
        </button>
        <i />
        <button
          className="primary"
          onClick={() => {
            player.current?.pause();
            modal(true);
          }}
          disabled={!p.clips.length}
        >
          <Download />
          Export
        </button>
      </header>
      <input
        ref={load}
        hidden
        type="file"
        accept=".json"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file)
            try {
              replace(schema.parse(JSON.parse(await file.text())));
            } catch {
              notify("Invalid project. Open a .studio.json file.");
            }
        }}
      />
      <input
        ref={files}
        multiple
        hidden
        type="file"
        accept={accept}
        onChange={(e) => {
          if (e.target.files?.length) void upload([...e.target.files]);
          e.target.value = "";
        }}
      />
      <div className="workspace">
        <nav>
          {nav.map(([title, Icon]) => (
            <button key={title} aria-pressed={tab === title} onClick={() => open(title)}>
              <Icon />
              {title}
            </button>
          ))}
        </nav>
        <aside className="shelf">
          <h3>
            {tab}
            {tab === "Scenes" && <small>{visuals.length}</small>}
            <span className="grow" />
            {tab === "Scenes" && (
              <button title="Add scene" onClick={() => addScene(visuals.length % 4)}>
                <Plus />
              </button>
            )}
          </h3>
          {tab === "Scenes" &&
            visuals.map((v, i) => {
              const title = p.clips.find((t) => t.kind === "text" && t.start === v.start && !t.hidden);
              return (
                <button key={v.id} aria-pressed={sceneNow === v} className="scene" onClick={() => jump(v)}>
                  <div className="thumb">
                    {v.kind === "image" ? <img src={source(p, v)} /> : <video muted src={source(p, v)} />}
                    <b style={{ fontFamily: title?.font, color: title?.color }}>{title?.name}</b>
                    <em>{(v.length / FPS).toFixed(1)}s</em>
                  </div>
                  <span>
                    <strong>{String(i + 1).padStart(2, "0")}</strong>
                    {v.name}
                  </span>
                </button>
              );
            })}
          {tab === "Scenes" && (
            <button className="add" onClick={() => addScene(visuals.length % 4)}>
              <Plus />
              Add scene
            </button>
          )}
          {(tab === "Media" || tab === "Audio") && (
            <>
              <button className="add" onClick={() => files.current?.click()}>
                <Upload />
                Import media
              </button>
              <p>Drop files here, then select one to add it at the playhead.</p>
              {p.assets
                .filter((a) => (tab === "Audio" ? a.kind === "audio" : a.kind !== "audio"))
                .map((a) => (
                  <button className="item" key={a.id} onClick={() => addAsset(a)}>
                    {a.kind === "image" ? <img src={a.src} /> : a.kind === "video" ? <Reel /> : <Music2 />}
                    {a.name}
                  </button>
                ))}
              {tab === "Media" ? (
                scenes.map((title, i) => (
                  <button
                    key={i}
                    className="item"
                    onClick={() => insert(clip("image", title, f, 150, 2, { asset: "sky" + i }))}
                  >
                    <img src={landscape(i)} />
                    {title}
                  </button>
                ))
              ) : (
                <button
                  className="item"
                  onClick={() => insert(clip("audio", "Ambient Drift", f, 720, 3, { asset: "score" }))}
                >
                  <Music2 />
                  Ambient Drift
                </button>
              )}
            </>
          )}
          {tab === "Text" &&
            ["Heading", "Subtitle", "Body"].map((name, i) => (
              <button
                key={name}
                className="item"
                style={{ fontSize: [23, 18, 14][i] }}
                onClick={() =>
                  insert(
                    clip("text", name, f, 150, i === 1 ? 1 : 0, {
                      size: [145, 75, 50][i],
                      tracking: 0,
                      bold: i === 0,
                    }),
                  )
                }
              >
                <Plus />
                {name}
              </button>
            ))}
          {tab === "Layers" &&
            p.clips.map((a) => (
              <button key={a.id} className="item" aria-pressed={a === c} onClick={() => jump(a)}>
                {a.kind === "text" ? <Type /> : a.kind === "audio" ? <Music2 /> : <Photo />}
                {a.name}
              </button>
            ))}
        </aside>
        <section className="monitor">
          <div className="monitorbar">
            <span>
              <Monitor />
              Preview
            </span>
            <span className="grow" />
            <select
              aria-label="Aspect ratio"
              value={p.format}
              onChange={(e) => apply({ ...p, format: e.target.value as Project["format"] })}
            >
              {Object.keys(formats).map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
            <i />
            {w} × {h}
          </div>
          <div className="viewport" onPointerDown={() => focus(false)}>
            <div
              className="canvas"
              ref={wrap}
              style={{ aspectRatio: w / h, width: "min(100cqw, " + (100 * w) / h + "cqh)" }}
            >
              <Player
                ref={player}
                component={Film}
                inputProps={{ project: p }}
                durationInFrames={total}
                compositionWidth={w}
                compositionHeight={h}
                fps={FPS}
                initialFrame={Math.min(45, total - 1)}
                style={{ width: "100%", height: "100%" }}
                controls={false}
                loop
              />
              {!playing && (
                <div className="overlay" style={{ width: w, height: h, transform: "scale(" + factor + ")" }}>
                  {layers.map((a) => (
                    <div
                      className={"hit " + (box && a === c ? "picked" : "")}
                      key={a.id}
                      style={{
                        ...layerStyle(a, f - a.start + a.offset, w, FPS),
                        opacity: 1,
                        color: "transparent",
                        textShadow: "none",
                      }}
                      onPointerDown={(e) => onCanvas(e, a)}
                    >
                      {a.kind === "text" && a.name}
                      {box && a === c && (
                        <button aria-label="Resize layer" onPointerDown={(e) => onCanvas(e, a, true)} />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="transport">
            <div className="time">
              {tc(f)} <span>/ {tc(total)}</span>
            </div>
            <div>
              <button
                title="Previous scene"
                onClick={() => seek(visuals.filter((a) => a.start < f - 1).slice(-1)[0]?.start || 0)}
              >
                <SkipBack />
              </button>
              <button
                className="play"
                title={playing ? "Pause" : "Play"}
                onClick={() => player.current?.toggle()}
              >
                {playing ? <Pause /> : <Play />}
              </button>
              <button
                title="Next scene"
                onClick={() => seek(visuals.find((a) => a.start > f)?.start ?? total - 1)}
              >
                <SkipForward />
              </button>
            </div>
            <div>
              <button
                title={silent ? "Unmute" : "Mute"}
                onClick={() => {
                  silent ? player.current?.unmute() : player.current?.mute();
                  mute(!silent);
                }}
              >
                {silent ? <VolumeX /> : <Volume2 />}
              </button>
              <button title="Fullscreen" onClick={() => player.current?.requestFullscreen()}>
                <Maximize />
              </button>
            </div>
          </div>
        </section>
        <Inspector
          key={sel}
          c={c ? { ...c, ...atFrame(c, local) } : undefined}
          onKey={keyframe}
          at={local}
          enabled={!!c && active(c, f)}
          patch={patch}
          max={size - (c?.offset || 0)}
        />
      </div>
      <Timeline
        p={p}
        f={f}
        sel={sel}
        choose={choose}
        seek={seek}
        apply={apply}
        split={split}
        copy={copy}
        remove={remove}
      />
      {exporting && (
        <div className="veil">
          <section className="dialog" role="dialog" aria-label="Export video">
            <h3>
              Export video
              <span className="grow" />
              <button
                title="Close"
                onClick={() => {
                  abort.current?.abort();
                  modal(false);
                }}
              >
                <X />
              </button>
            </h3>
            <p>
              {p.name} · {tc(total)} · 30 fps
            </p>
            <label>
              Format
              <select
                disabled={progress >= 0}
                value={mp4 ? "mp4" : "webm"}
                onChange={(e) => format(e.target.value === "mp4")}
              >
                <option value="mp4">MP4 · H.264</option>
                <option value="webm">WebM · VP8</option>
              </select>
            </label>
            <label>
              Resolution
              <select
                disabled={progress >= 0}
                value={hd ? "full" : "half"}
                onChange={(e) => quality(e.target.value === "full")}
              >
                <option value="full">
                  {w} × {h}
                </option>
                <option value="half">
                  {w / 2} × {h / 2}
                </option>
              </select>
            </label>
            {progress >= 0 ? (
              <>
                <progress max={100} value={progress} />
                <button onClick={() => abort.current?.abort()}>
                  <LoaderCircle />
                  Rendering {progress}% · Cancel
                </button>
              </>
            ) : (
              <button className="primary" onClick={render}>
                <Download />
                Export video
              </button>
            )}
          </section>
        </div>
      )}
      {message && (
        <div role="status" className="toast" onClick={() => notify("")}>
          {message}
        </div>
      )}
    </main>
  );
}
const root = createRoot(document.getElementById("root")!);
restore()
  .catch(() => demo())
  .then((initial) => root.render(<App initial={initial} />));
