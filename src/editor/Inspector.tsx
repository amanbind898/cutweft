import React from "react";
import {
  Diamond,
  Bold,
  Italic,
  Type,
  Image as Photo,
  Music2,
  Film,
  ChevronDown,
  Eye,
  EyeOff,
} from "lucide-react";
import { Clip, FPS, clamp } from "./model";
function Num({
  label,
  value,
  min,
  max,
  change,
  step = 1,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  change: (v: number) => void;
  step?: number;
}) {
  const [draft, set] = React.useState<string | null>(null);
  return (
    <label className="field">
      <span>{label}</span>
      <input
        type="number"
        aria-label={label}
        value={draft ?? Number(value.toFixed(2))}
        min={min}
        max={max}
        step={step}
        onChange={(e) => {
          set(e.target.value);
          if (e.target.value !== "") change(clamp(+e.target.value, min, max));
        }}
        onBlur={() => set(null)}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
      />
    </label>
  );
}
export function Inspector({
  c,
  patch,
  max,
  at,
  onKey,
  enabled,
}: {
  at: number;
  onKey: () => void;
  enabled: boolean;
  c?: Clip;
  patch: (v: Partial<Clip>) => void;
  max: number;
}) {
  if (!c)
    return (
      <aside className="inspector">
        <h3>Inspector</h3>
        <p>Select a layer in the preview or timeline to edit it.</p>
      </aside>
    );
  const Icon = c.kind === "text" ? Type : c.kind === "audio" ? Music2 : c.kind === "image" ? Photo : Film;
  const number = (
    k: "x" | "y" | "size" | "tracking" | "scale" | "rotate" | "start" | "length",
    label: string,
    min: number,
    max: number,
    factor = 1,
  ) => (
    <Num
      label={label}
      min={min}
      max={max}
      value={c[k] * factor}
      step={factor < 1 ? 0.01 : 1}
      change={(n) => patch({ [k]: factor < 1 ? Math.round(n / factor) : n / factor })}
    />
  );
  const range = (k: "opacity" | "volume", label: string) => (
    <label className="slider">
      {label}
      <input
        type="range"
        min={0}
        max={100}
        value={Math.round(c[k] * 100)}
        onChange={(e) => patch({ [k]: +e.target.value / 100 })}
      />
      <span>{Math.round(c[k] * 100)}%</span>
    </label>
  );
  return (
    <aside className="inspector">
      <h3>
        <Icon />
        {c.kind === "text" ? "Text" : c.kind === "image" ? "Image" : c.kind === "video" ? "Video" : "Audio"}
        <span className="grow" />
        <button title="Toggle layer visibility" onClick={() => patch({ hidden: !c.hidden })}>
          {c.hidden ? <EyeOff /> : <Eye />}
        </button>
      </h3>
      <section>
        {c.kind === "text" ? (
          <>
            <textarea
              aria-label="Text content"
              value={c.name}
              maxLength={300}
              onChange={(e) => patch({ name: e.target.value })}
            />
            <div className="row">
              <select
                aria-label="Font family"
                value={c.font}
                onChange={(e) => patch({ font: e.target.value as Clip["font"] })}
              >
                {["Inter Variable", "Georgia", "Arial", "Courier New"].map((n) => (
                  <option key={n} value={n}>
                    {n.replace(" Variable", "")}
                  </option>
                ))}
              </select>
              {number("size", "Size", 8, 500)}
            </div>
            <div className="row">
              <div className="weight">
                <button title="Bold" aria-pressed={c.bold} onClick={() => patch({ bold: !c.bold })}>
                  <Bold />
                </button>
                <button title="Italic" aria-pressed={c.italic} onClick={() => patch({ italic: !c.italic })}>
                  <Italic />
                </button>
              </div>
              {number("tracking", "Spacing", -20, 80)}
            </div>
            <label className="color">
              <input
                type="color"
                aria-label="Text color"
                value={c.color}
                onChange={(e) => patch({ color: e.target.value })}
              />
              {c.color.toUpperCase()}
              <ChevronDown />
            </label>
          </>
        ) : (
          <div className="filename">{c.name}</div>
        )}
      </section>
      {c.kind !== "audio" && (
        <>
          <section>
            <h4 className="transform">
              Transform
              <span className="grow" />
              <button
                aria-label="Toggle keyframe"
                title="Add or remove keyframe (K)"
                disabled={!enabled}
                onClick={onKey}
                aria-pressed={c.keys.some((k) => k.at === at)}
              >
                <Diamond fill={c.keys.some((k) => k.at === at) ? "currentColor" : "none"} />
              </button>
            </h4>
            <div className="row">
              {number("x", "X %", -100, 200)}
              {number("y", "Y %", -100, 200)}
            </div>
            <div className="row">
              {number("scale", "Scale %", 5, 500, 100)}
              {number("rotate", "Angle °", -360, 360)}
            </div>
            {range("opacity", "Opacity")}
          </section>
          <section>
            <h4>Animation</h4>
            <select
              aria-label="Animation"
              value={c.motion}
              onChange={(e) => patch({ motion: e.target.value as Clip["motion"] })}
            >
              {["Still", "Fade", "Rise", "Push in", "Drift"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </section>
        </>
      )}
      {["audio", "video"].includes(c.kind) && <section>{range("volume", "Volume")}</section>}
      <section>
        <h4>Timing</h4>
        <div className="row">
          {number("start", "Start s", 0, 3600, 1 / FPS)}
          {number("length", "Len s", 1 / FPS, max / FPS, 1 / FPS)}
        </div>
      </section>
    </aside>
  );
}
