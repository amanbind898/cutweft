import React, {useMemo} from 'react';
import {Img, staticFile} from 'remotion';
import {theme} from './theme';
import {plain, prog, seeded} from './anim';
import {Rich} from './Rich';
import type {Resolved} from './anim';
import type {ByteStreamEntity, BytecodeEntity, ChipEntity, EditorEntity, OutroEntity, RichText, ScreenshotEntity, StageCardEntity, TokensEntity, TreeEntity} from './types';

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

const abs = (x: number, y: number): React.CSSProperties => ({
  position: 'absolute',
  left: x,
  top: y,
  transform: 'translate(-50%, -50%)',
});

export const monoText = (size: number, color = theme.fg): React.CSSProperties => ({
  fontFamily: theme.mono,
  fontSize: size,
  color,
  whiteSpace: 'pre',
  letterSpacing: 0.2,
});

/* ------------------------------------------------------------------ */
/* Background: flat stage (no vignette / dust / grain)                 */
/* ------------------------------------------------------------------ */

export const Background: React.FC<{frame: number; width: number; height: number}> = () => (
  <div style={{position: 'absolute', inset: 0, background: theme.bgMid}} />
);

/* ------------------------------------------------------------------ */
/* ParticleSphere: Fibonacci point cloud rotating in 3D                */
/* ------------------------------------------------------------------ */

const fib = (n: number) => {
  const pts: [number, number, number][] = [];
  const g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const th = g * i;
    pts.push([Math.cos(th) * rad, y, Math.sin(th) * rad]);
  }
  return pts;
};

export const ParticleSphere: React.FC<{
  r: Resolved;
  frame: number;
  fps: number;
  size?: number;
  points?: number;
  glyph?: string;
  label?: RichText;
  flash: number;
  seed?: number;
}> = ({r, frame, fps, size = 110, points = 150, glyph, label, flash, seed = 0}) => {
  const pts = useMemo(() => fib(points), [points]);
  const R = (size / 2) * r.scale;
  const ang = (frame / fps) * 0.35 + seed;
  const tilt = 0.4;
  const ca = Math.cos(ang),
    sa = Math.sin(ang),
    ct = Math.cos(tilt),
    st = Math.sin(tilt);
  const dimK = 1 - 0.78 * r.dim;
  const bright = 1 + flash * 0.8;
  return (
    <div style={{...abs(r.x, r.y), opacity: r.opacity, width: R * 2 + 20, height: R * 2 + 20}}>
      <svg
        width={R * 2 + 20}
        height={R * 2 + 20}
        style={{overflow: 'visible', filter: flash > 0.05 ? theme.glow : undefined}}
      >
        {pts.map(([x, y, z], i) => {
          // rotate around Y, then tilt around X
          const x1 = x * ca + z * sa;
          const z1 = -x * sa + z * ca;
          const y2 = y * ct - z1 * st;
          const z2 = y * st + z1 * ct;
          const depth = (z2 + 1) / 2; // 0 back .. 1 front
          if (r.dim > 0.5 && i % 2 === 1) return null; // sparser when "down"
          return (
            <circle
              key={i}
              cx={R + 10 + x1 * R}
              cy={R + 10 + y2 * R}
              r={(1.1 + depth * 1.9) * (size / 110) * r.scale}
              fill={r.accent ? theme.accent : '#fff'}
              opacity={Math.min(1, (0.18 + depth * 0.82) * dimK * bright)}
            />
          );
        })}
      </svg>
      {glyph ? (
        <div
          style={{
            ...abs(R + 10, R + 10),
            fontFamily: theme.mono,
            fontWeight: 600,
            fontSize: R * 0.95,
            color: '#fff',
            opacity: dimK,
            textShadow: '0 0 6px #000, 0 0 12px #000, 0 0 2px #000',
          }}
        >
          {glyph}
        </div>
      ) : null}
      {label ? (
        <div style={{...abs(R + 10, R * 2 + 44), ...monoText(24, `rgba(242,242,242,${0.85 * dimK})`)}}>
          <Rich text={label} />
        </div>
      ) : null}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Cylinder (database)                                                 */
/* ------------------------------------------------------------------ */

export const Cylinder: React.FC<{r: Resolved; size?: number; label?: RichText; flash: number}> = ({
  r,
  size = 170,
  label,
  flash,
}) => {
  const w = size * r.scale;
  const h = w * 0.92;
  const ry = w * 0.13;
  const pad = 30;
  const W = w + pad * 2;
  const H = h + ry * 2 + pad * 2;
  const cx = W / 2;
  const top = pad + ry;
  const stroke = r.accent ? theme.accent : '#fff';
  const ell = (cy: number, half?: 'front') =>
    half === 'front' ? (
      <path
        d={`M ${cx - w / 2} ${cy} A ${w / 2} ${ry} 0 0 0 ${cx + w / 2} ${cy}`}
        fill="none"
        stroke={stroke}
        {...theme.dotStroke}
      />
    ) : (
      <ellipse cx={cx} cy={cy} rx={w / 2} ry={ry} fill="none" stroke={stroke} {...theme.dotStroke} />
    );
  return (
    <div style={{...abs(r.x, r.y), opacity: r.opacity * (1 - 0.6 * r.dim), width: W, height: H}}>
      <svg width={W} height={H} style={{overflow: 'visible'}}>
        <defs>
          <radialGradient id="cylGlow">
            <stop offset="0%" stopColor="#fff" stopOpacity={0.35 + flash * 0.6} />
            <stop offset="100%" stopColor="#fff" stopOpacity={0} />
          </radialGradient>
        </defs>
        <ellipse cx={cx} cy={top} rx={w * (0.42 + flash * 0.25)} ry={ry * (1.6 + flash)} fill="url(#cylGlow)" />
        <g style={{filter: flash > 0.05 ? theme.glow : undefined}}>
          {ell(top)}
          {ell(top + h / 2, 'front')}
          {ell(top + h, 'front')}
          <line x1={cx - w / 2} y1={top} x2={cx - w / 2} y2={top + h} stroke={stroke} {...theme.dotStrokeFaint} />
          <line x1={cx + w / 2} y1={top} x2={cx + w / 2} y2={top + h} stroke={stroke} {...theme.dotStrokeFaint} />
        </g>
      </svg>
      {label ? (
        <div
          style={{
            ...abs(W / 2, H + 8),
            ...monoText(30 * Math.max(0.8, r.scale)),
            fontWeight: flash > 0.3 ? 600 : 400,
          }}
        >
          <Rich text={label} />
        </div>
      ) : null}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Container (cluster box)                                             */
/* ------------------------------------------------------------------ */

export const Container: React.FC<{r: Resolved; label?: string; tag?: RichText; caption?: RichText}> = ({
  r,
  label,
  tag,
  caption,
}) => {
  const w = r.w * r.scale;
  const h = r.h * r.scale;
  return (
    <div style={{position: 'absolute', left: r.x - w / 2, top: r.y - h / 2, width: w, height: h, opacity: r.opacity}}>
      <svg width={w} height={h} style={{position: 'absolute', overflow: 'visible'}}>
        <rect
          x={0}
          y={0}
          width={w}
          height={h}
          rx={22}
          fill="rgba(255,255,255,0.012)"
          stroke={r.accent ? theme.accent : 'rgba(255,255,255,0.35)'}
          {...theme.dotStrokeFaint}
        />
      </svg>
      {label ? (
        <div
          style={{
            position: 'absolute',
            left: 4,
            top: -48,
            fontFamily: theme.sans,
            fontWeight: 500,
            fontSize: 34,
            color: theme.fg,
          }}
        >
          {label}
        </div>
      ) : null}
      {tag ? (
        <div style={{position: 'absolute', right: 6, top: -34, ...monoText(20, theme.accent)}}>
          <Rich text={tag} />
        </div>
      ) : null}
      {caption ? (
        <div style={{position: 'absolute', left: 6, bottom: -40, ...monoText(22, 'rgba(242,242,242,0.8)')}}>
          <Rich text={caption} />
        </div>
      ) : null}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Lane (topic / partition / queue pill)                               */
/* ------------------------------------------------------------------ */

export const laneSlot = (r: Resolved, slot: number, hasIndex: boolean, spacing = 44) => ({
  x: r.x - r.w / 2 + (hasIndex ? 72 : 40) + slot * spacing,
  y: r.y,
});

export const Lane: React.FC<{r: Resolved; index?: string; label?: RichText; spacing?: number}> = ({
  r,
  index,
  label,
  spacing = 44,
}) => {
  const w = r.w * r.scale;
  const h = (r.h || 64) * r.scale;
  const stroke = r.accent ? theme.accent : '#fff';
  const ghostSlots = Math.max(0, Math.floor((w - (index ? 90 : 60)) / spacing));
  return (
    <div
      style={{
        position: 'absolute',
        left: r.x - w / 2,
        top: r.y - h / 2,
        width: w,
        height: h,
        opacity: r.opacity * (1 - 0.65 * r.dim),
      }}
    >
      <svg
        width={w}
        height={h}
        style={{position: 'absolute', overflow: 'visible', filter: r.accent ? theme.glowAccent : undefined}}
      >
        <rect
          x={0}
          y={0}
          width={w}
          height={h}
          rx={h / 2.6}
          fill={r.accent ? 'rgba(122,167,255,0.08)' : 'rgba(255,255,255,0.03)'}
          stroke={stroke}
          {...theme.dotStroke}
          strokeOpacity={0.9}
        />
        {/* faint empty slots */}
        {new Array(ghostSlots).fill(0).map((_, i) => (
          <circle
            key={i}
            cx={(index ? 72 : 40) + i * spacing}
            cy={h / 2}
            r={1.6}
            fill="#fff"
            opacity={0.18}
          />
        ))}
      </svg>
      {index !== undefined ? (
        <div style={{position: 'absolute', left: 24, top: h / 2 - 17, ...monoText(28)}}>{index}</div>
      ) : null}
      {label ? (
        <div style={{position: 'absolute', left: 8, top: -32, ...monoText(22, 'rgba(242,242,242,0.85)')}}>
          <Rich text={label} />
        </div>
      ) : null}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Label                                                               */
/* ------------------------------------------------------------------ */

export const Label: React.FC<{r: Resolved; text: RichText; font?: 'mono' | 'sans' | 'title'; size?: number}> = ({
  r,
  text,
  font = 'mono',
  size,
}) => {
  const style: React.CSSProperties =
    font === 'mono'
      ? monoText((size ?? 26) * r.scale, r.accent ? theme.accent : 'rgba(242,242,242,0.85)')
      : {
          fontFamily: theme.sans,
          fontWeight: font === 'title' ? 600 : 500,
          fontSize: (size ?? (font === 'title' ? 66 : 34)) * r.scale,
          color: r.accent ? theme.accent : theme.fg,
          whiteSpace: 'pre',
          letterSpacing: font === 'title' ? -0.5 : 0,
        };
  return (
    <div style={{...abs(r.x, r.y), opacity: r.opacity * (1 - 0.6 * r.dim), ...style}}>
      <Rich text={text} />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Link: dotted accent connector                                       */
/* ------------------------------------------------------------------ */

export const Link: React.FC<{a: {x: number; y: number}; b: {x: number; y: number}; r: Resolved; trim?: number}> = ({
  a,
  b,
  r,
  trim = 70,
}) => {
  const dx = b.x - a.x,
    dy = b.y - a.y;
  const L = Math.hypot(dx, dy) || 1;
  const ux = dx / L,
    uy = dy / L;
  const s = {x: a.x + ux * trim, y: a.y + uy * trim};
  const e = {x: b.x - ux * trim, y: b.y - uy * trim};
  return (
    <svg style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: r.opacity}} width={1} height={1}>
      <line
        x1={s.x}
        y1={s.y}
        x2={e.x}
        y2={e.y}
        stroke={theme.accent}
        strokeDasharray="0 6"
        strokeLinecap="round"
        strokeWidth={3}
        style={{filter: theme.glowAccent}}
      />
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* Caret: offset pointer under a lane                                  */
/* ------------------------------------------------------------------ */

export const Caret: React.FC<{x: number; y: number; opacity: number}> = ({x, y, opacity}) => (
  <svg
    style={{position: 'absolute', left: x - 12, top: y, overflow: 'visible', opacity, filter: theme.glowAccent}}
    width={24}
    height={16}
  >
    <path d="M 3 13 L 12 4 L 21 13" fill="none" stroke={theme.accent} strokeWidth={3} strokeLinecap="round" />
  </svg>
);

/* ------------------------------------------------------------------ */
/* Message dot                                                          */
/* ------------------------------------------------------------------ */

export const Dot: React.FC<{x: number; y: number; size: number; opacity: number; accent?: boolean}> = ({
  x,
  y,
  size,
  opacity,
  accent,
}) => (
  <div
    style={{
      position: 'absolute',
      left: x - size,
      top: y - size,
      width: size * 2,
      height: size * 2,
      borderRadius: '50%',
      background: accent ? '#cfe0ff' : '#fff',
      opacity,
      boxShadow: accent
        ? `0 0 ${size}px ${size * 0.6}px rgba(122,167,255,0.75), 0 0 ${size * 3}px ${size}px rgba(122,167,255,0.35)`
        : `0 0 ${size}px ${size * 0.6}px rgba(255,255,255,0.65), 0 0 ${size * 3}px ${size}px rgba(255,255,255,0.22)`,
    }}
  />
);

/* ------------------------------------------------------------------ */
/* Logo: real SVG/PNG asset from public/                               */
/* ------------------------------------------------------------------ */

export const Logo: React.FC<{
  r: Resolved;
  src: string;
  size?: number;
  label?: RichText;
  framed?: boolean;
  flash: number;
}> = ({r, src, size = 88, label, framed = false, flash}) => {
  const s = size * r.scale;
  const dimK = 1 - 0.65 * r.dim;
  return (
    <div style={{...abs(r.x, r.y), opacity: r.opacity * dimK, width: s + 28, height: s + 28}}>
      <div
        style={{
          width: s + 28,
          height: s + 28,
          borderRadius: framed ? 22 : '50%',
          background: framed ? 'rgba(255,255,255,0.035)' : 'transparent',
          border: r.accent
            ? `1.5px solid ${theme.accent}`
            : framed
              ? '1px solid rgba(255,255,255,0.14)'
              : 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          filter: flash > 0.05 ? theme.glow : r.accent ? theme.glowAccent : undefined,
        }}
      >
        <Img src={staticFile(src)} style={{width: s, height: s, objectFit: 'contain'}} />
      </div>
      {label ? (
        <div style={{...abs((s + 28) / 2, s + 52), ...monoText(22, `rgba(242,242,242,${0.85 * dimK})`)}}>
          <Rich text={label} />
        </div>
      ) : null}
    </div>
  );
};

export const Screenshot: React.FC<{e: ScreenshotEntity; r: Resolved}> = ({e, r}) => {
  const width = (r.w || e.width) * r.scale;
  const height = (r.h || e.height) * r.scale;
  return (
    <div
      style={{
        ...abs(r.x, r.y),
        width,
        height,
        opacity: r.opacity,
        border: '1px solid rgba(255,255,255,0.18)',
        borderRadius: 12,
        overflow: 'hidden',
      }}
    >
      <Img src={staticFile(e.src)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Editor: minimal dark code editor + console output                   */
/* ------------------------------------------------------------------ */

export const Editor: React.FC<{
  e: EditorEntity;
  r: Resolved;
  frame: number;
  fps: number;
}> = ({e, r, frame, fps}) => {
  const now = frame / fps;
  let code = e.initialCode ?? '';
  let typing: {t: number; code: string; cps: number} | null = null;
  let output: RichText | null = null;
  let runAt = -1;
  let isErr = false;

  for (const a of [...(e.actions ?? [])].sort((x, y) => x.t - y.t)) {
    if (a.t > now) break;
    if (a.type === 'type') {
      typing = {t: a.t, code: a.code, cps: a.cps ?? 24};
      code = a.code;
    } else if (a.type === 'run') {
      output = a.output;
      runAt = a.t;
      isErr = !!a.error;
    } else if (a.type === 'reset') {
      output = null;
      runAt = -1;
      isErr = false;
      if (a.code !== undefined) {
        code = a.code;
        typing = null;
      }
    }
  }

  const chars = typing ? Math.floor((now - typing.t) * typing.cps) : Infinity;
  const typingDone = chars >= plain(code).length;
  const caretOn = Math.floor(frame / 15) % 2 === 0;
  const pulse = runAt >= 0 ? prog(frame, fps, runAt, runAt + 0.35) : 1;

  const W = 470;
  const H = 310;

  return (
    <div
      style={{
        position: 'absolute',
        left: r.x,
        top: r.y,
        width: W,
        height: H,
        transform: `translate(-50%,-50%) scale(${r.scale})`,
        opacity: r.opacity,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 18,
          background: '#0d1017',
          border: `1.5px solid ${r.accent ? theme.accent : 'rgba(255,255,255,0.16)'}`,
          boxShadow: '0 24px 60px rgba(0,0,0,0.65)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Top bar */}
        <div
          style={{
            height: 44,
            padding: '0 16px',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: '#121620',
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
            {e.icon ? <Img src={staticFile(e.icon)} style={{width: 20, height: 20, borderRadius: 3}} /> : null}
            <span style={{...monoText(18, 'rgba(242,242,242,0.85)')}}>{e.fileName ?? 'app.js'}</span>
          </div>
          <div
            style={{
              padding: '4px 12px',
              borderRadius: 999,
              background: runAt >= 0 && pulse < 1 ? theme.accent : 'rgba(122,167,255,0.15)',
              border: `1px solid ${theme.accentSoft}`,
              ...monoText(15, runAt >= 0 && pulse < 1 ? '#040404' : theme.accent),
              fontWeight: 600,
            }}
          >
            ▶ Run
          </div>
        </div>

        {/* Code body */}
        <div
          style={{
            flex: 1,
            padding: '18px 20px',
            fontFamily: theme.mono,
            fontSize: 20,
            lineHeight: 1.5,
            color: theme.fg,
            whiteSpace: 'pre-wrap',
          }}
        >
          <Rich text={code} chars={chars} />
          {!typingDone && caretOn ? <span style={{color: theme.accent}}>▍</span> : null}
        </div>

        {/* Console output footer */}
        <div
          style={{
            height: 56,
            padding: '0 20px',
            borderTop: '1px solid rgba(255,255,255,0.08)',
            background: '#080a0f',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span style={{...monoText(16, theme.fgDim)}}>console ›</span>
          <span
            style={{
              ...monoText(20, isErr ? '#ff8a8a' : output ? theme.accent : theme.fgDim),
              fontWeight: 600,
            }}
          >
            {output ? <Rich text={output} /> : '—'}
          </span>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* CpuChip: dotted-outline processor package with pins                 */
/* ------------------------------------------------------------------ */

export const CpuChip: React.FC<{
  e: ChipEntity;
  r: Resolved;
  flash: number;
}> = ({e, r, flash}) => {
  const s = (e.size ?? 118) * r.scale;
  const pad = 22;
  const W = s + pad * 2;
  const dimK = 1 - 0.65 * r.dim;
  const stroke = r.accent ? theme.accent : '#fff';
  const pins = [-0.28, 0, 0.28].map((o) => W / 2 + o * s);

  return (
    <div style={{...abs(r.x, r.y), opacity: r.opacity * dimK, width: W, height: W}}>
      <svg
        width={W}
        height={W}
        style={{
          overflow: 'visible',
          filter: flash > 0.05 ? theme.glow : r.accent ? theme.glowAccent : undefined,
        }}
      >
        {/* Pins on all 4 sides */}
        {pins.map((p, i) => (
          <React.Fragment key={i}>
            <line x1={p} y1={pad - 14} x2={p} y2={pad - 2} stroke={stroke} strokeWidth={2.5} strokeLinecap="round" opacity={0.75} />
            <line x1={p} y1={pad + s + 2} x2={p} y2={pad + s + 14} stroke={stroke} strokeWidth={2.5} strokeLinecap="round" opacity={0.75} />
            <line x1={pad - 14} y1={p} x2={pad - 2} y2={p} stroke={stroke} strokeWidth={2.5} strokeLinecap="round" opacity={0.75} />
            <line x1={pad + s + 2} y1={p} x2={pad + s + 14} y2={p} stroke={stroke} strokeWidth={2.5} strokeLinecap="round" opacity={0.75} />
          </React.Fragment>
        ))}
        {/* Outer dotted package */}
        <rect
          x={pad}
          y={pad}
          width={s}
          height={s}
          rx={18}
          fill={r.accent ? 'rgba(122,167,255,0.08)' : 'rgba(255,255,255,0.025)'}
          stroke={stroke}
          {...theme.dotStroke}
        />
        {/* Inner die */}
        <rect
          x={pad + 18}
          y={pad + 18}
          width={s - 36}
          height={s - 36}
          rx={10}
          fill="rgba(255,255,255,0.02)"
          stroke={stroke}
          {...theme.dotStrokeFaint}
          opacity={0.7}
        />
      </svg>
      <div
        style={{
          ...abs(W / 2, W / 2),
          ...monoText(22 * r.scale, r.accent ? theme.accent : theme.fg),
          fontWeight: 600,
        }}
      >
        <Rich text={r.text ?? e.label ?? 'CPU'} />
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* AstTree: dotted-line tree of pill nodes                             */
/* ------------------------------------------------------------------ */

export const AstTree: React.FC<{
  e: TreeEntity;
  r: Resolved;
}> = ({e, r}) => {
  const byId = new Map(e.nodes.map((n) => [n.id, n]));
  return (
    <div
      style={{
        position: 'absolute',
        left: r.x,
        top: r.y,
        transform: `translate(-50%,-50%) scale(${r.scale})`,
        opacity: r.opacity,
        width: 1,
        height: 1,
      }}
    >
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
        {e.edges.map(([aId, bId], i) => {
          const a = byId.get(aId);
          const b = byId.get(bId);
          if (!a || !b) return null;
          const accent = a.accent || b.accent;
          const dim = a.dim || b.dim;
          // Trim edge endpoints to the 52px-tall node perimeter so dots never cross node text
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 1;
          const halfH = 26;
          const halfWa = (a.w ?? 210) / 2;
          const halfWb = (b.w ?? 210) / 2;
          const trimA = Math.min(dist * 0.45, Math.abs(dy) * halfWa > Math.abs(dx) * halfH ? (halfH * dist) / (Math.abs(dy) || 1) : (halfWa * dist) / (Math.abs(dx) || 1));
          const trimB = Math.min(dist * 0.45, Math.abs(dy) * halfWb > Math.abs(dx) * halfH ? (halfH * dist) / (Math.abs(dy) || 1) : (halfWb * dist) / (Math.abs(dx) || 1));
          const ux = dx / dist;
          const uy = dy / dist;
          return (
            <line
              key={i}
              x1={a.x + ux * trimA}
              y1={a.y + uy * trimA}
              x2={b.x - ux * trimB}
              y2={b.y - uy * trimB}
              stroke={accent ? theme.accent : 'rgba(242,242,242,0.45)'}
              strokeDasharray="0 7"
              strokeLinecap="round"
              strokeWidth={2.4}
              opacity={dim ? 0.35 : 0.9}
              style={accent ? {filter: theme.glowAccent} : undefined}
            />
          );
        })}
      </svg>
      {e.nodes.map((n) => {
        const w = n.w ?? 210;
        const accent = n.accent;
        return (
          <div
            key={n.id}
            style={{
              ...abs(n.x, n.y),
              width: w,
              height: 52,
              opacity: n.dim ? 0.42 : 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width={w} height={52} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
              <rect
                x={0}
                y={0}
                width={w}
                height={52}
                rx={16}
                fill={accent ? 'rgba(122,167,255,0.12)' : '#0d1017'}
                stroke={accent ? theme.accent : 'rgba(242,242,242,0.55)'}
                {...theme.dotStrokeFaint}
              />
            </svg>
            <div style={{...monoText(19, accent ? theme.accent : theme.fg), fontWeight: accent ? 600 : 400, position: 'relative'}}>
              <Rich text={n.label} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* TokenStream: dotted-outline token pills                             */
/* ------------------------------------------------------------------ */

export const TokenStream: React.FC<{
  e: TokensEntity;
  r: Resolved;
  frame: number;
  fps: number;
  startSec: number;
}> = ({e, r, frame, fps, startSec}) => {
  const now = frame / fps;
  const stagger = e.stagger ?? 0.28;
  return (
    <div
      style={{
        position: 'absolute',
        left: r.x,
        top: r.y,
        width: 780,
        transform: `translate(-50%,-50%) scale(${r.scale})`,
        opacity: r.opacity,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 16,
      }}
    >
      {e.title ? (
        <div style={{...monoText(22, theme.fgDim)}}>
          <Rich text={e.title} />
        </div>
      ) : null}
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 14}}>
        {e.items.map((it, i) => {
          const t0 = startSec + i * stagger;
          const p = prog(frame, fps, t0, t0 + 0.25);
          const visible = now >= t0 ? p : 0;
          return (
            <div
              key={i}
              style={{
                padding: '10px 20px',
                borderRadius: 999,
                background: it.accent ? 'rgba(122,167,255,0.12)' : 'rgba(255,255,255,0.03)',
                border: `1.5px dotted ${it.accent ? theme.accent : 'rgba(242,242,242,0.45)'}`,
                ...monoText(23, it.accent ? theme.accent : theme.fg),
                fontWeight: it.accent ? 600 : 400,
                opacity: visible * (it.dim ? 0.5 : 1),
                transform: `translateY(${(1 - visible) * 8}px)`,
                filter: it.accent ? theme.glowAccent : undefined,
              }}
            >
              <Rich text={it.text} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* StageCard: clean dotted component/tier card (no partition numbers)   */
/* ------------------------------------------------------------------ */

export const StageCard: React.FC<{
  e: StageCardEntity;
  r: Resolved;
}> = ({e, r}) => {
  const w = (r.w || 330) * r.scale;
  const h = (r.h || 110) * r.scale;
  const dimK = 1 - 0.65 * r.dim;
  const stroke = r.accent ? theme.accent : 'rgba(242,242,242,0.5)';
  return (
    <div
      style={{
        position: 'absolute',
        left: r.x - w / 2,
        top: r.y - h / 2,
        width: w,
        height: h,
        opacity: r.opacity * dimK,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '0 24px',
        boxSizing: 'border-box',
      }}
    >
      <svg
        width={w}
        height={h}
        style={{position: 'absolute', inset: 0, overflow: 'visible', filter: r.accent ? theme.glowAccent : undefined}}
      >
        <rect
          x={0}
          y={0}
          width={w}
          height={h}
          rx={20}
          fill={r.accent ? 'rgba(122,167,255,0.09)' : '#0d1017'}
          stroke={stroke}
          {...theme.dotStroke}
        />
      </svg>
      <div style={{position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12}}>
        <span
          style={{
            fontFamily: theme.sans,
            fontWeight: 600,
            fontSize: 26 * r.scale,
            color: r.accent ? theme.accent : theme.fg,
            whiteSpace: 'nowrap',
          }}
        >
          {e.title}
        </span>
        {(r.text ?? e.tag) ? (
          <span
            style={{
              ...monoText(16 * r.scale, r.accent ? theme.accent : theme.fgDim),
              padding: '4px 11px',
              borderRadius: 999,
              background: r.accent ? 'rgba(122,167,255,0.14)' : 'rgba(255,255,255,0.04)',
              border: `1px solid ${r.accent ? theme.accentSoft : 'rgba(255,255,255,0.1)'}`,
              flexShrink: 0,
              whiteSpace: 'nowrap',
            }}
          >
            <Rich text={r.text ?? e.tag!} />
          </span>
        ) : null}
      </div>
      {e.subtitle ? (
        <div style={{position: 'relative', marginTop: 8, ...monoText(19 * r.scale, theme.fgDim), whiteSpace: 'nowrap'}}>
          <Rich text={e.subtitle} />
        </div>
      ) : null}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* BytecodeBlock: live execution inspector (Ignition -> TurboFan)      */
/* ------------------------------------------------------------------ */

export const BytecodeBlock: React.FC<{
  e: BytecodeEntity;
  r: Resolved;
  frame: number;
  fps: number;
}> = ({e, r, frame, fps}) => {
  const now = frame / fps;
  const isDeopt = e.deoptAt !== undefined && now >= e.deoptAt;
  const isOpt = !isDeopt && e.optAt !== undefined && now >= e.optAt;
  const isHot = e.hotAt !== undefined && now >= e.hotAt;

  const hotP = isHot ? prog(frame, fps, e.hotAt!, e.hotAt! + 2.0) : 0;
  const calls = Math.max(1, Math.round(hotP * 10000));

  const lines = isOpt && e.machineLines ? e.machineLines : e.lines;
  const activeIdx = isOpt ? Math.floor(now * 4) % lines.length : Math.floor(now * 2) % lines.length;
  const title = isOpt && e.machineTitle ? e.machineTitle : e.title;
  const badge = isDeopt ? 'deoptimize → bytecode' : isOpt && e.machineBadge ? e.machineBadge : e.badge;

  const W = 680;
  const borderCol = isDeopt ? 'rgba(255,120,120,0.55)' : isOpt || r.accent ? theme.accent : 'rgba(255,255,255,0.22)';

  return (
    <div
      style={{
        position: 'absolute',
        left: r.x,
        top: r.y,
        width: W,
        transform: `translate(-50%,-50%) scale(${r.scale})`,
        opacity: r.opacity,
      }}
    >
      <div
        style={{
          borderRadius: 22,
          background: '#0d1017',
          border: `1.5px dotted ${borderCol}`,
          padding: '22px 26px',
          boxShadow: isOpt ? '0 0 36px rgba(122,167,255,0.14)' : '0 24px 60px rgba(0,0,0,0.6)',
        }}
      >
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16}}>
          <span style={{fontFamily: theme.sans, fontWeight: 600, fontSize: 28, color: isDeopt ? '#ff9494' : isOpt ? theme.accent : theme.fg}}>
            {title}
          </span>
          {badge ? (
            <span
              style={{
                ...monoText(18, isDeopt ? '#ff9494' : isOpt ? theme.accent : theme.fgDim),
                padding: '4px 12px',
                borderRadius: 999,
                background: isDeopt ? 'rgba(255,107,107,0.12)' : 'rgba(122,167,255,0.1)',
                border: `1px solid ${isDeopt ? 'rgba(255,107,107,0.35)' : theme.accentSoft}`,
              }}
            >
              <Rich text={badge} />
            </span>
          ) : null}
        </div>

        <div style={{display: 'flex', flexDirection: 'column', gap: 10}}>
          {lines.map((ln, i) => {
            const cur = i === activeIdx;
            return (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: '10px 16px',
                  borderRadius: 12,
                  background: cur ? (isOpt ? 'rgba(122,167,255,0.12)' : 'rgba(255,255,255,0.05)') : 'transparent',
                  border: `1px solid ${cur ? (isOpt ? theme.accentSoft : 'rgba(255,255,255,0.12)') : 'transparent'}`,
                }}
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: cur ? (isDeopt ? '#ff8a8a' : theme.accent) : 'rgba(255,255,255,0.2)',
                    boxShadow: cur ? (isDeopt ? '0 0 8px #ff8a8a' : `0 0 10px ${theme.accent}`) : undefined,
                  }}
                />
                <span style={{...monoText(23, cur ? theme.fg : theme.fgDim), fontWeight: cur ? 600 : 400}}>
                  <Rich text={ln} />
                </span>
              </div>
            );
          })}
        </div>

        {isHot ? (
          <div
            style={{
              marginTop: 18,
              paddingTop: 14,
              borderTop: '1px solid rgba(255,255,255,0.08)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span style={{...monoText(19, theme.fgDim)}}>
              calls: <span style={{color: theme.fg, fontWeight: 600}}>{calls.toLocaleString('en-IN')}×</span>
            </span>
            <span
              style={{
                ...monoText(19, isDeopt ? '#ff9494' : theme.accent),
                fontWeight: 600,
              }}
            >
              {isDeopt ? 'guard: string ✗' : 'feedback: (num, num) ✓'}
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* OutroCard: clean summary + pro tip + follow pill                    */
/* ------------------------------------------------------------------ */

export const OutroCard: React.FC<{
  e: OutroEntity;
  r: Resolved;
  frame: number;
  fps: number;
}> = ({e, r, frame, fps}) => {
  const now = frame / fps;
  const showTip = e.tipAt !== undefined && now >= e.tipAt;
  const tipP = showTip ? prog(frame, fps, e.tipAt!, e.tipAt! + 0.4) : 0;

  return (
    <div
      style={{
        position: 'absolute',
        left: r.x,
        top: r.y,
        width: 740,
        transform: `translate(-50%,-50%) scale(${r.scale})`,
        opacity: r.opacity,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 22,
      }}
    >
      <div
        style={{
          ...monoText(20, theme.accent),
          padding: '6px 18px',
          borderRadius: 999,
          background: 'rgba(122,167,255,0.1)',
          border: `1px solid ${theme.accentSoft}`,
        }}
      >
        <Rich text={e.badge} />
      </div>

      <div style={{fontFamily: theme.sans, fontWeight: 600, fontSize: 56, color: theme.fg, textAlign: 'center', letterSpacing: -0.8}}>
        <Rich text={e.headline} />
      </div>

      <div
        style={{
          width: '100%',
          borderRadius: 22,
          background: '#0d1017',
          border: `1.5px dotted rgba(255,255,255,0.25)`,
          padding: '22px 26px',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          boxSizing: 'border-box',
        }}
      >
        {e.rows.map((row, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingBottom: i < e.rows.length - 1 ? 14 : 0,
              borderBottom: i < e.rows.length - 1 ? '1px solid rgba(255,255,255,0.08)' : 'none',
            }}
          >
            <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
              <span
                style={{
                  ...monoText(18, theme.accent),
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: 'rgba(122,167,255,0.12)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 600,
                }}
              >
                {row.step}
              </span>
              <span style={{fontFamily: theme.sans, fontWeight: 600, fontSize: 25, color: theme.fg}}>
                <Rich text={row.label} />
              </span>
            </div>
            <span style={{...monoText(19, theme.fgDim)}}>{row.sub}</span>
          </div>
        ))}
      </div>

      {e.tip && showTip ? (
        <div
          style={{
            width: '100%',
            borderRadius: 18,
            background: 'rgba(122,167,255,0.08)',
            border: `1.5px dotted ${theme.accent}`,
            padding: '16px 24px',
            boxSizing: 'border-box',
            textAlign: 'center',
            ...monoText(22, theme.fg),
            opacity: tipP,
            transform: `translateY(${(1 - tipP) * 10}px)`,
          }}
        >
          <Rich text={e.tip} />
        </div>
      ) : null}

      {e.followText && showTip ? (
        <div
          style={{
            marginTop: 4,
            padding: '10px 26px',
            borderRadius: 999,
            background: theme.accent,
            ...monoText(20, '#040404'),
            fontWeight: 600,
            opacity: tipP,
          }}
        >
          {e.followText}
        </div>
      ) : null}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* ByteStream: scrolling raw hex/binary bytes + animated scanner beam  */
/* ------------------------------------------------------------------ */

export const ByteStream: React.FC<{
  e: ByteStreamEntity;
  r: Resolved;
  frame: number;
  fps: number;
}> = ({e, r, frame, fps}) => {
  const now = frame / fps;
  const scanning = e.scanAt !== undefined && now >= e.scanAt;
  const shift = ((now * 48) % 240);
  const scanX = scanning ? ((now - e.scanAt!) * 160) % 620 : 0;

  return (
    <div
      style={{
        position: 'absolute',
        left: r.x,
        top: r.y,
        width: 720,
        transform: `translate(-50%,-50%) scale(${r.scale})`,
        opacity: r.opacity,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 12,
      }}
    >
      {e.label ? (
        <div style={{...monoText(20, theme.fgDim)}}>
          <Rich text={e.label} />
        </div>
      ) : null}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: 112,
          borderRadius: 18,
          background: '#0d1017',
          border: `1.5px dotted ${scanning ? theme.accent : 'rgba(255,255,255,0.28)'}`,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 8,
          padding: '0 24px',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            display: 'flex',
            gap: 18,
            transform: `translateX(${-shift}px)`,
            whiteSpace: 'nowrap',
          }}
        >
          {[...e.bytes, ...e.bytes, ...e.bytes].map((b, i) => (
            <span
              key={i}
              style={{
                ...monoText(26, scanning && i % 3 === 0 ? theme.accent : theme.fg),
                fontWeight: 600,
              }}
            >
              {b}
            </span>
          ))}
        </div>
        {e.binary ? (
          <div style={{...monoText(16, theme.fgDim), opacity: 0.7, overflow: 'hidden', whiteSpace: 'nowrap'}}>
            {e.binary}
          </div>
        ) : null}
        {scanning ? (
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: 40 + scanX,
              width: 3,
              background: theme.accent,
              boxShadow: `0 0 18px 4px ${theme.accentSoft}`,
            }}
          />
        ) : null}
      </div>
    </div>
  );
};
