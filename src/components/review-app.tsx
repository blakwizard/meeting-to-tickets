"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  initialGroups,
  readSteps,
  resolutions,
  type FlagId,
  type Group,
  type Item,
} from "@/data/meeting";
import { Icon, ZoomLogo, type IconName } from "./icons";
import { Avatar, Button, IconButton, Pill, StatusIcon } from "./ui";
import { FlagPanel } from "./flag-panel";

const EASE = [0.23, 1, 0.32, 1] as const;
const clone = (g: Group[]) => g.map((x) => ({ ...x, items: x.items.map((i) => ({ ...i })) }));

// Which groups the agent has "found" after each read step.
const revealAt: Record<string, number> = { decisions: 1, actions: 2, waiting: 2, needs: 3 };

export function ReviewApp() {
  const [groups, setGroups] = useState<Group[]>(() => clone(initialGroups));
  const [history, setHistory] = useState<Group[][]>([]);
  const [open, setOpen] = useState<FlagId | null>(null);
  const [step, setStep] = useState(0); // 0..readSteps.length; equal = done
  const [flash, setFlash] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const reading = step < readSteps.length;

  /* ----- scripted agent read ----- */
  useEffect(() => {
    if (!reading) return;
    const t = setTimeout(() => setStep((s) => s + 1), readSteps[step].ms);
    return () => clearTimeout(t);
  }, [step, reading]);

  const replay = () => {
    setGroups(clone(initialGroups));
    setHistory([]);
    setOpen(null);
    setFlash([]);
    setStep(0);
  };

  /* ----- derived counts ----- */
  const openFlags = useMemo(
    () => groups.flatMap((g) => g.items).filter((i) => i.flag && !i.resolved).map((i) => i.flag!) as FlagId[],
    [groups],
  );
  const total = groups.reduce((n, g) => n + g.items.filter((i) => !i.resolved).length, 0);
  const ready = total - openFlags.length;
  const resolvedCount = history.length;

  /* ----- actions ----- */
  const resolve = useCallback(
    (id: FlagId) => {
      const r = resolutions[id];
      setHistory((h) => [...h, clone(groups)]);
      setGroups((prev) => {
        const next = clone(prev);
        for (const g of next)
          for (const it of g.items)
            if (it.flag === id) Object.assign(it, { resolved: true, title: r.title, meta: r.meta, type: "decision" });
        if (r.adds) {
          const actions = next.find((g) => g.id === "actions")!;
          actions.items = [...r.adds.map((a) => ({ ...a })), ...actions.items];
        }
        return next;
      });
      setFlash([id, ...(r.adds?.map((a) => a.id) ?? [])]);
      setTimeout(() => setFlash([]), 1600);
      setOpen(null);
    },
    [groups],
  );

  const undo = () => {
    setHistory((h) => {
      if (!h.length) return h;
      setGroups(h[h.length - 1]);
      return h.slice(0, -1);
    });
  };

  const step2 = (dir: 1 | -1) => {
    if (!open || openFlags.length < 2) return;
    const i = openFlags.indexOf(open);
    setOpen(openFlags[(i + dir + openFlags.length) % openFlags.length]);
  };

  // keyboard: Esc closes, ↑/↓ (or k/j) move between flags
  const keyRef = useRef({ open, step2 });
  useEffect(() => {
    keyRef.current = { open, step2 };
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!keyRef.current.open) return;
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowDown" || e.key === "j") {
        e.preventDefault();
        keyRef.current.step2(1);
      }
      if (e.key === "ArrowUp" || e.key === "k") {
        e.preventDefault();
        keyRef.current.step2(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const showToast = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 2600);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-dvh gap-0 bg-canvas p-2 text-fg">
        <Sidebar />

        <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl bg-surface shadow-[inset_0_0_0_1px_var(--border-hairline)]">
          <TopBar onReplay={replay} />

          <div className="scrollbar-none min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto flex max-w-[1118px] flex-col gap-6 px-5 pb-16 pt-8 md:px-10">
              {/* Page header */}
              <div className="flex flex-col gap-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex min-w-0 flex-col gap-2.5">
                    <h1 className="text-page font-medium">Checkout &amp; home review</h1>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-label text-fg-2">
                      <span className="flex items-center gap-2">
                        <span className="flex -space-x-1.5">
                          {(["rachel", "kofi", "tolu", "seyi", "dami"] as const).map((p) => (
                            <Avatar key={p} id={p} size={20} ring />
                          ))}
                        </span>
                        Harvest client call
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Icon name="calendar" size={14} className="text-icon" />
                        Thu 4 Dec · 38 min
                      </span>
                      <span className="flex items-center gap-1.5">
                        <ZoomLogo size={14} />
                        Zoom
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="tertiary" onClick={() => showToast("The transcript view is part of the full case study.")}>
                      Open transcript
                    </Button>
                    <Button
                      variant="primary"
                      disabled={reading}
                      icon={<Icon name="send" size={16} />}
                      onClick={() =>
                        showToast(
                          openFlags.length
                            ? `${ready} items go to Linear. The ${openFlags.length} flagged ${openFlags.length === 1 ? "item stays" : "items stay"} here until you decide.`
                            : `All ${ready} items are ready for Linear. Sending is shown in the case study.`,
                        )
                      }
                    >
                      {reading ? "Send when ready" : <Rolling value={`Send ${ready} ready`} />}
                    </Button>
                  </div>
                </div>
                <Tabs count={reading ? null : total} />
              </div>

              {/* Strip */}
              <AnimatePresence mode="wait" initial={false}>
                {reading ? (
                  <ReadingCard key="reading" step={step} onSkip={() => setStep(readSteps.length)} />
                ) : (
                  <Strip
                    key="strip"
                    flags={openFlags.length}
                    ready={ready}
                    resolvedAny={resolvedCount > 0}
                    onOpen={() => openFlags[0] && setOpen(openFlags[0])}
                  />
                )}
              </AnimatePresence>

              {/* List */}
              <div className="overflow-hidden rounded-xl shadow-[inset_0_0_0_1px_var(--border-hairline)]">
                <AnimatePresence initial={false}>
                  {groups
                    .filter((g) => step >= (revealAt[g.id] ?? 0))
                    .map((g) => (
                      <motion.section
                        key={g.id}
                        layout="position"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, ease: EASE }}
                        className="border-t border-hairline first:border-t-0"
                      >
                        <GroupHeader group={g} reading={reading} onApprove={() => showToast("Approved items wait here until you send.")} />
                        <ul>
                          <AnimatePresence initial={false}>
                            {g.items.map((it) => (
                              <Row
                                key={it.id}
                                item={it}
                                selected={open === it.flag && !!it.flag}
                                highlight={flash.includes(it.id) || (!!it.flag && flash.includes(it.flag))}
                                onOpen={() => it.flag && !it.resolved && setOpen(it.flag)}
                                onUndo={undo}
                                canUndo={!!it.resolved && history.length > 0}
                              />
                            ))}
                          </AnimatePresence>
                        </ul>
                      </motion.section>
                    ))}
                </AnimatePresence>
                {reading && <SkeletonRows />}
              </div>
            </div>
          </div>

          <AnimatePresence>
            {open && (
              <FlagPanel
                key="panel"
                id={open}
                index={Math.max(0, openFlags.indexOf(open))}
                total={openFlags.length}
                onClose={() => setOpen(null)}
                onPrev={() => step2(-1)}
                onNext={() => step2(1)}
                onResolve={() => resolve(open)}
              />
            )}
          </AnimatePresence>

          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.98 }}
                transition={{ duration: 0.2, ease: EASE }}
                className="pointer-events-none absolute bottom-6 left-1/2 z-30 -translate-x-1/2 rounded-lg bg-inverse px-3.5 py-2 text-body text-fg-inverse shadow-lg"
              >
                {toast}
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </MotionConfig>
  );
}

/* ---------------- Shell ---------------- */

function Sidebar() {
  const nav: [IconName, string, string | null, boolean][] = [
    ["inbox", "Inbox", "4", false],
    ["video", "Meetings", null, true],
    ["ticket", "Tickets", "23", false],
    ["clock", "Waiting on client", "3", false],
  ];
  const clients: [string, string, string][] = [
    ["Harvest", "/logo-harvest.png", "12"],
    ["Paylane", "/logo-paylane.png", "5"],
    ["Oriki Museum", "/logo-oriki.png", "2"],
  ];
  return (
    <aside className="hidden w-[232px] shrink-0 flex-col gap-5 px-3 py-3 lg:flex">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <Image src="/logo-foldline.png" alt="" width={22} height={22} className="rounded-md" />
          <span className="text-body font-medium">Foldline Studio</span>
          <Icon name="unfold" size={14} className="text-icon" />
        </div>
        <Icon name="sidebar" size={16} className="text-icon" />
      </div>
      <div className="flex h-[34px] items-center gap-2 rounded-lg bg-surface px-2.5 text-body text-fg-3 shadow-[inset_0_0_0_1px_var(--border-hairline)]">
        <Icon name="search" size={14} />
        Search
        <span className="ml-auto rounded bg-subtle px-1 font-mono text-caption text-fg-3">⌘K</span>
      </div>
      <nav className="flex flex-col gap-0.5">
        {nav.map(([icon, label, count, active]) => (
          <span
            key={label}
            className={`flex h-8 items-center gap-2 rounded-lg px-2 text-body ${active ? "bg-subtle font-medium text-fg shadow-[inset_0_0_0_1px_var(--border-hairline)]" : "text-fg-2"}`}
          >
            <Icon name={icon} size={16} className={active ? "text-fg" : "text-icon"} />
            {label}
            {count &&
              (label === "Inbox" ? (
                <span className="ml-auto grid h-[18px] min-w-[22px] place-items-center rounded-full bg-danger-solid px-1.5 text-caption font-medium text-white">
                  {count}
                </span>
              ) : (
                <span className="ml-auto text-label text-fg-3">{count}</span>
              ))}
          </span>
        ))}
      </nav>
      <div className="flex flex-col gap-1">
        <span className="px-2 text-label text-fg-3">Clients</span>
        {clients.map(([name, logo, count]) => (
          <span key={name} className={`flex h-8 items-center gap-2 rounded-lg px-2 text-body ${name === "Harvest" ? "text-fg" : "text-fg-2"}`}>
            <Image src={logo} alt="" width={20} height={20} className="rounded-[6px]" />
            {name}
            <span className="ml-auto text-label text-fg-3">{count}</span>
          </span>
        ))}
      </div>
      <div className="mt-auto flex items-center gap-2 px-1">
        <Avatar id="tolu" size={24} />
        <div className="flex flex-col">
          <span className="text-label font-medium">Tolu Adeyemi</span>
          <span className="text-label text-fg-3">Account lead</span>
        </div>
        <Icon name="unfold" size={14} className="ml-auto text-icon" />
      </div>
    </aside>
  );
}

function subscribeTheme(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => mo.disconnect();
}

function TopBar({ onReplay }: { onReplay: () => void }) {
  const dark = useSyncExternalStore(
    subscribeTheme,
    () => document.documentElement.classList.contains("dark"),
    () => false,
  );
  const toggle = () => {
    const root = document.documentElement;
    root.classList.add("theme-switching");
    const next = !root.classList.contains("dark");
    root.classList.toggle("dark", next);
    try {
      localStorage.setItem("mtt-theme", next ? "dark" : "light");
    } catch {}
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-switching")));
  };
  return (
    <div className="flex h-[53px] shrink-0 items-center gap-2 border-b border-hairline px-5">
      <div className="flex min-w-0 items-center gap-1.5 text-body">
        <span className="text-fg-3">Meetings</span>
        <span className="text-fg-3">/</span>
        <span className="text-fg-3">Harvest</span>
        <span className="text-fg-3">/</span>
        <span className="truncate font-medium">Checkout &amp; home review</span>
      </div>
      <div className="ml-auto flex items-center gap-1">
        <Button variant="ghost" className="h-8" onClick={onReplay} icon={<Icon name="replay" size={14} />}>
          Replay
        </Button>
        <IconButton label={dark ? "Switch to light mode" : "Switch to dark mode"} onClick={toggle}>
          <Icon name={dark ? "sun" : "moon"} size={16} />
        </IconButton>
        <Button variant="ghost" className="h-8" icon={<Icon name="share" size={16} />}>
          Share
        </Button>
        <IconButton label="More">
          <Icon name="more" size={16} />
        </IconButton>
      </div>
    </div>
  );
}

function Tabs({ count }: { count: number | null }) {
  const tabs = ["Review", "Transcript", "Client recap", "Team handoff"];
  return (
    <div className="flex gap-5 border-b border-hairline">
      {tabs.map((t, i) => (
        <span
          key={t}
          aria-disabled={i > 0}
          title={i > 0 ? "Shown in the full case study" : undefined}
          className={`-mb-px flex h-8 items-center gap-1.5 border-b-2 text-body ${i === 0 ? "border-fg font-medium text-fg" : "cursor-default border-transparent text-fg-3"}`}
        >
          {t}
          {i === 0 && count !== null && (
            <span className="rounded-md bg-subtle px-1.5 text-label text-fg-2">
              <Rolling value={String(count)} />
            </span>
          )}
        </span>
      ))}
    </div>
  );
}

/** Only the changed text animates (morphs in place). */
function Rolling({ value }: { value: string }) {
  return (
    <span className="relative inline-grid overflow-hidden">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: "70%", opacity: 0, filter: "blur(2px)" }}
          animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
          exit={{ y: "-70%", opacity: 0, filter: "blur(2px)" }}
          transition={{ duration: 0.25, ease: EASE }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/* ---------------- Strip + reading ---------------- */

function Strip({
  flags,
  ready,
  resolvedAny,
  onOpen,
}: {
  flags: number;
  ready: number;
  resolvedAny: boolean;
  onOpen: () => void;
}) {
  const done = flags === 0;
  const text = done
    ? `Everything is reviewed. ${ready} items are ready to send to Linear.`
    : resolvedAny
      ? `${flags} ${flags === 1 ? "item still needs" : "items still need"} your call. The other ${ready} are ready to send.`
      : `${flags} items need your call before anything goes to Harvest. The other ${ready} are ready to send.`;
  return (
    <motion.div
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, ease: EASE }}
      className={`flex min-h-[50px] items-center gap-2 rounded-xl px-4 py-2 ${done ? "bg-success-bg text-success" : "bg-subtle text-warning"}`}
    >
      <Icon name={done ? "decision" : "conflict"} size={16} className={done ? "text-success-solid" : "text-warning-solid"} />
      <p className="text-body">{text}</p>
      {!done && (
        <Button variant="tertiary" className="ml-auto h-[34px]" onClick={onOpen} icon={null}>
          {resolvedAny ? "Next flag" : "Review flags"}
          <Icon name="chevRight" size={14} className="text-icon" />
        </Button>
      )}
    </motion.div>
  );
}

function ReadingCard({ step, onSkip }: { step: number; onSkip: () => void }) {
  const pct = Math.min(100, ((step + 0.5) / readSteps.length) * 100);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      className="flex flex-col gap-3 rounded-xl p-4 shadow-[inset_0_0_0_1px_var(--border-hairline)]"
    >
      <div className="flex items-center gap-2">
        <span className="grid size-6 place-items-center rounded-full bg-accent-subtle text-accent">
          <Icon name="flash" size={12} />
        </span>
        <span className="text-body font-medium">Reading the Harvest call</span>
        <button type="button" onClick={onSkip} className="ml-auto text-label text-fg-3 hover:text-fg">
          Skip
        </button>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-subtle">
        <motion.div className="h-full rounded-full bg-accent" animate={{ width: `${pct}%` }} transition={{ duration: 0.5, ease: EASE }} />
      </div>
      <ul className="grid gap-1.5 sm:grid-cols-2">
        {readSteps.map((s, i) => (
          <li key={s.label} className={`flex items-center gap-2 text-body ${i > step ? "text-fg-3" : "text-fg"}`}>
            {i < step ? (
              <Icon name="decision" size={14} className="text-success-solid" />
            ) : i === step ? (
              <motion.span
                className="size-3.5 rounded-full border-[1.5px] border-accent border-t-transparent"
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 0.7, ease: "linear" }}
              />
            ) : (
              <span className="size-3.5 rounded-full border-[1.5px] border-dashed border-strong" />
            )}
            {s.label}
            <span className="truncate text-fg-3">{i <= step ? s.detail : ""}</span>
          </li>
        ))}
      </ul>
    </motion.div>
  );
}

function SkeletonRows() {
  return (
    <div className="border-t border-hairline">
      {[0.7, 0.5, 0.62].map((w, i) => (
        <div key={i} className="flex h-12 items-center gap-3 border-t border-hairline px-4 first:border-t-0">
          <span className="size-4 animate-pulse rounded bg-subtle" />
          <span className="h-2.5 animate-pulse rounded-full bg-subtle" style={{ width: `${w * 40}%` }} />
        </div>
      ))}
    </div>
  );
}

/* ---------------- List ---------------- */

function GroupHeader({ group, reading, onApprove }: { group: Group; reading: boolean; onApprove: () => void }) {
  const count = group.items.filter((i) => !i.resolved).length;
  const approvable = group.items.filter((i) => i.pill.label !== "Blocked").length;
  return (
    <div className="flex h-11 items-center gap-2 bg-subtle px-4">
      <Icon name="chevDown" size={14} className="text-icon" />
      <span className="text-body font-medium">{group.title}</span>
      <span className="text-body text-fg-3">
        <Rolling value={String(count)} />
      </span>
      {group.action && !reading && (
        <button type="button" onClick={onApprove} className="ml-auto text-body font-medium text-accent hover:text-accent-hover">
          {group.action} <Rolling value={String(approvable)} /> ready
        </button>
      )}
    </div>
  );
}

function Row({
  item,
  selected,
  highlight,
  onOpen,
  onUndo,
  canUndo,
}: {
  item: Item;
  selected: boolean;
  highlight: boolean;
  onOpen: () => void;
  onUndo: () => void;
  canUndo: boolean;
}) {
  const clickable = !!item.flag && !item.resolved;
  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 48 }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.3, ease: EASE }}
      className="relative overflow-hidden border-t border-hairline"
    >
      <div
        role={clickable ? "button" : undefined}
        tabIndex={clickable ? 0 : undefined}
        onClick={clickable ? onOpen : undefined}
        onKeyDown={(e) => clickable && (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onOpen())}
        className={`group flex h-12 items-center gap-3 px-4 transition-colors duration-150 ${clickable ? "cursor-pointer hover:bg-hover" : ""} ${selected ? "bg-hover" : ""}`}
      >
        {selected && <motion.span layoutId="sel" className="absolute inset-y-0 left-0 w-0.5 bg-accent" />}
        <AnimatePresence>
          {highlight && (
            <motion.span
              initial={{ opacity: 1 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 1.4, ease: "easeOut" }}
              className="pointer-events-none absolute inset-0 bg-accent-subtle"
            />
          )}
        </AnimatePresence>
        <span className="relative">
          <StatusIcon type={item.resolved ? "decision" : item.type} />
        </span>
        <div className="relative flex min-w-0 flex-1 items-baseline gap-2.5">
          <span className="shrink-0 truncate text-body font-medium">{item.title}</span>
          <span className="hidden min-w-0 truncate text-body text-fg-3 sm:inline">{item.meta}</span>
        </div>
        <div className="relative flex shrink-0 items-center gap-3">
          {item.resolved ? (
            <>
              <Pill tone="success">Resolved</Pill>
              {canUndo && (
                <button
                  type="button"
                  onClick={onUndo}
                  className="flex h-7 items-center gap-1 rounded-md px-2 text-label font-medium text-fg-2 shadow-[inset_0_0_0_1px_var(--border-strong)] hover:bg-hover hover:text-fg"
                >
                  <Icon name="undo" size={14} />
                  Undo
                </button>
              )}
            </>
          ) : (
            <>
              <span className="hidden w-5 md:block">{item.owner && <Avatar id={item.owner} size={20} />}</span>
              <span className="hidden w-10 font-mono text-caption text-fg-3 md:block">{item.time}</span>
              <span className="flex w-[104px] justify-end">
                <Pill tone={item.pill.tone}>{item.pill.label}</Pill>
              </span>
            </>
          )}
        </div>
      </div>
    </motion.li>
  );
}
