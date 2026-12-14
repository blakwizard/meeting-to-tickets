"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  altResolutions,
  initialGroups,
  readSteps,
  resolutions,
  type FlagId,
  type Group,
  type Item,
} from "@/data/meeting";
import { linearIds, type HandoffId } from "@/data/tabs";
import { Icon, ZoomLogo, type IconName } from "./icons";
import { Avatar, Button, IconButton, Pill, StatusIcon } from "./ui";
import { FlagPanel } from "./flag-panel";
import { TranscriptTab } from "./transcript-tab";
import { RecapTab } from "./recap-tab";
import { HandoffTab } from "./handoff-tab";
import { SendModal } from "./send-modal";
import { CommandPalette, Sidebar, type View } from "./shell";
import { AddMeetingModal } from "./add-meeting";
import { ClientPage, InboxPage, MeetingsPage, TicketsPage, WaitingPage } from "./pages";

const EASE = [0.23, 1, 0.32, 1] as const;
const UNDO_SECONDS = 30;
const clone = (g: Group[]) => g.map((x) => ({ ...x, items: x.items.map((i) => ({ ...i })) }));

type Tab = "review" | "transcript" | "recap" | "handoff";
type Snapshot = { groups: Group[]; sent: string[]; failed: string | null; flag?: FlagId };

// Which groups the agent has "found" after each read step.
const revealAt: Record<string, number> = { decisions: 1, actions: 2, waiting: 2, needs: 3 };

export function ReviewApp() {
  const [view, setView] = useState<View>({ kind: "meeting" });
  const [collapsed, setCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("review");
  const [groups, setGroups] = useState<Group[]>(() => clone(initialGroups));
  const [history, setHistory] = useState<Snapshot[]>([]);
  const [open, setOpen] = useState<FlagId | null>(null);
  const [step, setStep] = useState(0);
  const [flash, setFlash] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [focusTime, setFocusTime] = useState<string | null>(null);
  // sending
  const [sendOpen, setSendOpen] = useState(false);
  const [sent, setSent] = useState<string[]>([]);
  const [failed, setFailed] = useState<string | null>(null);
  const [undoLeft, setUndoLeft] = useState(0);
  const [preSend, setPreSend] = useState<Snapshot | null>(null);
  // other tabs
  const [recapSent, setRecapSent] = useState(false);
  const [handoffSent, setHandoffSent] = useState<Record<HandoffId, boolean>>({ seyi: false, dami: false, ife: false });

  const reading = step < readSteps.length;
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* ----- scripted agent read ----- */
  useEffect(() => {
    if (!reading) return;
    const t = setTimeout(() => setStep((s) => s + 1), readSteps[step].ms);
    return () => clearTimeout(t);
  }, [step, reading]);

  /* ----- undo countdown after sending ----- */
  useEffect(() => {
    if (undoLeft <= 0) return;
    const t = setTimeout(() => setUndoLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [undoLeft]);

  const showToast = useCallback((m: string) => {
    setToast(m);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const replay = () => {
    setGroups(clone(initialGroups));
    setHistory([]);
    setOpen(null);
    setFlash([]);
    setSent([]);
    setFailed(null);
    setUndoLeft(0);
    setPreSend(null);
    setRecapSent(false);
    setHandoffSent({ seyi: false, dami: false, ife: false });
    setTab("review");
    setStep(0);
  };

  /* ----- derived ----- */
  const all = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const openFlags = useMemo(() => all.filter((i) => i.flag && !i.resolved).map((i) => i.flag!) as FlagId[], [all]);
  const total = all.filter((i) => !i.resolved).length;
  const pending = useMemo(
    () => new Set(all.filter((i) => !i.flag && !i.resolved && !sent.includes(i.id) && i.id !== failed).map((i) => i.id)),
    [all, sent, failed],
  );

  /* ----- resolve flags ----- */
  const snapshot = (): Snapshot => ({ groups: clone(groups), sent: [...sent], failed });

  const resolve = useCallback(
    (id: FlagId, variant: "primary" | "alt" | "ownerIfe" = "primary") => {
      const r = variant === "primary" ? resolutions[id] : variant === "alt" ? altResolutions[id] : altResolutions.ownerIfe;
      setHistory((h) => [...h, { groups: clone(groups), sent: [...sent], failed, flag: id }]);
      setGroups((prev) => {
        const next = clone(prev);
        for (const g of next)
          for (const it of g.items)
            if (it.flag === id) Object.assign(it, { resolved: true, title: r.title, meta: r.meta, type: "decision" });
        if (r.adds) {
          const actions = next.find((g) => g.id === "actions")!;
          const fresh = r.adds.filter((a) => !actions.items.some((x) => x.id === a.id));
          actions.items = [...fresh.map((a) => ({ ...a })), ...actions.items];
        }
        return next;
      });
      setFlash([id, ...(r.adds?.map((a) => a.id) ?? [])]);
      setTimeout(() => setFlash([]), 1600);
      setOpen(null);
    },
    [groups, sent, failed],
  );

  const undoResolve = () => {
    const last = history[history.length - 1];
    if (!last) return;
    setGroups(last.groups);
    setSent(last.sent);
    setFailed(last.failed);
    setHistory((h) => h.slice(0, -1));
  };

  const stepFlag = (dir: 1 | -1) => {
    if (!open || openFlags.length < 2) return;
    const i = openFlags.indexOf(open);
    setOpen(openFlags[(i + dir + openFlags.length) % openFlags.length]);
  };

  const openFlag = (f: FlagId) => {
    setTab("review");
    setOpen(f);
  };

  const jumpTo = (t: string) => {
    setOpen(null);
    setTab("transcript");
    setFocusTime(t);
  };

  /* ----- sending ----- */
  const doSend = (simulateFailure: boolean) => {
    const ids = [...pending];
    const failId = simulateFailure && ids.includes("api") ? "api" : null;
    setPreSend(snapshot());
    setSent((s) => [...s, ...ids.filter((x) => x !== failId)]);
    setFailed(failId);
    setSendOpen(false);
    setTab("review");
    setUndoLeft(failId ? 0 : UNDO_SECONDS);
    setFlash(ids);
    setTimeout(() => setFlash([]), 1600);
  };

  const undoSend = () => {
    if (!preSend) return;
    setSent(preSend.sent);
    setFailed(preSend.failed);
    setUndoLeft(0);
    setPreSend(null);
    showToast("Sending undone. Nothing changed in Linear.");
  };

  const fixFailed = (how: "unassigned" | "tolu") => {
    if (!failed) return;
    const id = failed;
    setSent((s) => [...s, id]);
    setFailed(null);
    setFlash([id]);
    setTimeout(() => setFlash([]), 1600);
    showToast(how === "unassigned" ? "Sent without an assignee. Dami can pick it up in Linear." : "Sent and assigned to Tolu.");
  };

  // keyboard: Esc closes, ↑/↓ (or k/j) move between flags
  const keyRef = useRef({ open, stepFlag });
  useEffect(() => {
    keyRef.current = { open, stepFlag };
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!keyRef.current.open) return;
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowDown" || e.key === "j") {
        e.preventDefault();
        keyRef.current.stepFlag(1);
      }
      if (e.key === "ArrowUp" || e.key === "k") {
        e.preventDefault();
        keyRef.current.stepFlag(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // ⌘K / Ctrl+K opens search, [ toggles the sidebar
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
      const typing = (e.target as HTMLElement)?.closest?.("input, textarea");
      if (e.key === "[" && !typing) setCollapsed((c) => !c);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const navigate = useCallback((v: View) => {
    setOpen(null);
    setView(v);
  }, []);
  const openFlagFromSearch = useCallback((f: FlagId) => {
    setView({ kind: "meeting" });
    setTab("review");
    setStep(readSteps.length);
    setOpen(f);
  }, []);
  const openTabFromSearch = useCallback((t: "transcript" | "recap" | "handoff") => {
    setView({ kind: "meeting" });
    setStep(readSteps.length);
    setOpen(null);
    setTab(t);
  }, []);
  const freshTickets = sent.filter((id) => linearIds[id]).map((id) => {
    const it = all.find((i) => i.id === id)!;
    return { id: linearIds[id], title: it.title, owner: it.owner };
  });

  const sendLabel = reading ? "Send when ready" : pending.size ? `Send ${pending.size} ready` : null;

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-dvh bg-canvas p-2 text-fg">
        <Sidebar
          view={view}
          collapsed={collapsed}
          onToggle={() => setCollapsed((c) => !c)}
          onNavigate={navigate}
          onSearch={() => setSearchOpen(true)}
          onToast={showToast}
          flagsOpen={reading ? 0 : openFlags.length}
        />
        <AddMeetingModal open={addOpen} onClose={() => setAddOpen(false)} onDone={showToast} />
        <CommandPalette
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          onNavigate={navigate}
          onOpenFlag={openFlagFromSearch}
          onOpenTab={openTabFromSearch}
          onAddMeeting={() => setAddOpen(true)}
        />

        <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl bg-surface shadow-[inset_0_0_0_1px_var(--mtt-border-hairline)]">
          <TopBar view={view} onReplay={replay} onNavigate={navigate} />

          <div className="scrollbar-none min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto flex max-w-[1118px] flex-col gap-6 px-5 pb-16 pt-8 md:px-10">
              {view.kind === "meetings" && <MeetingsPage onNavigate={navigate} onToast={showToast} onAdd={() => setAddOpen(true)} flagsOpen={openFlags.length} />}
              {view.kind === "client" && <ClientPage key={view.id} id={view.id} onNavigate={navigate} onToast={showToast} />}
              {view.kind === "inbox" && <InboxPage onNavigate={navigate} onToast={showToast} />}
              {view.kind === "tickets" && <TicketsPage fresh={freshTickets} onNavigate={navigate} />}
              {view.kind === "waiting" && <WaitingPage onToast={showToast} />}
              {view.kind === "meeting" && (
              <>
              {/* Page header */}
              <div className="flex flex-col gap-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex min-w-0 flex-col gap-2.5">
                    <h1 className="text-page font-medium text-fg">Checkout &amp; home review</h1>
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
                    {tab !== "transcript" && (
                      <Button variant="tertiary" onClick={() => setTab("transcript")}>
                        Open transcript
                      </Button>
                    )}
                    {sendLabel ? (
                      <Button variant="primary" disabled={reading} icon={<Icon name="send" size={16} />} onClick={() => setSendOpen(true)}>
                        {reading ? sendLabel : <Rolling value={sendLabel} />}
                      </Button>
                    ) : (
                      <Button
                        variant="tertiary"
                        icon={<Icon name="ticket" size={16} className="text-icon" />}
                        onClick={() => showToast("This would open the Harvest project in Linear.")}
                      >
                        Open in Linear
                      </Button>
                    )}
                  </div>
                </div>
                <Tabs tab={tab} onTab={setTab} count={reading ? null : total} disabled={reading} />
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={tab}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2, ease: EASE }}
                  className="flex flex-col gap-6"
                >
                  {tab === "review" && (
                    <>
                      <AnimatePresence mode="wait" initial={false}>
                        {reading ? (
                          <ReadingCard key="reading" step={step} onSkip={() => setStep(readSteps.length)} />
                        ) : (
                          <Strip
                            key="strip"
                            flags={openFlags.length}
                            pending={pending.size}
                            sentCount={sent.length}
                            failed={!!failed}
                            undoLeft={undoLeft}
                            resolvedAny={history.length > 0}
                            onOpen={() => openFlags[0] && setOpen(openFlags[0])}
                            onUndo={undoSend}
                            onSend={() => setSendOpen(true)}
                          />
                        )}
                      </AnimatePresence>

                      <div className="overflow-hidden rounded-xl shadow-[inset_0_0_0_1px_var(--mtt-border-hairline)]">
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
                                <GroupHeader
                                  group={g}
                                  reading={reading}
                                  sent={sent}
                                  onApprove={() => setSendOpen(true)}
                                />
                                <ul>
                                  <AnimatePresence initial={false}>
                                    {g.items.map((it) => (
                                      <Row
                                        key={it.id}
                                        item={it}
                                        selected={open === it.flag && !!it.flag}
                                        highlight={flash.includes(it.id) || (!!it.flag && flash.includes(it.flag))}
                                        ticket={sent.includes(it.id) ? linearIds[it.id] : null}
                                        failed={failed === it.id}
                                        onOpen={() => it.flag && !it.resolved && setOpen(it.flag)}
                                        onUndo={undoResolve}
                                        canUndo={!!it.resolved && history[history.length - 1]?.flag === it.flag}
                                        onFix={fixFailed}
                                        onToast={showToast}
                                      />
                                    ))}
                                  </AnimatePresence>
                                </ul>
                              </motion.section>
                            ))}
                        </AnimatePresence>
                        {reading && <SkeletonRows />}
                      </div>
                    </>
                  )}

                  {tab === "transcript" && <TranscriptTab focus={focusTime} onFocusDone={() => setFocusTime(null)} />}

                  {tab === "recap" && (
                    <RecapTab
                      openFlags={openFlags}
                      sent={recapSent}
                      onSend={() => {
                        setRecapSent(true);
                        showToast("Recap sent to Rachel and Kofi.");
                      }}
                      onResolveFlag={openFlag}
                      onCopy={() => {
                        try {
                          navigator.clipboard?.writeText("Recap: checkout & home review, Thu 4 Dec");
                        } catch {}
                        showToast("Recap copied.");
                      }}
                      onJump={jumpTo}
                    />
                  )}

                  {tab === "handoff" && (
                    <HandoffTab
                      ownerOpen={openFlags.includes("owner")}
                      sent={handoffSent}
                      onJump={jumpTo}
                      onSend={(id) => {
                        setHandoffSent((s) => ({ ...s, [id]: true }));
                        if (id === "ife" && openFlags.includes("owner")) {
                          resolve("owner", "ownerIfe");
                          showToast("Sent to Ife. The “No owner” flag is cleared.");
                        } else showToast(`Brief sent in Slack.`);
                      }}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
              </>
              )}
            </div>
          </div>

          <AnimatePresence>
            {open && tab === "review" && view.kind === "meeting" && (
              <FlagPanel
                key="panel"
                id={open}
                index={Math.max(0, openFlags.indexOf(open))}
                total={openFlags.length}
                onClose={() => setOpen(null)}
                onPrev={() => stepFlag(-1)}
                onNext={() => stepFlag(1)}
                onResolve={() => resolve(open)}
                onAlt={() => resolve(open, "alt")}
                onJump={jumpTo}
              />
            )}
          </AnimatePresence>

          <AnimatePresence>
            {sendOpen && view.kind === "meeting" && (
              <SendModal
                groups={groups}
                pending={pending}
                flags={openFlags.length}
                onCancel={() => setSendOpen(false)}
                onSend={doSend}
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
                className="pointer-events-none absolute bottom-6 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-lg bg-inverse px-3.5 py-2 text-body text-fg-inverse shadow-lg"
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

function subscribeTheme(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => mo.disconnect();
}

function setTheme(dark: boolean) {
  const root = document.documentElement;
  root.classList.add("theme-switching");
  root.classList.toggle("dark", dark);
  try {
    localStorage.setItem("mtt-theme", dark ? "dark" : "light");
  } catch {}
  // Force Chrome to restyle and repaint every text node with the new tokens.
  const prev = root.style.display;
  root.style.display = "none";
  void root.offsetHeight;
  root.style.display = prev;
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-switching")));
}

const viewTitle: Record<Exclude<View["kind"], "meeting" | "client">, string> = {
  meetings: "Meetings",
  inbox: "Inbox",
  tickets: "Tickets",
  waiting: "Waiting on client",
};

function TopBar({ view, onReplay, onNavigate }: { view: View; onReplay: () => void; onNavigate: (v: View) => void }) {
  const dark = useSyncExternalStore(
    subscribeTheme,
    () => document.documentElement.classList.contains("dark"),
    () => false,
  );
  return (
    <div className="flex h-[53px] shrink-0 items-center gap-2 border-b border-hairline px-5 text-fg">
      <div className="flex min-w-0 items-center gap-1.5 text-body">
        {view.kind === "meeting" ? (
          <>
            <button type="button" onClick={() => onNavigate({ kind: "meetings" })} className="text-fg-3 transition-colors hover:text-fg">
              Meetings
            </button>
            <span className="text-fg-3">/</span>
            <button type="button" onClick={() => onNavigate({ kind: "client", id: "harvest" })} className="text-fg-3 transition-colors hover:text-fg">
              Harvest
            </button>
            <span className="text-fg-3">/</span>
            <span className="truncate font-medium text-fg">Checkout &amp; home review</span>
          </>
        ) : view.kind === "client" ? (
          <>
            <span className="text-fg-3">Clients</span>
            <span className="text-fg-3">/</span>
            <span className="font-medium text-fg">{view.id === "oriki" ? "Oriki Museum" : view.id[0].toUpperCase() + view.id.slice(1)}</span>
          </>
        ) : (
          <span className="font-medium text-fg">{viewTitle[view.kind]}</span>
        )}
      </div>
      <div className="ml-auto flex items-center gap-1">
        {view.kind === "meeting" && (
          <Button variant="ghost" className="h-8" onClick={onReplay} icon={<Icon name="replay" size={14} />}>
            Replay
          </Button>
        )}
        <IconButton label={dark ? "Switch to light mode" : "Switch to dark mode"} onClick={() => setTheme(!dark)}>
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

function Tabs({ tab, onTab, count, disabled }: { tab: Tab; onTab: (t: Tab) => void; count: number | null; disabled: boolean }) {
  const tabs: [Tab, string][] = [
    ["review", "Review"],
    ["transcript", "Transcript"],
    ["recap", "Client recap"],
    ["handoff", "Team handoff"],
  ];
  return (
    <div role="tablist" className="flex gap-5 border-b border-hairline">
      {tabs.map(([id, label]) => {
        const on = tab === id;
        return (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={on}
            disabled={disabled && id !== "review"}
            onClick={() => onTab(id)}
            className={`relative -mb-px flex h-8 items-center gap-1.5 text-body transition-colors duration-150 disabled:opacity-40 ${on ? "font-medium text-fg" : "text-fg-3 hover:text-fg"}`}
          >
            {label}
            {id === "review" && count !== null && (
              <span className="rounded-md bg-subtle px-1.5 text-label text-fg-2">
                <Rolling value={String(count)} />
              </span>
            )}
            {on && <motion.span layoutId="tab-line" className="absolute inset-x-0 -bottom-px h-0.5 bg-fg" transition={{ duration: 0.25, ease: EASE }} />}
          </button>
        );
      })}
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
  pending,
  sentCount,
  failed,
  undoLeft,
  resolvedAny,
  onOpen,
  onUndo,
  onSend,
}: {
  flags: number;
  pending: number;
  sentCount: number;
  failed: boolean;
  undoLeft: number;
  resolvedAny: boolean;
  onOpen: () => void;
  onUndo: () => void;
  onSend: () => void;
}) {
  let tone: "warning" | "success" | "danger" = "warning";
  let text = "";
  let action: React.ReactNode = null;

  if (failed) {
    tone = "danger";
    text = `${sentCount} of ${sentCount + 1} sent. 1 couldn’t be sent: Linear rejected the assignee.`;
    action = (
      <Button
        variant="tertiary"
        className="ml-auto h-[34px]"
        onClick={() => document.getElementById("row-failed")?.scrollIntoView({ behavior: "smooth", block: "center" })}
      >
        Show me
        <Icon name="chevRight" size={14} className="text-icon" />
      </Button>
    );
  } else if (undoLeft > 0) {
    tone = "success";
    text = `${sentCount} sent to Linear.${flags ? ` The ${flags} ${flags === 1 ? "flag is" : "flags are"} still here.` : ""}`;
    action = (
      <Button variant="tertiary" className="ml-auto h-[34px]" onClick={onUndo} icon={<Icon name="undo" size={14} className="text-icon" />}>
        Undo · {undoLeft}s
      </Button>
    );
  } else if (flags) {
    text = sentCount
      ? `${flags} ${flags === 1 ? "item still needs" : "items still need"} your call.${pending ? ` ${pending} more ready to send.` : " Everything else is in Linear."}`
      : resolvedAny
        ? `${flags} ${flags === 1 ? "item still needs" : "items still need"} your call. The other ${pending} are ready to send.`
        : `${flags} items need your call before anything goes to Harvest. The other ${pending} are ready to send.`;
    action = (
      <Button variant="tertiary" className="ml-auto h-[34px]" onClick={onOpen}>
        {resolvedAny ? "Next flag" : "Review flags"}
        <Icon name="chevRight" size={14} className="text-icon" />
      </Button>
    );
  } else if (pending) {
    tone = "success";
    text = `Everything is reviewed. ${pending} ${pending === 1 ? "item is" : "items are"} ready to send to Linear.`;
    action = (
      <Button variant="tertiary" className="ml-auto h-[34px]" onClick={onSend}>
        Send now
      </Button>
    );
  } else {
    tone = "success";
    text = "Everything from this call is in Linear.";
  }

  const cls = {
    warning: "bg-subtle text-warning",
    success: "bg-success-bg text-success",
    danger: "bg-danger-bg text-danger",
  }[tone];
  const icon: IconName = tone === "success" ? "decision" : "conflict";
  const iconCls = { warning: "text-warning-solid", success: "text-success-solid", danger: "text-danger-solid" }[tone];

  return (
    <motion.div
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, ease: EASE }}
      className={`flex min-h-[50px] items-center gap-2 rounded-xl px-4 py-2 transition-colors duration-300 ${cls}`}
    >
      <Icon name={icon} size={16} className={iconCls} />
      <p className="text-body">{text}</p>
      {action}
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
      className="flex flex-col gap-3 rounded-xl p-4 shadow-[inset_0_0_0_1px_var(--mtt-border-hairline)]"
    >
      <div className="flex items-center gap-2">
        <span className="grid size-6 place-items-center rounded-full bg-accent-subtle text-accent">
          <Icon name="flash" size={12} />
        </span>
        <span className="text-body font-medium text-fg">Reading the Harvest call</span>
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

function GroupHeader({ group, reading, sent, onApprove }: { group: Group; reading: boolean; sent: string[]; onApprove: () => void }) {
  const count = group.items.filter((i) => !i.resolved).length;
  const approvable = group.items.filter((i) => i.pill.label !== "Blocked" && !sent.includes(i.id)).length;
  return (
    <div className="flex h-11 items-center gap-2 bg-subtle px-4 text-fg">
      <Icon name="chevDown" size={14} className="text-icon" />
      <span className="text-body font-medium text-fg">{group.title}</span>
      <span className="text-body text-fg-3">
        <Rolling value={String(count)} />
      </span>
      {group.action && !reading && approvable > 0 && (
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
  ticket,
  failed,
  onOpen,
  onUndo,
  canUndo,
  onFix,
  onToast,
}: {
  item: Item;
  selected: boolean;
  highlight: boolean;
  ticket: string | null;
  failed: boolean;
  onOpen: () => void;
  onUndo: () => void;
  canUndo: boolean;
  onFix: (how: "unassigned" | "tolu") => void;
  onToast: (m: string) => void;
}) {
  const clickable = !!item.flag && !item.resolved;
  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.3, ease: EASE }}
      id={failed ? "row-failed" : undefined}
      className="relative overflow-hidden border-t border-hairline"
    >
      <div
        role={clickable ? "button" : undefined}
        tabIndex={clickable ? 0 : undefined}
        onClick={clickable ? onOpen : undefined}
        onKeyDown={(e) => {
          if (clickable && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            onOpen();
          }
        }}
        className={`group relative flex h-12 items-center gap-3 px-4 transition-colors duration-150 ${clickable ? "cursor-pointer hover:bg-hover" : ""} ${selected ? "bg-hover" : ""}`}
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
          <span className="shrink-0 truncate text-body font-medium text-fg">{item.title}</span>
          <span className="hidden min-w-0 truncate text-body text-fg-3 sm:inline">{item.meta}</span>
        </div>
        <div className="relative flex shrink-0 items-center gap-3">
          {item.resolved ? (
            <>
              <Pill tone="success">Resolved</Pill>
              {canUndo && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onUndo();
                  }}
                  className="flex h-7 items-center gap-1 rounded-md px-2 text-label font-medium text-fg-2 shadow-[inset_0_0_0_1px_var(--mtt-border-strong)] hover:bg-hover hover:text-fg"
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
                {failed ? (
                  <Pill tone="danger">Not sent</Pill>
                ) : ticket ? (
                  <span className="inline-flex h-6 items-center gap-1 rounded-full bg-neutral-bg px-2 font-mono text-caption text-neutral">
                    <Icon name="ticket" size={12} />
                    {ticket}
                  </span>
                ) : (
                  <Pill tone={item.pill.tone}>{item.pill.label}</Pill>
                )}
              </span>
            </>
          )}
        </div>
      </div>

      <AnimatePresence initial={false}>
        {failed && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 pl-11">
              <div className="flex flex-col gap-3 rounded-xl bg-danger-bg p-4">
                <div className="flex items-center gap-2">
                  <Icon name="conflict" size={14} className="text-danger-solid" />
                  <span className="text-body font-medium text-fg">Dami isn’t on the Harvest team in Linear</span>
                  <span className="ml-auto font-mono text-caption text-fg-3">Linear · 403</span>
                </div>
                <p className="text-body text-fg-2">
                  Linear only lets you assign people who are on the team, so it refused this ticket. Nothing else in the batch was affected.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="primary" onClick={() => onFix("unassigned")}>
                    Send unassigned
                  </Button>
                  <Button variant="tertiary" onClick={() => onFix("tolu")}>
                    Assign to Tolu instead
                  </Button>
                  <Button variant="ghost" onClick={() => onToast("This would open the Harvest team settings in Linear.")}>
                    Add Dami to the team in Linear ↗
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
}
