"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { FlagId } from "@/data/meeting";
import { recapAgreed, recapAsks, recapCopy, recapDates, tones, type ToneId } from "@/data/tabs";
import { Avatar, Button, Pill, RoundIcon } from "./ui";
import { Icon } from "./icons";

type Section = "agreed" | "dates" | "asks" | "newreq";
const EASE = [0.23, 1, 0.32, 1] as const;

export function RecapTab({
  openFlags,
  sent,
  onSend,
  onResolveFlag,
  onCopy,
  onJump,
}: {
  openFlags: FlagId[];
  sent: boolean;
  onSend: () => void;
  onResolveFlag: (f: FlagId) => void;
  onCopy: () => void;
  onJump: (t: string) => void;
}) {
  const [tone, setTone] = useState<ToneId>("friendly");
  const [showSources, setShowSources] = useState(true);
  const [rewriting, setRewriting] = useState(false);
  const [on, setOn] = useState<Record<Section, boolean>>({ agreed: true, dates: true, asks: true, newreq: true });

  const datesOpen = openFlags.includes("dates");
  const scopeOpen = openFlags.includes("scope");
  const ownerOpen = openFlags.includes("owner");
  const c = recapCopy[tone];
  const asks = datesOpen ? recapAsks.slice(1) : recapAsks;

  const rewrite = () => {
    setRewriting(true);
    setTimeout(() => setRewriting(false), 900);
  };

  const src = (t: string) =>
    showSources ? (
      <button
        type="button"
        onClick={() => onJump(t)}
        title="Show in transcript"
        className="ml-1.5 rounded px-1 font-mono text-caption text-fg-3 hover:bg-hover hover:text-accent"
      >
        {t}
      </button>
    ) : null;

  const sections: { id: Section; label: string; count: number; disabled?: string }[] = [
    { id: "agreed", label: "What we agreed", count: recapAgreed.length },
    { id: "dates", label: "Dates", count: datesOpen ? 0 : recapDates.length, disabled: datesOpen ? "Date conflict still open" : undefined },
    { id: "asks", label: "Asks for Harvest", count: asks.length },
    { id: "newreq", label: "New request", count: scopeOpen ? 0 : 1, disabled: scopeOpen ? "Scope flag still open" : undefined },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
      {/* Composer */}
      <div className="flex flex-col overflow-hidden rounded-xl shadow-[inset_0_0_0_1px_var(--mtt-border-hairline)]">
        <Field label="To">
          <Chip id="rachel" />
          <Chip id="kofi" />
        </Field>
        <Field label="Cc">
          <Chip id="seyi" />
          <Chip id="dami" />
        </Field>
        <Field label="Subject">
          <span className="text-body text-fg">Recap: checkout &amp; home review, Thu 4 Dec</span>
        </Field>

        <div className="flex flex-wrap items-center gap-3 border-b border-hairline bg-subtle px-4 py-2">
          <div className="flex rounded-lg bg-canvas p-0.5 shadow-[inset_0_0_0_1px_var(--mtt-border-hairline)]">
            {tones.map((t) => (
              <button
                key={t.id}
                type="button"
                disabled={sent}
                onClick={() => setTone(t.id)}
                className={`h-7 rounded-md px-2.5 text-label font-medium transition-colors duration-150 ${tone === t.id ? "bg-surface text-fg shadow-[0_0_0_1px_var(--mtt-border-hairline)]" : "text-fg-2 hover:text-fg"}`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <label className="ml-auto flex cursor-pointer items-center gap-2 text-label text-fg-2">
            <span
              className={`relative h-4 w-7 rounded-full transition-colors duration-200 ${showSources ? "bg-accent" : "bg-strong"}`}
            >
              <motion.span
                className="absolute top-0.5 size-3 rounded-full bg-white shadow"
                animate={{ left: showSources ? 14 : 2 }}
                transition={{ duration: 0.2, ease: EASE }}
              />
            </span>
            <input type="checkbox" className="sr-only" checked={showSources} onChange={(e) => setShowSources(e.target.checked)} />
            Show sources
          </label>
          <Button variant="ghost" className="h-7 px-2 text-label" disabled={sent} onClick={rewrite} icon={<Icon name="replay" size={13} />}>
            Rewrite
          </Button>
        </div>

        <div className="relative min-h-[420px] px-6 py-5 text-reading text-fg">
          <AnimatePresence mode="wait">
            {rewriting ? (
              <motion.div key="sk" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col gap-3 pt-1">
                {[0.4, 0.9, 0.7, 0.85, 0.6, 0.75].map((w, i) => (
                  <span key={i} className="h-3 animate-pulse rounded-full bg-subtle" style={{ width: `${w * 100}%` }} />
                ))}
              </motion.div>
            ) : (
              <motion.div
                key={tone}
                initial={{ opacity: 0, filter: "blur(3px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, filter: "blur(3px)" }}
                transition={{ duration: 0.22, ease: EASE }}
                className="flex flex-col gap-4"
              >
                <p>{c.hi}</p>
                <p>{c.open}</p>
                <AnimatePresence initial={false}>
                  {on.agreed && (
                    <Block key="agreed" title="What we agreed">
                      {recapAgreed.map(([t, s]) => (
                        <Li key={s}>
                          {t}
                          {src(s)}
                        </Li>
                      ))}
                    </Block>
                  )}
                  {on.dates &&
                    (datesOpen ? (
                      <Block key="dates-open" title="Dates">
                        <div className="flex items-center gap-2 rounded-lg bg-warning-bg px-3 py-2 text-body text-warning">
                          <Icon name="conflict" size={14} className="text-warning-solid" />
                          The dates are still in conflict, so they’re left out for now.
                          <button type="button" onClick={() => onResolveFlag("dates")} className="ml-auto font-medium underline-offset-2 hover:underline">
                            Resolve
                          </button>
                        </div>
                      </Block>
                    ) : (
                      <Block key="dates" title="Dates">
                        {recapDates.map(([t, s]) => (
                          <Li key={s}>
                            {t}
                            {src(s)}
                          </Li>
                        ))}
                      </Block>
                    ))}
                  {on.asks && (
                    <Block key="asks" title={c.asks}>
                      {asks.map(([t, s]) => (
                        <Li key={s}>
                          {t}
                          {src(s)}
                        </Li>
                      ))}
                    </Block>
                  )}
                  {on.newreq && !scopeOpen && (
                    <motion.div
                      key="newreq"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <div className="rounded-xl bg-accent-subtle p-4">
                        <div className="mb-2 flex items-center gap-1.5 text-label font-medium text-accent-on-subtle">
                          <RoundIcon>
                            <Icon name="flash" size={12} />
                          </RoundIcon>
                          New request · worded with care
                        </div>
                        <p>
                          {c.newReq}
                          {src("18:30")}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
                <p className="whitespace-pre-line">{c.bye}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-2 border-t border-hairline px-4 py-3">
          <span className="flex items-center gap-1.5 text-label text-fg-3">
            {sent ? (
              <>
                <Icon name="decision" size={14} className="text-success-solid" />
                <span className="text-success">Sent to Rachel and Kofi · just now</span>
              </>
            ) : (
              "Draft saved · 2 min ago"
            )}
          </span>
          <Button variant="tertiary" className="ml-auto" onClick={onCopy} icon={<Icon name="copy" size={14} />}>
            Copy text
          </Button>
          <Button variant="primary" disabled={sent} onClick={onSend} icon={<Icon name="send" size={16} />}>
            {sent ? "Sent" : "Send to Rachel & Kofi"}
          </Button>
        </div>
      </div>

      {/* Side */}
      <div className="flex flex-col gap-4">
        <div className="rounded-xl p-4 shadow-[inset_0_0_0_1px_var(--mtt-border-hairline)]">
          <p className="text-body font-medium">What goes to Harvest</p>
          <p className="mb-3 text-label text-fg-3">Only client-facing items. Untick to leave a part out.</p>
          <ul className="flex flex-col gap-1">
            {sections.map((s) => (
              <li key={s.id}>
                <label className={`flex h-8 items-center gap-2 rounded-md px-1 text-body ${s.disabled ? "text-fg-3" : "cursor-pointer text-fg hover:bg-hover"}`}>
                  <input
                    type="checkbox"
                    className="peer sr-only"
                    disabled={!!s.disabled || sent}
                    checked={on[s.id] && !s.disabled}
                    onChange={(e) => setOn((o) => ({ ...o, [s.id]: e.target.checked }))}
                  />
                  <span
                    className={`grid size-4 place-items-center rounded transition-colors ${on[s.id] && !s.disabled ? "bg-accent text-on-accent" : "shadow-[inset_0_0_0_1px_var(--mtt-border-strong)]"}`}
                  >
                    {on[s.id] && !s.disabled && <Icon name="tick" size={12} />}
                  </span>
                  {s.label}
                  <span className="ml-auto text-label text-fg-3">{s.disabled ? "—" : s.count}</span>
                </label>
              </li>
            ))}
          </ul>
          <p className="mb-1.5 mt-4 text-label text-fg-3">Kept internal</p>
          <ul className="flex flex-col gap-1.5 text-label text-fg-2">
            <li>Rewrite empty-cart copy{ownerOpen ? " (no owner yet)" : ""}</li>
            <li>Build the reorder strip (blocked)</li>
            <li>Share the Figma link</li>
          </ul>
        </div>

        {openFlags.length > 0 && (
          <div className="rounded-xl bg-subtle p-4">
            <p className="flex items-center gap-1.5 text-body font-medium text-warning">
              <Icon name="conflict" size={14} className="text-warning-solid" />
              {openFlags.length} {openFlags.length === 1 ? "flag" : "flags"} still open
            </p>
            <p className="mt-1 text-label text-fg-2">Anything flagged stays out of the recap until you decide.</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {openFlags.map((f) => (
                <button key={f} type="button" onClick={() => onResolveFlag(f)} className="rounded-full">
                  <Pill tone="warning">{f === "dates" ? "Date conflict" : f === "scope" ? "Scope change?" : "No owner"} →</Pill>
                </button>
              ))}
            </div>
          </div>
        )}

        {!scopeOpen && (
          <div className="rounded-xl bg-accent-subtle p-4">
            <p className="flex items-center gap-1.5 text-body font-medium text-accent-on-subtle">
              <RoundIcon>
                <Icon name="flash" size={12} />
              </RoundIcon>
              Why the scope paragraph reads this way
            </p>
            <p className="mt-2 text-label text-fg-2">
              It says “a new piece of work” instead of “out of scope”, gives Kofi a next step and a date, and leaves the decision with him. Nothing is promised before the quote.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-11 items-center gap-3 border-b border-hairline px-4 py-1.5">
      <span className="w-14 text-label text-fg-3">{label}</span>
      <div className="flex flex-wrap items-center gap-1.5">{children}</div>
    </div>
  );
}

function Chip({ id }: { id: "rachel" | "kofi" | "seyi" | "dami" }) {
  const names = { rachel: "Rachel Mensah", kofi: "Kofi Asante", seyi: "Seyi Bakare", dami: "Dami Okafor" };
  return (
    <span className="flex h-7 items-center gap-1.5 rounded-full bg-subtle pl-1 pr-2.5 text-label text-fg">
      <Avatar id={id} size={20} />
      {names[id]}
    </span>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.25, ease: EASE }}
      className="overflow-hidden"
    >
      <p className="mb-1.5 text-body font-medium text-fg-2">{title}</p>
      <ul className="flex flex-col gap-1.5">{children}</ul>
    </motion.div>
  );
}

function Li({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-2">
      <span className="mt-[9px] size-1 shrink-0 rounded-full bg-fg-3" />
      <span>{children}</span>
    </li>
  );
}
