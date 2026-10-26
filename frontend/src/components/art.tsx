import type { CSSProperties } from "react";
import { ILLUS, COURSE_ART, SVG_CAP, SVG_BOOK, SVG_PENCIL, SVG_TROPHY } from "../data/artData";
import { SvgHtml } from "./Icon";

// Flat BK-blue course banner illustration (8 motifs: network, code, gear,
// chart, book, bulb, circuit, grad). New courses get a random motif.
export function CourseArt({ art, detail }: { art: string; detail?: boolean }) {
  return (
    <span className={"course-art" + (detail ? " detail" : "")}>
      <svg viewBox="0 0 220 132" preserveAspectRatio="xMidYMid slice" aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: COURSE_ART[art] || COURSE_ART.book }} />
    </span>
  );
}

const ART_KEYS = Object.keys(COURSE_ART);
let _lastArt: string | null = null;
export function randomArt() {
  let k = ART_KEYS[Math.floor(Math.random() * ART_KEYS.length)];
  if (ART_KEYS.length > 1) while (k === _lastArt) k = ART_KEYS[Math.floor(Math.random() * ART_KEYS.length)];
  _lastArt = k;
  return k;
}

// Custom BK empty-state illustration (flat geometric, two-tone BK blue + dot motif).
export function Illo({ name, cls }: { name: string; cls?: string }) {
  return (
    <svg className={"illo-art" + (cls ? " " + cls : "")} viewBox="0 0 220 160" fill="none" aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: ILLUS[name] || "" }} />
  );
}

export function EmptyIllo({ name, title, sub, style }: { name: string; title: string; sub: string; style?: CSSProperties }) {
  return (
    <div className="empty illo-empty" style={style}>
      <Illo name={name} />
      <div className="illo-title">{title}</div>
      {sub ? <div className="illo-sub">{sub}</div> : null}
    </div>
  );
}

// Solid 3D accent objects (never hollow / wireframe).
export const SolidCap = (props: { className?: string; style?: CSSProperties }) => <SvgHtml html={SVG_CAP} {...props} />;
export const SolidBook = (props: { className?: string; style?: CSSProperties }) => <SvgHtml html={SVG_BOOK} {...props} />;
export const SolidPencil = (props: { className?: string; style?: CSSProperties }) => <SvgHtml html={SVG_PENCIL} {...props} />;
export function Trophy() {
  return <div className="trophy-wrap"><SvgHtml html={SVG_TROPHY} /></div>;
}
