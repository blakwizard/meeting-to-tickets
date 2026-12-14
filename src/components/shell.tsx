"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Icon, type IconName } from "./icons";
import { Avatar } from "./ui";
import { clients, meetings, type ClientId } from "@/data/workspace";
import { flags, people, type FlagId } from "@/data/meeting";

const EASE = [0.23, 1, 0.32, 1] as const;

export type View =
  | { kind: "meeting" }
  | { kind: "meetings" }
  | { kind: "inbox" }
  | { kind: "tickets" }
  | { kind: "waiting" }
  | { kind: "client"; id: Exclude<ClientId, "internal"> };

/* ---------------- Popover ---------------- */

export function Popover({
  open,
  onClose,
  children,
  className = "",
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && onClose();
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    // Defer so the click that opened it doesn't close it.
    const t = setTimeout(() => window.addEventListener("mousedown", down));
    window.addEventListener("keydown", key);
    return () => {
      clearTimeout(t);
      window.removeEventListener("mousedown", down);
      window.removeEventListener("keydown", key);
    };
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          role="menu"
          initial={{ opacity: 0, scale: 0.96, y: -4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: -2, transition: { duration: 0.12 } }}
          transition={{ duration: 0.18, ease: EASE }}
          className={`absolute z-50 w-60 rounded-xl bg-elevated p-1.5 shadow-[var(--mtt-panel-shadow)] ${className}`}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function MenuItem({
  icon,
  children,
  right,
  onClick,
  danger,
}: {
  icon?: ReactNode;
  children: ReactNode;
  right?: ReactNode;
  onClick?: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={`flex h-9 w-full items-center gap-2.5 rounded-lg px-2 text-left text-body transition-colors duration-100 hover:bg-hover ${danger ? "text-danger" : "text-fg"}`}
    >
      {icon}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {right}
    </button>
  );
}

/* ---------------- Sidebar ---------------- */

export function Sidebar({
  view,
  collapsed,
  onToggle,
  onNavigate,
  onSearch,
  onToast,
  flagsOpen,
}: {
  view: View;
  collapsed: boolean;
  onToggle: () => void;
  onNavigate: (v: View) => void;
  onSearch: () => void;
  onToast: (m: string) => void;
  flagsOpen: number;
}) {
  const [ws, setWs] = useState(false);
  const [me, setMe] = useState(false);

  const nav: [IconName, string, View["kind"], string | null][] = [
    ["inbox", "Inbox", "inbox", "4"],
    ["video", "Meetings", "meetings", null],
    ["ticket", "Tickets", "tickets", "23"],
    ["clock", "Waiting on client", "waiting", "3"],
  ];
  const activeKind = view.kind === "meeting" ? "meetings" : view.kind;

  return (
    <motion.aside
      animate={{ width: collapsed ? 60 : 232 }}
      transition={{ duration: 0.25, ease: EASE }}
      className="relative hidden shrink-0 flex-col gap-5 overflow-visible py-3 text-fg lg:flex"
    >
      {/* Workspace + collapse */}
      <div className={`relative flex items-center ${collapsed ? "flex-col gap-3 px-2" : "justify-between px-4"}`}>
        <button
          type="button"
          onClick={() => setWs((o) => !o)}
          aria-label="Switch workspace"
          className={`flex items-center gap-2 rounded-lg py-1 transition-colors hover:bg-hover ${collapsed ? "px-1" : "-ml-1 px-1"}`}
        >
          <Image src="/logo-foldline.png" alt="" width={22} height={22} className="rounded-md" />
          {!collapsed && (
            <>
              <span className="whitespace-nowrap text-body font-medium text-fg">Foldline Studio</span>
              <Icon name="unfold" size={14} className="text-icon" />
            </>
          )}
        </button>
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar  [" : "Collapse sidebar  ["}
          className="grid size-7 place-items-center rounded-md text-icon transition-colors hover:bg-hover hover:text-fg"
        >
          <Icon name="sidebar" size={16} />
        </button>
        <Popover open={ws} onClose={() => setWs(false)} className={`top-10 ${collapsed ? "left-2" : "left-3"} origin-top-left`}>
          <p className="px-2 pb-1 pt-1.5 text-label text-fg-3">tolu@foldline.studio</p>
          <MenuItem
            icon={<Image src="/logo-foldline.png" alt="" width={20} height={20} className="rounded-md" />}
            right={<Icon name="tick" size={14} className="text-accent" />}
            onClick={() => setWs(false)}
          >
            Foldline Studio
          </MenuItem>
          <div className="my-1 h-px bg-hairline" />
          <MenuItem icon={<Icon name="plus" size={16} className="text-icon" />} onClick={() => (setWs(false), onToast("Creating a workspace isn’t part of this demo."))}>
            Add a workspace
          </MenuItem>
          <MenuItem icon={<Icon name="settings" size={16} className="text-icon" />} onClick={() => (setWs(false), onToast("Workspace settings aren’t part of this demo."))}>
            Workspace settings
          </MenuItem>
        </Popover>
      </div>

      {/* Search */}
      <div className={collapsed ? "px-2" : "px-3"}>
        <button
          type="button"
          onClick={onSearch}
          aria-label="Search"
          title="Search  ⌘K"
          className={`flex h-[34px] w-full items-center gap-2 rounded-lg bg-surface text-body text-fg-3 shadow-[inset_0_0_0_1px_var(--mtt-border-hairline)] transition-colors hover:text-fg-2 ${collapsed ? "justify-center" : "px-2.5"}`}
        >
          <Icon name="search" size={14} />
          {!collapsed && (
            <>
              Search
              <span className="ml-auto rounded bg-subtle px-1 font-mono text-caption text-fg-3">⌘K</span>
            </>
          )}
        </button>
      </div>

      {/* Nav */}
      <nav className={`flex flex-col gap-0.5 ${collapsed ? "px-2" : "px-3"}`}>
        {nav.map(([icon, label, kind, count]) => {
          const active = activeKind === kind;
          return (
            <button
              key={kind}
              type="button"
              title={collapsed ? label : undefined}
              onClick={() => onNavigate({ kind } as View)}
              className={`relative flex h-8 items-center gap-2 rounded-lg text-body transition-colors duration-150 ${collapsed ? "justify-center" : "px-2"} ${active ? "bg-subtle font-medium text-fg shadow-[inset_0_0_0_1px_var(--mtt-border-hairline)]" : "text-fg-2 hover:bg-hover hover:text-fg"}`}
            >
              <Icon name={icon} size={16} className={active ? "text-fg" : "text-icon"} />
              {!collapsed && <span className="whitespace-nowrap">{label}</span>}
              {count &&
                (kind === "inbox" ? (
                  <span
                    className={`grid h-[18px] min-w-[18px] place-items-center rounded-full bg-danger-solid px-1 text-caption font-medium text-white ${collapsed ? "absolute -right-1 -top-1" : "ml-auto"}`}
                  >
                    {count}
                  </span>
                ) : (
                  !collapsed && <span className="ml-auto text-label text-fg-3">{count}</span>
                ))}
              {kind === "meetings" && flagsOpen > 0 && !collapsed && (
                <span className="ml-auto text-label text-warning">{flagsOpen} flags</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Clients */}
      <div className={`flex flex-col gap-1 ${collapsed ? "px-2" : "px-3"}`}>
        {!collapsed && <span className="px-2 text-label text-fg-3">Clients</span>}
        {(Object.keys(clients) as (keyof typeof clients)[]).map((id) => {
          const c = clients[id];
          const active = view.kind === "client" && view.id === id;
          return (
            <button
              key={id}
              type="button"
              title={collapsed ? c.name : undefined}
              onClick={() => onNavigate({ kind: "client", id })}
              className={`flex h-8 items-center gap-2 rounded-lg text-body transition-colors duration-150 ${collapsed ? "justify-center" : "px-2"} ${active ? "bg-subtle font-medium text-fg shadow-[inset_0_0_0_1px_var(--mtt-border-hairline)]" : "text-fg-2 hover:bg-hover hover:text-fg"}`}
            >
              <Image src={c.logo} alt="" width={20} height={20} className="rounded-[6px]" />
              {!collapsed && (
                <>
                  <span className="whitespace-nowrap">{c.name}</span>
                  <span className="ml-auto text-label text-fg-3">{c.open}</span>
                </>
              )}
            </button>
          );
        })}
      </div>

      {/* User */}
      <div className={`relative mt-auto ${collapsed ? "px-2" : "px-3"}`}>
        <Popover open={me} onClose={() => setMe(false)} className={`bottom-12 ${collapsed ? "left-2" : "left-3"} origin-bottom-left`}>
          <div className="flex items-center gap-2.5 px-2 pb-2 pt-1.5">
            <Avatar id="tolu" size={32} />
            <div className="min-w-0">
              <p className="text-body font-medium text-fg">Tolu Adeyemi</p>
              <p className="truncate text-label text-fg-3">tolu@foldline.studio</p>
            </div>
          </div>
          <div className="my-1 h-px bg-hairline" />
          <MenuItem icon={<Icon name="user" size={16} className="text-icon" />} onClick={() => (setMe(false), onToast("Profile isn’t part of this demo."))}>
            Profile
          </MenuItem>
          <MenuItem icon={<Icon name="settings" size={16} className="text-icon" />} onClick={() => (setMe(false), onToast("Settings aren’t part of this demo."))}>
            Settings
          </MenuItem>
          <div className="my-1 h-px bg-hairline" />
          <MenuItem icon={<Icon name="logout" size={16} />} danger onClick={() => (setMe(false), onToast("There’s no login in this demo, so you’re staying right here."))}>
            Log out
          </MenuItem>
        </Popover>
        <button
          type="button"
          onClick={() => setMe((o) => !o)}
          aria-label="Account"
          className={`flex w-full items-center gap-2 rounded-lg py-1 transition-colors hover:bg-hover ${collapsed ? "justify-center" : "px-1"}`}
        >
          <Avatar id="tolu" size={24} />
          {!collapsed && (
            <>
              <span className="flex flex-col text-left">
                <span className="whitespace-nowrap text-label font-medium text-fg">Tolu Adeyemi</span>
                <span className="text-label text-fg-3">Account lead</span>
              </span>
              <Icon name="unfold" size={14} className="ml-auto text-icon" />
            </>
          )}
        </button>
      </div>
    </motion.aside>
  );
}

/* ---------------- Command palette ---------------- */

type Result = { id: string; group: string; label: string; meta: string; icon: ReactNode; run: () => void };

export function CommandPalette({
  open,
  onClose,
  onNavigate,
  onOpenFlag,
  onOpenTab,
  onAddMeeting,
}: {
  open: boolean;
  onAddMeeting: () => void;
  onClose: () => void;
  onNavigate: (v: View) => void;
  onOpenFlag: (f: FlagId) => void;
  onOpenTab: (t: "transcript" | "recap" | "handoff") => void;
}) {
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);

  const all: Result[] = useMemo(() => {
    const go = (fn: () => void) => () => {
      fn();
      onClose();
    };
    const tool = { zoom: "Zoom", meet: "Google Meet", loom: "Loom" };
    return [
      ...(Object.keys(flags) as FlagId[]).map((f) => ({
        id: "flag-" + f,
        group: "Needs your call",
        label: flags[f].title,
        meta: `${flags[f].pill} · Checkout & home review`,
        icon: <Icon name="conflict" size={16} className="text-warning-solid" />,
        run: go(() => onOpenFlag(f)),
      })),
      ...meetings.map((m) => ({
        id: "m-" + m.id,
        group: "Meetings",
        label: m.title,
        meta: `${m.client === "internal" ? "Internal" : clients[m.client].name} · ${m.date} · ${tool[m.tool]}`,
        icon: <Icon name="video" size={16} className="text-icon" />,
        run: go(() => (m.id === "checkout" ? onNavigate({ kind: "meeting" }) : onNavigate({ kind: "meetings" }))),
      })),
      ...(Object.keys(clients) as (keyof typeof clients)[]).map((c) => ({
        id: "c-" + c,
        group: "Clients",
        label: clients[c].name,
        meta: clients[c].project,
        icon: <Image src={clients[c].logo} alt="" width={16} height={16} className="rounded" />,
        run: go(() => onNavigate({ kind: "client", id: c })),
      })),
      ...(["rachel", "kofi", "seyi", "dami", "ife"] as const).map((p) => ({
        id: "p-" + p,
        group: "People",
        label: people[p].name,
        meta: p === "ife" || p === "seyi" || p === "dami" ? `${people[p].org} · open their handoff brief` : people[p].org,
        icon: <Avatar id={p} size={16} />,
        run: go(() => (p === "rachel" || p === "kofi" ? onOpenTab("transcript") : onOpenTab("handoff"))),
      })),
      { id: "add", group: "Go to", label: "Add a meeting", meta: "Link, transcript or file", icon: <Icon name="plus" size={16} className="text-icon" />, run: go(onAddMeeting) },
      { id: "go-recap", group: "Go to", label: "Client recap", meta: "Checkout & home review", icon: <Icon name="send" size={16} className="text-icon" />, run: go(() => onOpenTab("recap")) },
      { id: "go-transcript", group: "Go to", label: "Transcript", meta: "Checkout & home review", icon: <Icon name="video" size={16} className="text-icon" />, run: go(() => onOpenTab("transcript")) },
      { id: "go-tickets", group: "Go to", label: "Tickets", meta: "Everything sent to Linear", icon: <Icon name="ticket" size={16} className="text-icon" />, run: go(() => onNavigate({ kind: "tickets" })) },
    ];
  }, [onClose, onNavigate, onOpenFlag, onOpenTab, onAddMeeting]);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    const r = s ? all.filter((x) => (x.label + " " + x.meta + " " + x.group).toLowerCase().includes(s)) : all.filter((x) => x.group !== "People");
    return r.slice(0, 12);
  }, [q, all]);

  const close = () => {
    setQ("");
    setI(0);
    onClose();
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setI((x) => Math.min(results.length - 1, x + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setI((x) => Math.max(0, x - 1));
    } else if (e.key === "Enter") {
      results[i]?.run();
      setQ("");
      setI(0);
    } else if (e.key === "Escape") close();
  };

  let lastGroup = "";
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-start justify-center bg-black/25 p-4 pt-[14vh] backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onMouseDown={close}
        >
          <motion.div
            role="dialog"
            aria-label="Search"
            initial={{ opacity: 0, scale: 0.97, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.18, ease: EASE }}
            onMouseDown={(e) => e.stopPropagation()}
            className="w-full max-w-[560px] overflow-hidden rounded-2xl bg-elevated shadow-[var(--mtt-panel-shadow)]"
          >
            <div className="flex h-12 items-center gap-2.5 border-b border-hairline px-4">
              <Icon name="search" size={16} className="text-icon" />
              <input
                autoFocus
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setI(0);
                }}
                onKeyDown={onKey}
                placeholder="Search meetings, flags, clients and people"
                className="min-w-0 flex-1 bg-transparent text-reading text-fg outline-none placeholder:text-fg-3"
              />
              <span className="rounded bg-subtle px-1.5 font-mono text-caption text-fg-3">esc</span>
            </div>
            <div className="scrollbar-none max-h-[52vh] overflow-y-auto p-1.5">
              {results.length === 0 && (
                <p className="px-3 py-8 text-center text-body text-fg-3">Nothing matches “{q}”. Try “Kofi”, “launch” or “Paylane”.</p>
              )}
              {results.map((r, idx) => {
                const header = r.group !== lastGroup;
                lastGroup = r.group;
                return (
                  <div key={r.id}>
                    {header && <p className="px-2 pb-1 pt-2.5 text-label text-fg-3">{r.group}</p>}
                    <button
                      type="button"
                      onMouseEnter={() => setI(idx)}
                      onClick={() => {
                        r.run();
                        setQ("");
                        setI(0);
                      }}
                      className={`flex h-10 w-full items-center gap-2.5 rounded-lg px-2 text-left ${idx === i ? "bg-hover" : ""}`}
                    >
                      {r.icon}
                      <span className="truncate text-body text-fg">{r.label}</span>
                      <span className="truncate text-label text-fg-3">{r.meta}</span>
                      {idx === i && <Icon name="chevRight" size={14} className="ml-auto shrink-0 text-icon" />}
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center gap-3 border-t border-hairline px-4 py-2 text-label text-fg-3">
              <span>↑↓ to move</span>
              <span>↵ to open</span>
              <span className="ml-auto">Searches this workspace only</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
