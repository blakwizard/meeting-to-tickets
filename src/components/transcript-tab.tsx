"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { people } from "@/data/meeting";
import { transcript } from "@/data/tabs";
import { Avatar, Pill } from "./ui";
import { Icon } from "./icons";

const filters = [
  { id: "all", label: "Everything" },
  { id: "flag", label: "Needs your call" },
  { id: "tagged", label: "Used by the agent" },
] as const;
type Filter = (typeof filters)[number]["id"];

export function TranscriptTab({ focus, onFocusDone }: { focus: string | null; onFocusDone: () => void }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const [playing, setPlaying] = useState<string | null>(null);
  const refs = useRef<Record<string, HTMLLIElement | null>>({});

  const rows = useMemo(
    () =>
      transcript.filter((t) => {
        if (filter === "flag" && t.tag?.tone !== "warning") return false;
        if (filter === "tagged" && !t.tag) return false;
        if (q && !(t.text + people[t.who].name).toLowerCase().includes(q.toLowerCase())) return false;
        return true;
      }),
    [filter, q],
  );

  // Jump to a timestamp coming from a flag's sources.
  useEffect(() => {
    if (!focus) return;
    const el = refs.current[focus];
    if (el) el.scrollIntoView({ block: "center", behavior: "smooth" });
    const t = setTimeout(onFocusDone, 2200);
    return () => clearTimeout(t);
  }, [focus, onFocusDone]);

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => setPlaying(null), 4000);
    return () => clearTimeout(t);
  }, [playing]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex rounded-lg bg-subtle p-0.5">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`h-7 rounded-md px-2.5 text-label font-medium transition-colors duration-150 ${filter === f.id ? "bg-surface text-fg shadow-[0_0_0_1px_var(--mtt-border-hairline)]" : "text-fg-2 hover:text-fg"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <label className="ml-auto flex h-8 w-64 items-center gap-2 rounded-lg px-2.5 text-body shadow-[inset_0_0_0_1px_var(--mtt-border-strong)] focus-within:shadow-[inset_0_0_0_1px_var(--mtt-accent)]">
          <Icon name="search" size={14} className="text-icon" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search the call"
            className="min-w-0 flex-1 bg-transparent text-fg outline-none placeholder:text-fg-3"
          />
        </label>
      </div>

      <div className="flex items-center gap-2 text-label text-fg-3">
        <Icon name="video" size={14} className="text-icon" />
        Zoom transcript · 38 min · 5 speakers · {rows.length} of {transcript.length} lines
      </div>

      <ul className="overflow-hidden rounded-xl shadow-[inset_0_0_0_1px_var(--mtt-border-hairline)]">
        {rows.map((t) => {
          const p = people[t.who];
          const focused = focus === t.t;
          return (
            <li
              key={t.t}
              ref={(el) => {
                refs.current[t.t] = el;
              }}
              className="relative flex gap-4 border-t border-hairline px-4 py-3.5 first:border-t-0"
            >
              {focused && (
                <motion.span
                  initial={{ opacity: 1 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: 2, ease: "easeOut", delay: 0.4 }}
                  className="pointer-events-none absolute inset-0 bg-accent-subtle"
                />
              )}
              {focused && <span className="absolute inset-y-0 left-0 w-0.5 bg-accent" />}
              <button
                type="button"
                onClick={() => setPlaying(t.t)}
                title={`Play from ${t.t}`}
                className={`relative flex h-6 w-14 shrink-0 items-center gap-1 rounded-md px-1.5 font-mono text-caption transition-colors ${playing === t.t ? "bg-accent text-on-accent" : "text-fg-3 hover:bg-hover hover:text-accent"}`}
              >
                <Icon name="play" size={10} />
                {t.t}
              </button>
              <Avatar id={t.who} size={24} />
              <div className="relative min-w-0 flex-1">
                <div className="flex items-center gap-2 text-label">
                  <span className="font-medium text-fg">{p.name}</span>
                  <span className="text-fg-3">{p.org}</span>
                  {t.tag && (
                    <span className="ml-auto">
                      <Pill tone={t.tag.tone}>{t.tag.label}</Pill>
                    </span>
                  )}
                </div>
                <p className="mt-1 text-reading text-fg">{t.text}</p>
              </div>
            </li>
          );
        })}
        {!rows.length && <li className="px-4 py-10 text-center text-body text-fg-3">Nothing in the call matches “{q}”.</li>}
      </ul>
    </div>
  );
}
