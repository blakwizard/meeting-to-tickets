"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { flags, people, sow, type FlagId } from "@/data/meeting";
import { Icon } from "./icons";
import { Button, IconButton, Pill, RoundIcon } from "./ui";

export function FlagPanel({
  id,
  index,
  total,
  onClose,
  onPrev,
  onNext,
  onResolve,
  onAlt,
  onJump,
}: {
  id: FlagId;
  index: number;
  total: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onResolve: () => void;
  onAlt: () => void;
  onJump: (t: string) => void;
}) {
  const f = flags[id];
  const [hover, setHover] = useState<number | null>(null);
  const [checked, setChecked] = useState(true);

  return (
    <motion.aside
      role="dialog"
      aria-label={f.title}
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.26, ease: [0.23, 1, 0.32, 1] }}
      className="absolute inset-y-px right-px z-20 flex w-[calc(100%-2px)] flex-col overflow-hidden rounded-xl bg-elevated shadow-[var(--mtt-panel-shadow)] md:w-[512px]"
    >
      {/* Header */}
      <div className="flex h-[54px] shrink-0 items-center gap-2 px-5">
        <Pill tone="warning">{f.pill}</Pill>
        <span className="text-label text-fg-3">
          {index + 1} of {total} {total === 1 ? "flag" : "flags"}
        </span>
        <div className="ml-auto flex items-center gap-0.5">
          <IconButton label="Previous flag" onClick={onPrev} disabled={total < 2}>
            <Icon name="chevUp" />
          </IconButton>
          <IconButton label="Next flag" onClick={onNext} disabled={total < 2}>
            <Icon name="chevDown" />
          </IconButton>
          <IconButton label="Close" onClick={onClose} className="ml-1">
            <Icon name="close" />
          </IconButton>
        </div>
      </div>

      {/* Body */}
      <motion.div
        key={id}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
        className="scrollbar-none flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto px-5 pb-8 pt-1"
      >
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-1">
            <h2 className="text-panel font-semibold text-fg">{f.title}</h2>
            <p className="text-body text-fg-2">{f.sub}</p>
          </div>

          <section className="flex flex-col gap-2">
            <div className="flex items-center gap-1.5">
              <RoundIcon>
                <Icon name="flash" size={12} />
              </RoundIcon>
              <span className="text-label font-medium text-fg-2">Agent’s read</span>
            </div>
            <p className="text-reading text-fg">
              {f.read.map((part, i) =>
                typeof part === "number" ? (
                  <Cite key={i} n={part} active={hover === part} onHover={setHover} />
                ) : (
                  <span key={i}>{part}</span>
                ),
              )}
            </p>
          </section>
        </div>

        {id === "dates" && <Timeline />}
        {id === "scope" && <SowCheck />}

        <section>
          <div className="flex h-6 items-center gap-1.5 text-label">
            <Icon name="database" size={14} className="text-icon" />
            <span className="font-medium text-fg-2">Sources</span>
            <span className="text-fg-3">{f.sources.length}</span>
          </div>
          <ul>
            {f.sources.map((s) => {
              const p = people[s.who];
              const on = hover === s.n;
              return (
                <li
                  key={s.n}
                  onMouseEnter={() => setHover(s.n)}
                  onMouseLeave={() => setHover(null)}
                  className={`-mx-2 flex gap-3 rounded-lg border-b border-hairline px-2 py-3.5 transition-colors duration-150 last:border-b-0 ${on ? "bg-hover" : ""}`}
                >
                  <span
                    className={`grid size-[18px] shrink-0 place-items-center rounded-full font-mono text-[10px] font-medium transition-colors duration-150 ${on ? "bg-accent text-on-accent" : "bg-subtle text-fg-2"}`}
                  >
                    {s.n}
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <div className="flex items-center gap-1.5 text-label">
                      <span className="font-medium text-fg">{p.name}</span>
                      <span className="text-fg-3">{p.org}</span>
                      <button
                        type="button"
                        onClick={() => onJump(s.time)}
                        className="ml-auto flex items-center gap-1 rounded px-1 font-mono text-caption text-fg-2 hover:text-accent"
                        title="Show in transcript"
                      >
                        <Icon name="play" size={10} />
                        {s.time}
                      </button>
                    </div>
                    <p className="text-body text-fg-2">“{s.quote}”</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </motion.div>

      {/* Suggestion + actions */}
      <div className="shrink-0 border-t border-hairline px-6 pb-6 pt-7">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 rounded-xl bg-accent-subtle p-4">
            <div className="flex items-center gap-1.5">
              <RoundIcon>
                <Icon name="flash" size={12} />
              </RoundIcon>
              <span className="text-body font-medium text-accent-on-subtle">{f.suggestion.title}</span>
            </div>
            <ul className="flex flex-col gap-3.5 pl-1">
              {f.suggestion.lines.map(([a, b]) => (
                <li key={a} className="flex items-center gap-2 text-body">
                  <span className="size-1.5 shrink-0 rounded-full bg-accent" />
                  <span className="font-medium text-fg">{a}</span>
                  <span className="text-fg-2">{b}</span>
                </li>
              ))}
            </ul>
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-body text-fg-2">
            <input
              type="checkbox"
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
              className="peer sr-only"
            />
            <span
              className={`grid size-4 place-items-center rounded transition-colors duration-150 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-accent ${checked ? "bg-accent text-on-accent" : "shadow-[inset_0_0_0_1px_var(--mtt-border-strong)]"}`}
            >
              {checked && <Icon name="tick" size={12} />}
            </span>
            {f.check}
          </label>
        </div>
        <div className="mt-6 flex items-center gap-2">
          <Button variant="primary" onClick={onResolve}>
            {f.primary}
          </Button>
          <Button variant="tertiary" onClick={onAlt}>
            {f.secondary}
          </Button>
          <Button variant="ghost" className="ml-auto" onClick={onClose}>
            {f.ghost}
          </Button>
        </div>
      </div>
    </motion.aside>
  );
}

function Cite({ n, active, onHover }: { n: number; active: boolean; onHover: (n: number | null) => void }) {
  return (
    <button
      type="button"
      onMouseEnter={() => onHover(n)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(n)}
      onBlur={() => onHover(null)}
      aria-label={`Source ${n}`}
      className={`mx-0.5 inline-grid size-4 translate-y-[-1px] place-items-center rounded-full align-middle font-mono text-[10px] font-medium leading-none transition-colors duration-150 ${active ? "bg-accent text-on-accent" : "bg-accent-subtle text-accent"}`}
    >
      {n}
    </button>
  );
}

/* ---------- Date timeline (Moment 1) ---------- */

// Readable (not strictly linear) day positions across 4 → 17 Dec, so Mon 8 and Tue 9 don't collide.
const KNOTS: [number, number][] = [
  [4, 0],
  [5, 7],
  [8, 30],
  [9, 44],
  [15, 86],
  [17, 100],
];
const day = (d: number) => {
  for (let i = 1; i < KNOTS.length; i++) {
    const [d0, p0] = KNOTS[i - 1];
    const [d1, p1] = KNOTS[i];
    if (d <= d1) return `${p0 + ((d - d0) / (d1 - d0)) * (p1 - p0)}%`;
  }
  return "100%";
};

function Timeline() {
  return (
    <section className="flex flex-col gap-3 rounded-xl px-4 pb-3.5 pt-4 shadow-[inset_0_0_0_1px_var(--mtt-border-hairline)]">
      <div className="flex items-center justify-between text-label">
        <span className="text-fg-2">How the dates line up</span>
        <span className="flex items-center gap-1.5 text-fg-2">
          <Icon name="calendarSmall" size={14} className="text-icon" />
          December
        </span>
      </div>
      <div className="flex flex-col gap-4">
        <Lane label="Ad screens">
          <Seg from={4.6} to={8} soft />
          <Dot at={8} soft />
        </Lane>
        <div className="flex flex-col gap-2">
          <Lane label="App launch">
            <Seg from={9} to={15} />
            <Dot at={9} />
            <Dot at={15} />
            <Seg from={15.2} to={17} soft />
          </Lane>
          <div className="flex gap-3">
            <span className="w-16 shrink-0" />
            <div className="relative h-3.5 flex-1 font-mono text-[10px] text-fg-3">
              {[
                [5, "Fri 5"],
                [8, "Mon 8"],
                [9, "Tue 9"],
                [15, "Mon 15"],
              ].map(([d, l]) => (
                <span key={l} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: day(d as number) }}>
                  {l}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3.5 text-label text-fg-2">
          <span className="flex items-center gap-1.5">
            <span className="h-1 w-3 rounded-full bg-accent" />
            Said clearly
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-1 w-3 rounded-full border border-dashed border-warning-solid" />
            Soft: “or”, “maybe”
          </span>
        </div>
      </div>
    </section>
  );
}

function Lane({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-16 shrink-0 text-label text-fg-2">{label}</span>
      <div className="relative h-5 flex-1">
        <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-hairline" />
        {children}
      </div>
    </div>
  );
}

function Seg({ from, to, soft }: { from: number; to: number; soft?: boolean }) {
  return (
    <motion.span
      initial={{ scaleX: 0 }}
      animate={{ scaleX: 1 }}
      transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1], delay: 0.15 }}
      className={`absolute top-1/2 h-1 origin-left -translate-y-1/2 rounded-full ${soft ? "border border-dashed border-warning-solid bg-warning-bg" : "bg-accent"}`}
      style={{ left: day(from), width: `calc(${day(to)} - ${day(from)})` }}
    />
  );
}

function Dot({ at, soft }: { at: number; soft?: boolean }) {
  return (
    <span
      className={`absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-elevated ${soft ? "bg-warning-solid" : "bg-accent"}`}
      style={{ left: day(at) }}
    />
  );
}

/* ---------- SOW check (Moment 2) ---------- */

function SowCheck() {
  return (
    <section className="flex flex-col gap-3 rounded-xl p-4 shadow-[inset_0_0_0_1px_var(--mtt-border-hairline)]">
      <div className="flex items-start gap-2">
        <Icon name="database" size={16} className="mt-0.5 text-icon" />
        <div className="flex-1">
          <p className="text-body font-medium text-fg">Checked against Harvest SOW v2</p>
          <p className="text-label text-fg-3">Signed 12 Nov · Section 3, Deliverables</p>
        </div>
        <span className="text-label font-medium text-accent">Open</span>
      </div>
      <ul className="flex flex-col gap-1">
        {sow.map((r) => (
          <li
            key={r.label}
            className={`flex items-start gap-2 rounded-lg px-2 py-1.5 ${r.match === "no" ? "bg-warning-bg" : ""}`}
          >
            <span
              className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded-full ${
                r.match === "yes"
                  ? "text-success-solid"
                  : r.match === "close"
                    ? "text-warning-solid"
                    : "text-danger-solid"
              }`}
            >
              <Icon name={r.match === "yes" ? "decision" : r.match === "close" ? "conflict" : "close"} size={14} />
            </span>
            <div className="flex-1">
              <p className="text-body text-fg">{r.label}</p>
              {r.note && <p className="text-label text-fg-3">{r.note}</p>}
            </div>
            <span className="font-mono text-caption text-fg-3">{r.ref}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
