import React from "react";
import { ArchIcon } from "../types";

/** Line-art tech icons (64×64 grid, stroke = currentColor). Pure SVG: no assets, crisp at any size. */
const paths: Record<ArchIcon, React.ReactNode> = {
  client: (
    <>
      <rect x="18" y="6" width="28" height="52" rx="6" />
      <path d="M28 50h8" />
    </>
  ),
  users: (
    <>
      <circle cx="24" cy="22" r="8" />
      <path d="M10 52c0-10 6-17 14-17s14 7 14 17" />
      <circle cx="44" cy="24" r="6" />
      <path d="M41 36c8 0 13 6 13 14" />
    </>
  ),
  lb: (
    <>
      <circle cx="32" cy="13" r="7" />
      <path d="M32 20v12M32 32L14 46M32 32v14M32 32l18 14" />
      <circle cx="14" cy="51" r="5" />
      <circle cx="32" cy="51" r="5" />
      <circle cx="50" cy="51" r="5" />
    </>
  ),
  server: (
    <>
      <rect x="10" y="9" width="44" height="19" rx="4" />
      <rect x="10" y="36" width="44" height="19" rx="4" />
      <path d="M30 18.5h16M30 45.5h16" />
      <circle cx="19" cy="18.5" r="2.5" fill="currentColor" />
      <circle cx="19" cy="45.5" r="2.5" fill="currentColor" />
    </>
  ),
  db: (
    <>
      <ellipse cx="32" cy="14" rx="20" ry="7" />
      <path d="M12 14v36c0 3.9 9 7 20 7s20-3.1 20-7V14" />
      <path d="M12 32c0 3.9 9 7 20 7s20-3.1 20-7" />
    </>
  ),
  cache: <path d="M37 5L15 36h15l-4 23 23-33H34z" strokeLinejoin="round" />,
  queue: (
    <>
      <rect x="5" y="20" width="54" height="24" rx="5" />
      <path d="M19 24v16M32 24v16M45 24v16" />
    </>
  ),
};

export const Icon: React.FC<{ name: ArchIcon; size: number; color: string }> = ({ name, size, color }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" stroke={color} strokeWidth={3.5} strokeLinecap="round" style={{ color }}>
    {paths[name]}
  </svg>
);
