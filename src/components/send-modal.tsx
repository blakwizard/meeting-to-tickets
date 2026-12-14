"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import Image from "next/image";
import type { Group, Item } from "@/data/meeting";
import { linearIds } from "@/data/tabs";
import { Button, IconButton, StatusIcon } from "./ui";
import { Icon } from "./icons";

const EASE = [0.23, 1, 0.32, 1] as const;

const sections: { group: string; label: string; verb: (i: Item) => string }[] = [
  { group: "actions", label: "New tickets", verb: (i) => (i.owner ? `New · ${i.owner[0].toUpperCase()}${i.owner.slice(1)}` : "New") },
  { group: "decisions", label: "Decisions, logged on the project", verb: () => "Project update" },
  { group: "waiting", label: "Waiting on Harvest", verb: () => "Tracked" },
];

export function SendModal({
  groups,
  pending,
  flags,
  onCancel,
  onSend,
}: {
  groups: Group[];
  pending: Set<string>;
  flags: number;
  onCancel: () => void;
  onSend: (simulateFailure: boolean) => void;
}) {
  const [fail, setFail] = useState(false);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onCancel]);

  const n = pending.size;
  return (
    <motion.div
      className="absolute inset-0 z-40 grid place-items-center bg-black/30 p-4 backdrop-blur-[2px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onCancel}
    >
      <motion.div
        role="dialog"
        aria-label={`Send ${n} items to Linear`}
        initial={{ opacity: 0, scale: 0.97, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98, y: 4 }}
        transition={{ duration: 0.28, ease: EASE }}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[88%] w-full max-w-[560px] flex-col overflow-hidden rounded-2xl bg-elevated shadow-[var(--mtt-panel-shadow)]"
      >
        <div className="flex items-start gap-3 px-6 pb-4 pt-6">
          <div className="flex-1">
            <h2 className="text-panel font-semibold">Send {n} items to Linear</h2>
            <p className="mt-1 text-body text-fg-2">
              Everything goes to the Harvest project. Each ticket links back to the moment in the call.
            </p>
          </div>
          <IconButton label="Close" onClick={onCancel}>
            <Icon name="close" />
          </IconButton>
        </div>

        <div className="scrollbar-none flex flex-col gap-3 overflow-y-auto px-6 pb-2">
          {sections.map((s) => {
            const items = groups.find((g) => g.id === s.group)?.items.filter((i) => pending.has(i.id)) ?? [];
            if (!items.length) return null;
            return (
              <div key={s.group} className="overflow-hidden rounded-xl shadow-[inset_0_0_0_1px_var(--mtt-border-hairline)]">
                <div className="flex items-center gap-2 bg-subtle px-3 py-2.5">
                  <Image src="/logo-harvest.png" alt="" width={20} height={20} className="rounded-[6px]" />
                  <span className="text-body font-medium">Harvest · HAR</span>
                  <span className="text-label text-fg-3">{s.label}</span>
                  <span className="ml-auto text-label text-fg-3">{items.length}</span>
                </div>
                {items.map((i) => (
                  <div key={i.id} className="flex items-center gap-2.5 border-t border-hairline px-3 py-2.5">
                    <StatusIcon type={i.type} />
                    <span className="min-w-0 flex-1 truncate text-body">{i.title}</span>
                    <span className={`whitespace-nowrap text-label ${s.group === "actions" ? "text-accent" : "font-mono text-fg-3"}`}>
                      {s.group === "actions" ? s.verb(i) : linearIds[i.id] ?? s.verb(i)}
                    </span>
                  </div>
                ))}
              </div>
            );
          })}
          {flags > 0 && (
            <p className="flex items-center gap-2 py-1 text-label text-fg-2">
              <Icon name="conflict" size={14} className="text-warning-solid" />
              {flags} {flags === 1 ? "flag stays" : "flags stay"} in the review until you decide. Nothing flagged is sent.
            </p>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-hairline px-6 py-4">
          <label className="flex cursor-pointer items-center gap-2 text-label text-fg-3" title="Demo: see how a partial failure is handled">
            <span className={`relative h-4 w-7 rounded-full transition-colors duration-200 ${fail ? "bg-danger-solid" : "bg-strong"}`}>
              <motion.span
                className="absolute top-0.5 size-3 rounded-full bg-white shadow"
                animate={{ left: fail ? 14 : 2 }}
                transition={{ duration: 0.2, ease: EASE }}
              />
            </span>
            <input type="checkbox" className="sr-only" checked={fail} onChange={(e) => setFail(e.target.checked)} />
            Demo: make one ticket fail
          </label>
          <Button variant="tertiary" className="ml-auto" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant="primary" onClick={() => onSend(fail)} icon={<Icon name="send" size={16} />}>
            Send {n} to Linear
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}
