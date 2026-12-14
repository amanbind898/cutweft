import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { El } from "../types";
import { theme as T } from "../theme";
import { clamp } from "../anim";

type LineChartEl = Extract<El, { kind: "lineChart" }>;
type Point = { x: number; y: number; label: string; value: number };

const linePath = (points: Point[]) =>
  points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ");

/**
 * Animated market chart. Values are plotted on a zero-based indexed scale so endpoint
 * comparisons remain honest without implying unreported intermediate prices.
 */
export const LineChart: React.FC<{
  el: LineChartEl;
  at: number;
  starts: number[];
}> = ({ el, at, starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const entrance = spring({
    frame: Math.max(0, frame - Math.round(at * fps)),
    fps,
    config: { damping: 16, stiffness: 110 },
  });

  const w = 800;
  const h = el.height ?? 620;
  const svgH = 380;
  const padLeft = 82;
  const padRight = 34;
  const padTop = 42;
  const padBottom = 72;
  const plotW = w - padLeft - padRight;
  const plotH = svgH - padTop - padBottom;
  const values = [...el.data, ...(el.overlay?.data ?? [])].map((point) => point.value);
  const minVal = Math.min(0, ...values);
  const maxVal = Math.max(100, Math.ceil(Math.max(...values) / 20) * 20);
  const getX = (index: number, length: number) => padLeft + (index / Math.max(1, length - 1)) * plotW;
  const getY = (value: number) => padTop + plotH - ((value - minVal) / (maxVal - minVal)) * plotH;
  const points = el.data.map((point, index, list) => ({
    x: getX(index, list.length),
    y: getY(point.value),
    label: point.label,
    value: point.value,
  }));
  const pathD = linePath(points);
  const areaD = `${pathD} L ${points[points.length - 1].x} ${padTop + plotH} L ${points[0].x} ${padTop + plotH} Z`;
  const overlayPoints = el.overlay?.data.map((point, index, list) => ({
    x: getX(index, list.length),
    y: getY(point.value),
    label: point.label,
    value: point.value,
  }));
  const overlayPathD = overlayPoints ? linePath(overlayPoints) : undefined;

  const firstLine = starts[0] ?? at;
  const secondLine = starts[1] ?? firstLine + 1.5;
  const finalLine = starts[2] ?? secondLine + 1.5;
  const dropStart = secondLine;
  const initialProgress = el.drop
    ? el.drop.fromIndex / Math.max(1, points.length - 1)
    : 0;
  const mainProgress = el.drop
    ? interpolate(t, [firstLine, firstLine + 0.55, dropStart, dropStart + 1.1], [0, initialProgress, initialProgress, 1], clamp)
    : interpolate(t, [firstLine, firstLine + 1.25], [0, 1], clamp);
  const overlayProgress = el.overlay
    ? interpolate(t, [finalLine, finalLine + 0.9], [0, 1], clamp)
    : 0;

  const peak = el.drop ? points[el.drop.fromIndex] : undefined;
  const low = el.drop ? points[el.drop.toIndex] : undefined;
  const riderProgress = el.rider ? interpolate(t, [dropStart, dropStart + 1.1], [0, 1], clamp) : 0;
  const riderStart = el.rider ? points[el.rider.fromIndex] : undefined;
  const riderEnd = el.rider ? points[el.rider.toIndex] : undefined;
  const riderX = riderStart && riderEnd ? riderStart.x + (riderEnd.x - riderStart.x) * riderProgress : 0;
  const riderY = riderStart && riderEnd ? riderStart.y + (riderEnd.y - riderStart.y) * riderProgress : 0;
  const riderValue = el.rider
    ? Math.round(el.rider.fromValue + (el.rider.toValue - el.rider.fromValue) * riderProgress)
    : undefined;
  const dropLabelX = low ? Math.max(padLeft + 8, low.x - 212) : 0;
  const dropLabelY = svgH - 120;
  const dropSpring = spring({
    frame: Math.max(0, frame - Math.round(dropStart * fps)),
    fps,
    config: { damping: 14, stiffness: 140 },
  });
  const chipOpacity = interpolate(t, [finalLine, finalLine + 0.45], [0, 1], clamp);
  const chartId = `market-${(el.title ?? "chart").replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const ticks = [maxVal, Math.round(maxVal / 2), 0];

  return (
    <div
      style={{
        width: w,
        height: h,
        margin: "0 auto",
        position: "relative",
        borderRadius: 24,
        background: "linear-gradient(180deg, #0E1727 0%, #080D16 100%)",
        border: `1px solid rgba(${T.accentRgb},0.28)`,
        boxShadow: "0 22px 56px rgba(0,0,0,.48)",
        padding: "22px 24px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
        boxSizing: "border-box",
        opacity: entrance,
        transform: `translateY(${(1 - entrance) * 18}px)`,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 14,
          borderBottom: "1px solid rgba(255,255,255,.1)",
          paddingBottom: 12,
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div style={{ font: `800 28px ${T.font}`, color: T.text, letterSpacing: -0.5 }}>
            {el.title ?? "MARKET INDEX"}
          </div>
          <div style={{ font: `600 20px ${T.mono}`, color: T.sub, marginTop: 4 }}>
            {el.subtitle}
          </div>
        </div>
        {el.tag && (
          <div
            style={{
              flexShrink: 0,
              maxWidth: 260,
              font: `700 20px ${T.label}`,
              color: el.drop ? T.danger : T.accent,
              background: el.drop ? "rgba(244,63,94,.12)" : `rgba(${T.accentRgb},.12)`,
              border: `1px solid ${el.drop ? T.danger : T.accent}`,
              padding: "7px 11px",
              borderRadius: 8,
              letterSpacing: 0.6,
              textAlign: "center",
            }}
          >
            {el.tag}
          </div>
        )}
      </div>

      <div style={{ height: svgH, position: "relative", margin: "6px 0" }}>
        <svg width="100%" height={svgH} viewBox={`0 0 ${w} ${svgH}`}>
          <defs>
            <linearGradient id={`${chartId}-area`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={T.accent} stopOpacity="0.28" />
              <stop offset="100%" stopColor={T.accent} stopOpacity="0.015" />
            </linearGradient>
            <clipPath id={`${chartId}-reveal`}>
              <rect x={padLeft} y={padTop} width={plotW * mainProgress} height={plotH} />
            </clipPath>
            <clipPath id={`${chartId}-overlay-reveal`}>
              <rect x={padLeft} y={padTop} width={plotW * overlayProgress} height={plotH} />
            </clipPath>
          </defs>

          <text
            x={padLeft}
            y={22}
            fill="#94A3B8"
            fontSize="18"
            fontFamily={T.mono}
            fontWeight="700"
            letterSpacing="1"
          >
            {el.axisLabel ?? "INDEXED VALUE"}
          </text>

          {ticks.map((value) => {
            const y = getY(value);
            return (
              <g key={value}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={w - padRight}
                  y2={y}
                  stroke="rgba(203,213,225,.13)"
                  strokeDasharray={value === 0 ? undefined : "5 7"}
                />
                <text
                  x={padLeft - 12}
                  y={y + 7}
                  fill="#94A3B8"
                  fontSize="20"
                  fontFamily={T.mono}
                  fontWeight="700"
                  textAnchor="end"
                >
                  {value}
                </text>
              </g>
            );
          })}

          <g clipPath={`url(#${chartId}-reveal)`}>
            {points.length > 2 && <path d={areaD} fill={`url(#${chartId}-area)`} />}
            <path
              d={pathD}
              pathLength={1}
              fill="none"
              stroke={el.drop ? T.danger : T.accent}
              strokeWidth="7"
              strokeDasharray={points.length === 2 ? "0.035 0.025" : undefined}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {overlayPathD && (
            <g clipPath={`url(#${chartId}-overlay-reveal)`}>
              <path
                d={overlayPathD}
                pathLength={1}
                fill="none"
                stroke={T.sub}
                strokeWidth="5"
                strokeDasharray="9 8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          )}

          {points.map((point, index) => {
            const pointProgress = index / Math.max(1, points.length - 1);
            const visible = index === 0 || mainProgress >= pointProgress;
            const isPeak = el.drop?.fromIndex === index;
            const isLow = el.drop?.toIndex === index;
            return (
              <g key={`${point.label}-${index}`} opacity={visible ? 1 : 0}>
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={isPeak || isLow ? 9 : 6}
                  fill={isLow ? T.danger : isPeak ? T.accent : T.text}
                  stroke="#080D16"
                  strokeWidth="4"
                />
                <text
                  x={point.x}
                  y={svgH - 20}
                  fill={isLow ? T.danger : isPeak ? T.accent : T.sub}
                  fontSize="20"
                  fontFamily={T.mono}
                  fontWeight="700"
                  textAnchor={index === 0 ? "start" : index === points.length - 1 ? "end" : "middle"}
                >
                  {point.label}
                </text>
              </g>
            );
          })}

          {peak && low && t >= dropStart && (
            <g opacity={Math.min(1, dropSpring * 1.4)}>
              <line
                x1={low.x}
                y1={peak.y}
                x2={low.x}
                y2={low.y}
                stroke={T.danger}
                strokeWidth="3"
                strokeDasharray="6 6"
              />
              <rect
                x={dropLabelX}
                y={dropLabelY}
                width="196"
                height="48"
                rx="10"
                fill="#111827"
                stroke={T.danger}
                strokeWidth="2"
              />
              <text
                x={dropLabelX + 98}
                y={dropLabelY + 32}
                fill={T.danger}
                fontSize="22"
                fontWeight="900"
                fontFamily={T.mono}
                textAnchor="middle"
              >
                {el.drop?.dropPercent ?? el.drop?.label}
              </text>
            </g>
          )}

          {el.rider && riderStart && riderEnd && riderValue !== undefined && (
            <g transform={`translate(${riderX} ${riderY})`}>
              <circle r="27" fill="#FBBF24" stroke="#FFF7D6" strokeWidth="3" />
              <text
                y="7"
                fill="#111827"
                fontSize="18"
                fontFamily={T.mono}
                fontWeight="900"
                textAnchor="middle"
              >
                {riderValue}
              </text>
            </g>
          )}
        </svg>
      </div>

      {el.chips ? (
        <div style={{ display: "flex", gap: 12, opacity: chipOpacity }}>
          {el.chips.map((chip, index) => {
            const color = chip.tone === "ok" ? T.ok : T.danger;
            return (
              <div
                key={chip.title}
                style={{
                  flex: 1,
                  minWidth: 0,
                  borderRadius: 14,
                  background: chip.tone === "ok" ? "rgba(74,222,128,.07)" : "rgba(244,63,94,.07)",
                  border: `1px solid ${color}66`,
                  padding: "12px 14px",
                  transform: `translateY(${(1 - chipOpacity) * (index ? 10 : 4)}px)`,
                }}
              >
                <div style={{ font: `800 21px ${T.font}`, color }}>{chip.title}</div>
                <div style={{ font: `600 20px ${T.font}`, color: T.sub, marginTop: 5, lineHeight: 1.25 }}>
                  {chip.sub}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div
          style={{
            borderRadius: 12,
            background: "rgba(244,63,94,.07)",
            border: "1px solid rgba(244,63,94,.28)",
            padding: "13px 18px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
          }}
        >
          <span style={{ font: `800 22px ${T.font}`, color: T.danger, whiteSpace: "nowrap" }}>
            ~$480B Value Erased in 120 Days
          </span>
          <span style={{ font: `700 20px ${T.mono}`, color: T.sub, whiteSpace: "nowrap" }}>
            STAR50 · CHINA
          </span>
        </div>
      )}
    </div>
  );
};
