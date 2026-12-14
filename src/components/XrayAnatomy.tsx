import React from "react";
import { theme as T } from "../theme";

type Props = {
  width?: number;
  height?: number;
  highlight?: "all" | "brain" | "liver" | "none";
  activePart?: "all" | "frontal" | "cerebellum" | "hippocampus" | "liver";
  pulse?: number;
  style?: React.CSSProperties;
};

/**
 * Cinematic translucent X-ray anatomical silhouette.
 * Highlights the Brain (neural impairment) and Liver (acetaldehyde toxicity) in glowing fiery neon,
 * matching the documentary aesthetic of MeanwhileMayank / Vox.
 */
export const XrayAnatomy: React.FC<Props> = ({
  width = 460,
  height = 620,
  highlight = "all",
  activePart = "all",
  pulse = 1,
  style,
}) => {
  const showBrain = highlight === "all" || highlight === "brain";
  const showLiver = highlight === "all" || highlight === "liver";

  const brainGlow = showBrain ? "#F59E0B" : "rgba(148, 163, 184, 0.3)";
  const liverGlow = showLiver ? "#EF4444" : "rgba(148, 163, 184, 0.3)";

  return (
    <div style={{ position: "relative", width, height, ...style }}>
      <svg
        viewBox="0 0 360 480"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ width: "100%", height: "100%", overflow: "visible" }}
      >
        <defs>
          {/* Neon Glow Filters */}
          <filter id="brain-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur1" />
            <feGaussianBlur in="SourceGraphic" stdDeviation="16" result="blur2" />
            <feMerge>
              <feMergeNode in="blur2" />
              <feMergeNode in="blur1" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id="liver-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="blur1" />
            <feGaussianBlur in="SourceGraphic" stdDeviation="20" result="blur2" />
            <feMerge>
              <feMergeNode in="blur2" />
              <feMergeNode in="blur1" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Gradients */}
          <linearGradient id="body-grad" x1="180" y1="20" x2="180" y2="460" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.28" />
            <stop offset="40%" stopColor="#0284C7" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#0369A1" stopOpacity="0.04" />
          </linearGradient>

          <linearGradient id="brain-grad" x1="180" y1="40" x2="180" y2="130" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="45%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>

          <linearGradient id="liver-grad" x1="150" y1="240" x2="220" y2="330" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FCA5A5" />
            <stop offset="40%" stopColor="#EF4444" />
            <stop offset="100%" stopColor="#991B1B" />
          </linearGradient>
        </defs>

        {/* --- 1. OUTER BODY SILHOUETTE (Translucent X-Ray wireframe) --- */}
        {/* Head & Neck */}
        <path
          d="M180 32 C135 32 120 70 120 110 C120 145 138 170 152 186 C154 195 156 215 156 226 L120 238 C80 252 56 280 44 320 L30 460 L330 460 L316 320 C304 280 280 252 240 238 L204 226 C204 215 206 195 208 186 C222 170 240 145 240 110 C240 70 225 32 180 32 Z"
          fill="url(#body-grad)"
          stroke="rgba(56, 189, 248, 0.45)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Faint Skeletal / Ribs Overlay */}
        <g stroke="rgba(148, 163, 184, 0.18)" strokeWidth="1.8" strokeLinecap="round">
          {/* Spine center line */}
          <line x1="180" y1="185" x2="180" y2="440" strokeDasharray="6 6" />
          {/* Clavicles */}
          <path d="M180 230 Q140 220 90 245" />
          <path d="M180 230 Q220 220 270 245" />
          {/* Ribcage arcs */}
          <path d="M178 260 Q145 255 118 280 Q140 300 178 290" />
          <path d="M182 260 Q215 255 242 280 Q220 300 182 290" />
          <path d="M178 295 Q145 290 125 315 Q145 330 178 320" />
          <path d="M182 295 Q215 290 235 315 Q215 330 182 320" />
          <path d="M178 330 Q150 325 132 350 Q155 365 178 355" />
          <path d="M182 330 Q210 325 228 350 Q205 365 182 355" />
        </g>

        {/* Blood Vessel / Digestive Tract path from mouth to liver */}
        <path
          d="M180 160 Q180 200 180 250 Q180 280 195 295"
          stroke={showBrain || showLiver ? "rgba(245, 158, 11, 0.6)" : "rgba(148, 163, 184, 0.25)"}
          strokeWidth="3"
          strokeDasharray="4 4"
        />

        {/* --- 2. GLOWING BRAIN --- */}
        <g
          filter={showBrain ? "url(#brain-glow)" : undefined}
          transform={showBrain && pulse !== 1 ? `scale(${pulse})` : undefined}
          style={{ transformOrigin: "180px 105px" }}
        >
          {/* Cerebrum Main Body */}
          <path
            d="M180 50 C150 50 134 68 134 94 C134 116 142 132 156 140 C162 144 170 145 180 145 C190 145 198 144 204 140 C218 132 226 116 226 94 C226 68 210 50 180 50 Z"
            fill={showBrain ? "url(#brain-grad)" : "rgba(148, 163, 184, 0.15)"}
            stroke={brainGlow}
            strokeWidth="2.5"
            opacity={0.92}
          />

          {/* Brain Convolutions & Lobes detail lines */}
          <g stroke={showBrain ? "#FFFFFF" : "rgba(148, 163, 184, 0.3)"} strokeWidth="2.2" strokeLinecap="round" opacity={showBrain ? 0.85 : 0.4}>
            {/* Frontal lobe fissure (left/front) */}
            <path d="M152 75 Q165 80 178 72 Q195 82 208 75" />
            <path d="M142 95 Q160 90 180 98 Q200 88 218 95" />
            <path d="M148 115 Q165 110 180 120 Q195 110 212 115" />
            {/* Central sulcus */}
            <path d="M180 55 Q178 85 180 135" strokeDasharray="3 3" />
            {/* Cerebellum ripples at base */}
            <path d="M162 134 Q180 138 198 134" strokeWidth="2.8" stroke="#FDE047" />
            <path d="M166 140 Q180 144 194 140" strokeWidth="2.8" stroke="#FDE047" />
          </g>

          {/* Active Brain Region Pinpoint */}
          {activePart === "frontal" && (
            <circle cx="155" cy="85" r="14" fill="#EF4444" opacity="0.6" filter="url(#brain-glow)" />
          )}
          {activePart === "cerebellum" && (
            <circle cx="180" cy="138" r="14" fill="#EF4444" opacity="0.6" filter="url(#brain-glow)" />
          )}
          {activePart === "hippocampus" && (
            <circle cx="180" cy="108" r="14" fill="#EF4444" opacity="0.6" filter="url(#brain-glow)" />
          )}
        </g>

        {/* --- 3. GLOWING LIVER --- */}
        <g
          filter={showLiver ? "url(#liver-glow)" : undefined}
          transform={showLiver && pulse !== 1 ? `scale(${pulse})` : undefined}
          style={{ transformOrigin: "195px 315px" }}
        >
          {/* Anatomical Liver Wedge (Anatomical Right = Viewer's Left/Center, spans x: 145 to 240, y: 285 to 350) */}
          <path
            d="M150 300 C155 280 195 272 235 285 C245 295 248 315 242 330 C230 348 185 358 155 345 C146 338 145 315 150 300 Z"
            fill={showLiver ? "url(#liver-grad)" : "rgba(148, 163, 184, 0.15)"}
            stroke={liverGlow}
            strokeWidth="3"
            opacity={0.95}
          />
          {/* Liver Lobes demarcation */}
          <path
            d="M195 278 Q198 310 192 350"
            stroke={showLiver ? "#FEF2F2" : "rgba(148, 163, 184, 0.3)"}
            strokeWidth="2"
            strokeDasharray="2 3"
            opacity={0.7}
          />
          {/* Acetaldehyde toxicity indicator veins */}
          {showLiver && (
            <g stroke="#FCA5A5" strokeWidth="1.6" strokeLinecap="round" opacity="0.8">
              <path d="M175 305 Q185 315 178 330" />
              <path d="M210 300 Q215 318 225 325" />
            </g>
          )}
        </g>

        {/* Callout Badges inside Graphic */}
        {showBrain && (
          <g transform="translate(245, 65)">
            <rect x="0" y="0" width="105" height="32" rx="8" fill="rgba(15, 23, 42, 0.85)" stroke="#F59E0B" strokeWidth="1.5" />
            <text x="52" y="21" fill="#FDE047" fontSize="13" fontWeight="800" fontFamily={T.mono} textAnchor="middle" letterSpacing="1">
              BRAIN · 6 MIN
            </text>
            <line x1="-12" y1="16" x2="0" y2="16" stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="2 2" />
          </g>
        )}

        {showLiver && (
          <g transform="translate(10, 310)">
            <rect x="0" y="0" width="118" height="32" rx="8" fill="rgba(15, 23, 42, 0.85)" stroke="#EF4444" strokeWidth="1.5" />
            <text x="59" y="21" fill="#FCA5A5" fontSize="13" fontWeight="800" fontFamily={T.mono} textAnchor="middle" letterSpacing="1">
              LIVER · 1 DRINK/HR
            </text>
            <line x1="118" y1="16" x2="145" y2="315" stroke="#EF4444" strokeWidth="1.5" strokeDasharray="2 2" />
          </g>
        )}
      </svg>
    </div>
  );
};
