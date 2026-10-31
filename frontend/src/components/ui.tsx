import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { fmtScore, remainingInfo, initials } from "../data/helpers";
import type { Assignment, AssignmentType, DonutCategory, DropdownOption, WeekColumn } from "../types";

/* ---------------- Chart tooltip (fixed-position, follows pointer) ---------------- */
let tipEl: HTMLElement | null = null;
function showTip(e: { clientX: number; clientY: number }, text: string): void {
  if (!tipEl) tipEl = document.getElementById("chart-tip");
  if (!tipEl || !text) return;
  tipEl.textContent = text;
  tipEl.style.left = Math.min(e.clientX + 14, window.innerWidth - 250) + "px";
  tipEl.style.top = e.clientY + 16 + "px";
  tipEl.classList.add("on");
}
function hideTip() {
  if (tipEl) tipEl.classList.remove("on");
}
export function tipProps(text: string) {
  return {
    onPointerMove: (e: ReactPointerEvent) => showTip(e, text),
    onPointerLeave: hideTip,
  };
}
export function ChartTipHost() {
  return <div className="chart-tip" id="chart-tip" role="tooltip" />;
}

/* ---------------- Custom BK dropdown (replaces native <select>) ---------------- */
export function Dropdown({ id, options, value, onChange, className }: { id?: string; options: DropdownOption[]; value: string; onChange?: (v: string) => void; className?: string }) {
  const [open, setOpen] = useState(false);
  const [hl, setHl] = useState(0);
  const ref = useRef<HTMLDivElement | null>(null);
  const cur = options.find((o) => String(o.v) === String(value)) || options[0] || { v: "", t: "" };

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: PointerEvent) => {
      if (ref.current && e.target instanceof Node && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDoc);
    return () => document.removeEventListener("pointerdown", onDoc);
  }, [open ]);

  const pick = (o: DropdownOption) => {
    setOpen(false);
    onChange && onChange(o.v);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") setOpen(false);
    else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) setOpen(true);
      else setHl((h) => Math.min(h + 1, options.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHl((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter" && open) {
      e.preventDefault();
      if (options[hl]) pick(options[hl]);
    }
  };

  return (
    <div className={"dd" + (open ? " open" : "") + (className ? " " + className : "")} id={id} ref={ref} onKeyDown={onKey}>
      <button type="button" className="dd-btn" aria-haspopup="listbox" aria-expanded={open}
        onClick={() => { setHl(Math.max(0, options.findIndex((o) => String(o.v) === String(cur.v)))); setOpen(!open); }}>
        <span className="dd-val" title={cur.t}>{cur.t}</span>
        <span className="dd-chev"><Icon name="chevD" size={16} /></span>
      </button>
      {open && (
        <div className="dd-menu" role="listbox" aria-label="Danh sách lựa chọn">
          {options.map((o, i) => (
            <button type="button" key={String(o.v)}
              className={"dd-opt" + (String(o.v) === String(cur.v) ? " sel" : "") + (i === hl ? " hl" : "")}
              role="option" aria-selected={String(o.v) === String(cur.v)}
              onMouseEnter={() => setHl(i)} onClick={() => pick(o)}>
              <span className="dd-opt-tx">{o.t}</span>
              <span className="dd-tick"><Icon name="check" size={14} /></span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------- Toggle switch ---------------- */
export function Switch({ checked, onChange, ariaLabel }: { checked?: boolean; onChange?: (v: boolean) => void; ariaLabel?: string }) {
  return (
    <label className="switch">
      <input type="checkbox" checked={!!checked} aria-label={ariaLabel}
        onChange={(e) => onChange && onChange(e.target.checked)} />
      <span className="tr" />
    </label>
  );
}

/* ---------------- Status chips & type tiles ---------------- */
export function StatusChip({ tone, children, dotPulse }: { tone?: string; children: ReactNode; dotPulse?: boolean }) {
  return (
    <span className={"chip " + (tone || "")}>
      <span className={"dot" + (dotPulse ? " pulse" : "")} />
      {children}
    </span>
  );
}

export function TypeTile({ type }: { type: AssignmentType }) {
  return (
    <span className={"type-tile " + (type === "quiz" ? "quiz" : "file")}>
      <Icon name={type === "quiz" ? "zap" : "fileUp"} size={12} />
    </span>
  );
}

export function TypeChip({ assign }: { assign: Assignment }) {
  return (
    <span className="chip">
      <TypeTile type={assign.type} />
      {assign.type === "quiz" ? "Trắc nghiệm · chấm tự động" : "Nộp file"}
    </span>
  );
}

export function MineChip({ assign }: { assign: Assignment }) {
  const m = assign.mine;
  if (!m) return null;
  if (m.state === "graded")
    return <StatusChip tone="green">Đã chấm · {fmtScore(m.score)}/{assign.max}</StatusChip>;
  if (m.state === "submitted")
    return m.late
      ? <StatusChip tone="amber">Đã nộp · Nộp trễ</StatusChip>
      : <StatusChip tone="green">Đã nộp · Đúng hạn</StatusChip>;
  const ri = remainingInfo(assign);
  return (
    <StatusChip tone="red" dotPulse={ri.level === "critical" || ri.level === "urgent"}>
      Chưa nộp
    </StatusChip>
  );
}

/* Urgency ring + "còn X ngày Y giờ" label */
export function Urgency({ assign, showPulse, now }: { assign: Assignment; showPulse?: boolean; now?: Date }) {
  const r = remainingInfo(assign, now);
  if (!r.label) return null;
  const frac = r.ms === Infinity ? 1 : Math.max(0, Math.min(1, r.ms / (7 * 864e5)));
  const circ = (2 * Math.PI * 7).toFixed(1);
  const off = (Number(circ) * (1 - frac)).toFixed(1);
  const col = r.level === "critical" ? "#d63d2f" : r.level === "urgent" ? "#c77400" : r.level === "done" ? "#178a50" : "#0a6ac6";
  return (
    <span className={"urgency " + r.level}>
      {showPulse && (r.level === "urgent" || r.level === "critical") ? <span className="pulse" /> : null}
      <svg width="18" height="18" viewBox="0 0 18 18" style={{ transform: "rotate(-90deg)" }}>
        <circle cx="9" cy="9" r="7" fill="none" stroke="#dbe9f6" strokeWidth="2.6" />
        <circle cx="9" cy="9" r="7" fill="none" stroke={col} strokeWidth="2.6" strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={off} />
      </svg>
      {r.label}
    </span>
  );
}

/* ---------------- Stat cards ---------------- */
export function StatCard({ icon, tone, num, label, delta, className, onClick }: { icon: string; tone?: string; num: ReactNode; label: ReactNode; delta?: ReactNode; className?: string; onClick?: () => void }) {
  const inner = (
    <>
      <div className={"ic " + (tone || "")}><Icon name={icon} size={20} /></div>
      <div className="stat-num">{num}</div>
      <div className="stat-lbl">{label}</div>
      {delta ? <div className="stat-delta" style={{ color: "var(--muted)" }}>{delta}</div> : null}
    </>
  );
  if (onClick)
    return (
      <button type="button" className={"card stat-card" + (className ? " " + className : "")} onClick={onClick}
        style={{ textAlign: "left", font: "inherit", color: "inherit", cursor: "pointer", width: "100%" }}>
        {inner}
      </button>
    );
  return <div className={"card stat-card" + (className ? " " + className : "")}>{inner}</div>;
}

export function MiniStat({ icon, t1, t2 }: { icon: string; t1: ReactNode; t2: ReactNode }) {
  return (
    <div className="mini">
      <span className="ic"><Icon name={icon} size={19} /></span>
      <span style={{ minWidth: 0 }}>
        <span className="t1" style={{ display: "block" }}>{t1}</span>
        <span className="t2" style={{ display: "block" }}>{t2}</span>
      </span>
    </div>
  );
}

/* ---------------- Donut chart (SVG, hover tooltips + legend) ---------------- */
export function Donut({ cats, total, centerLabel, size, note }: { cats: DonutCategory[]; total: number; centerLabel?: ReactNode; size?: number; note?: string }) {
  const R = 70;
  const C = 2 * Math.PI * R;
  let acc = 0;
  const segs = cats
    .filter((c) => c.n > 0)
    .map((c, i) => {
      const frac = total ? c.n / total : 0;
      const len = Math.max(frac * C - 3, 2);
      const off = -acc * C;
      acc += frac;
      return (
        <circle key={i} className="donut-seg" cx="88" cy="88" r={R} stroke={c.color}
          strokeDasharray={len.toFixed(1) + " " + (C - len).toFixed(1)} strokeDashoffset={off.toFixed(1)}
          {...tipProps(c.label + (c.range ? " (" + c.range + ")" : "") + ": " + c.n + " · " + (total ? Math.round(frac * 100) : 0) + "%")} />
      );
    });
  return (
    <div className="donut-layout">
      <div className="donut-wrap" style={size ? { width: size, height: size } : undefined}>
        <svg viewBox="0 0 176 176">
          <circle cx="88" cy="88" r={R} fill="none" stroke="#eef4fa" strokeWidth="22" />
          {segs}
        </svg>
        <div className="donut-center">
          <b>{total}</b>
          <span>{centerLabel}</span>
        </div>
      </div>
      <div className="donut-legend">
        {cats.map((c, i) => (
          <div className="donut-leg" key={i}>
            <span className="sw" style={{ background: c.color }} />
            {c.label} {c.range ? <span>({c.range})</span> : null}
            <b>{c.n} · {total ? Math.round((c.n / total) * 100) : 0}%</b>
          </div>
        ))}
        {note ? <p className="chart-note" style={{ marginTop: 2 }}>{note}</p> : null}
      </div>
    </div>
  );
}

/* ---------------- Weekly bar chart (SVG/div bars, hover tooltips) ---------------- */
export function WeekChart({ weeks, renderVal, tipText, note, barHeight = 104 }: { weeks: WeekColumn[]; renderVal?: (w: WeekColumn) => ReactNode; tipText: (w: WeekColumn) => string; note?: ReactNode; barHeight?: number }) {
  const mx = Math.max(...weeks.map((w) => w.v), 1);
  return (
    <>
      <div className="week-chart">
        {weeks.map((w, i) => (
          <div className="week-col" key={i}>
            <span className="week-val">{renderVal ? renderVal(w) : w.v}</span>
            <div className={"week-bar" + (w.low ? " low" : "")}
              style={{ height: Math.max(6, Math.round((w.v / mx) * barHeight)) + "px", animationDelay: i * 70 + "ms" }}
              {...tipProps(tipText(w))} />
            <span className="week-lab">{w.l}<small>{w.s}</small></span>
          </div>
        ))}
      </div>
      {note ? <p className="chart-note">{note}</p> : null}
    </>
  );
}

/* ---------------- Avatar ---------------- */
export function Avatar({ name, av, size }: { name: string; av?: string; size?: string }) {
  return <span className={"avatar " + (av || "") + (size ? " " + size : "")}>{initials(name)}</span>;
}
