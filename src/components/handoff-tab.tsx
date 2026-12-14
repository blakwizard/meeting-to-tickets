"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { people } from "@/data/meeting";
import { briefs, handoffPeople, type HandoffId } from "@/data/tabs";
import { Avatar, Button, Pill, RoundIcon } from "./ui";
import { Icon } from "./icons";

const EASE = [0.23, 1, 0.32, 1] as const;
// A fixed, natural-looking waveform.
const BARS = Array.from({ length: 48 }, (_, i) => 0.25 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.45)) * 0.75);

export function HandoffTab({
  ownerOpen,
  sent,
  onSend,
  onJump,
}: {
  ownerOpen: boolean;
  sent: Record<HandoffId, boolean>;
  onSend: (id: HandoffId) => void;
  onJump: (t: string) => void;
}) {
  const [sel, setSel] = useState<HandoffId>("ife");
  const b = briefs[sel];
  const person = handoffPeople.find((p) => p.id === sel)!;

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
      <div className="h-fit overflow-hidden rounded-xl shadow-[inset_0_0_0_1px_var(--mtt-border-hairline)]">
        <div className="border-b border-hairline px-4 py-3">
          <p className="text-body font-medium">Who needs to know</p>
          <p className="text-label text-fg-3">One short brief per person, with clips from the call.</p>
        </div>
        <ul>
          {handoffPeople.map((p) => {
            const on = sel === p.id;
            const status = sent[p.id] ? "Sent" : p.id === "ife" && ownerOpen ? "Drafting" : "Ready";
            return (
              <li key={p.id} className="border-b border-hairline last:border-b-0">
                <button
                  type="button"
                  onClick={() => setSel(p.id)}
                  className={`relative flex w-full items-start gap-3 px-4 py-3 text-left transition-colors duration-150 ${on ? "bg-hover" : "hover:bg-hover"}`}
                >
                  {on && <motion.span layoutId="handoff-sel" className="absolute inset-y-0 left-0 w-0.5 bg-accent" />}
                  {p.avatar ? <Avatar id={p.avatar} size={28} /> : <Avatar id="ife" size={28} />}
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="flex items-center gap-1.5 text-body">
                      <span className="font-medium">{p.name}</span>
                      <span className="text-label text-fg-3">{p.role}</span>
                    </span>
                    <span className="text-label text-fg-3">{p.meta}</span>
                    {p.warn && <span className="text-label text-warning">{p.warn}</span>}
                  </span>
                  <Pill tone={status === "Sent" ? "success" : status === "Drafting" ? "info" : "neutral"}>{status}</Pill>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="flex items-center gap-2 border-t border-hairline px-4 py-3 text-body text-fg-3">
          <Icon name="plus" size={14} />
          Add someone
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={sel}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2, ease: EASE }}
          className="flex flex-col overflow-hidden rounded-xl shadow-[inset_0_0_0_1px_var(--mtt-border-hairline)]"
        >
          <div className="flex items-center gap-3 border-b border-hairline px-5 py-4">
            {person.avatar ? <Avatar id={person.avatar} size={32} /> : <Avatar id="ife" size={32} />}
            <div className="flex-1">
              <p className="text-section font-medium">Handoff for {person.name}</p>
              <p className="text-label text-fg-3">{b.sub}</p>
            </div>
            {sel === "ife" && <Pill tone="neutral">Wasn’t on the call</Pill>}
          </div>

          <div className="flex flex-col gap-5 px-5 py-5">
            {b.banner && ownerOpen && !sent[sel] && (
              <div className="flex items-center gap-2 rounded-lg bg-success-bg px-3 py-2 text-body text-success">
                <Icon name="decision" size={14} className="text-success-solid" />
                {b.banner}
              </div>
            )}
            <p className="text-reading">{b.intro}</p>

            <div className="flex items-center gap-3 rounded-xl px-4 py-3 shadow-[inset_0_0_0_1px_var(--mtt-border-hairline)]">
              <span className="grid size-8 place-items-center rounded-lg bg-subtle text-icon">
                <Icon name="ticket" size={16} />
              </span>
              <div className="flex-1">
                <p className="text-body font-medium">{b.task.title}</p>
                <p className="text-label text-fg-3">{b.task.meta}</p>
              </div>
              <Pill tone="info">Your task</Pill>
            </div>

            <Clip key={sel} clip={b.clip} />

            <div>
              <p className="mb-2 flex items-center gap-1.5 text-label font-medium text-fg-2">
                <Icon name="clock" size={14} className="text-icon" />
                Context you’ll need
              </p>
              <ul className="flex flex-col gap-2">
                {b.context.map(([t, s]) => (
                  <li key={t} className="flex gap-2 text-reading">
                    <span className="mt-[10px] size-1 shrink-0 rounded-full bg-fg-3" />
                    <span>
                      {t}
                      {s && (
                        <button
                          type="button"
                          onClick={() => onJump(s)}
                          className="ml-1.5 rounded px-1 font-mono text-caption text-fg-3 hover:bg-hover hover:text-accent"
                        >
                          {s}
                        </button>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {b.dont && (
              <div className="flex items-start gap-2 rounded-lg bg-subtle px-3 py-2.5 text-body text-fg-2">
                <Icon name="close" size={14} className="mt-[3px] text-icon" />
                {b.dont}
              </div>
            )}
          </div>

          <div className="mt-auto flex items-center gap-2 border-t border-hairline px-5 py-3">
            <span className="text-label text-fg-3">
              {sent[sel] ? `Sent to ${person.name.split(" ")[0]} in Slack · just now` : `${person.name.split(" ")[0]} can ask questions about the call from the brief`}
            </span>
            <span className="ml-auto flex h-9 items-center gap-1.5 rounded-lg px-3 text-body shadow-[inset_0_0_0_1px_var(--mtt-border-strong)]">
              Slack
              <Icon name="chevDown" size={14} className="text-icon" />
            </span>
            <Button variant="primary" disabled={sent[sel]} onClick={() => onSend(sel)} icon={<Icon name={sent[sel] ? "tick" : "send"} size={16} />}>
              {sent[sel] ? "Sent" : `Send to ${person.name.split(" ")[0]}`}
            </Button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Clip({ clip }: { clip: { who: keyof typeof people; range: string; quote: string; secs: number } }) {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const start = performance.now() - progress * clip.secs * 1000;
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / (clip.secs * 1000));
      setProgress(p);
      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        setPlaying(false);
        setTimeout(() => setProgress(0), 600);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);

  const name = people[clip.who].name.split(" ")[0];
  return (
    <div className="flex flex-col gap-3 rounded-xl bg-accent-subtle p-4">
      <p className="flex items-center gap-1.5 text-label font-medium text-accent-on-subtle">
        <RoundIcon>
          <Icon name="flash" size={12} />
        </RoundIcon>
        Hear it from {name} · {clip.secs} seconds
      </p>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? "Pause" : "Play"}
          className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-on-accent transition-transform active:scale-95"
        >
          <Icon name={playing ? "pause" : "play"} size={14} />
        </button>
        <div className="flex h-8 flex-1 items-center gap-[3px]">
          {BARS.map((h, i) => (
            <span
              key={i}
              className={`min-w-[2px] max-w-[4px] flex-1 rounded-full transition-colors duration-100 ${i / BARS.length < progress ? "bg-accent" : "bg-accent/30"}`}
              style={{ height: `${h * 100}%` }}
            />
          ))}
        </div>
        <span className="font-mono text-caption text-fg-2">{clip.range}</span>
      </div>
      <p className="flex items-start gap-2 text-body text-fg">
        <Avatar id={clip.who} size={20} />“{clip.quote}”
      </p>
    </div>
  );
}
