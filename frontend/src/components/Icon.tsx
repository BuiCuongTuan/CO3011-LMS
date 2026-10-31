import type { CSSProperties } from "react";
import { ICON_PATHS, ICON_PATHS_SOLID } from "../data/iconsData";

// Iconoir glyphs (regular outline). Path data extracted from the original app,
// which embeds the Iconoir set (MIT). Vendor SVG files are also copied under
// src/assets/icons/ for reference.
export function Icon({ name, size = 20, style }: { name: string; size?: number; style?: CSSProperties }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={style}
      dangerouslySetInnerHTML={{ __html: ICON_PATHS[name] || "" }}
    />
  );
}

// Iconoir SOLID variant — used for the ACTIVE sidebar item (outline -> filled),
// mirroring the original app's behavior. Falls back to regular when no solid exists.
export function IconSolid({ name, size = 20, style }: { name: string; size?: number; style?: CSSProperties }) {
  if (!ICON_PATHS_SOLID[name]) return <Icon name={name} size={size} style={style} />;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      style={style}
      dangerouslySetInnerHTML={{ __html: ICON_PATHS_SOLID[name] }}
    />
  );
}

// Renders a raw inline SVG string (used for the large flat illustrations that
// were authored as inline SVG in the original app).
export function SvgHtml({ html, className, style }: { html: string; className?: string; style?: CSSProperties }) {
  return <span className={className} style={style} dangerouslySetInnerHTML={{ __html: html || "" }} />;
}
