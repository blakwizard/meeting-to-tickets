"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { clients, inbox, meetings, tickets, waiting, type ClientId, type Meeting } from "@/data/workspace";
import type { PersonId } from "@/data/meeting";
import { Avatar, Button, Pill } from "./ui";
import { Icon, MeetLogo, ZoomLogo } from "./icons";
import type { View } from "./shell";

const EASE = [0.23, 1, 0.32, 1] as const;

type Nav = (v: View) => void;
type Toast = (m: string) => void;

function Page({ title, sub, action, children }: { title: ReactNode; sub: string; action?: ReactNode; children: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22, ease: EASE }} className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-page font-medium text-fg">{title}</h1>
          <p className="text-body text-fg-2">{sub}</p>
        </div>
        {action}
      </div>
      {children}
    </motion.div>
  );
}

function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`overflow-hidden rounded-xl shadow-[inset_0_0_0_1px_var(--mtt-border-hairline)] ${className}`}>{children}</div>;
}

function GroupHead({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex h-11 items-center gap-2 border-b border-hairline bg-subtle px-4 text-body font-medium text-fg">
      {children}
      {right && <span className="ml-auto">{right}</span>}
    </div>
  );
}

const toolName = { zoom: "Zoom", meet: "Google Meet", loom: "Loom" };
function ToolMark({ tool }: { tool: Meeting["tool"] }) {
  if (tool === "zoom") return <ZoomLogo size={14} />;
  if (tool === "meet") return <MeetLogo size={14} />;
  return <Icon name="video" size={14} className="text-icon" />;
}

function ClientMark({ id, size = 24 }: { id: ClientId; size?: number }) {
  if (id === "internal")
    return (
      <span className="grid shrink-0 place-items-center rounded-md bg-inverse font-medium text-fg-inverse" style={{ width: size, height: size, fontSize: size * 0.45 }}>
        F
      </span>
    );
  return <Image src={clients[id].logo} alt="" width={size} height={size} className="shrink-0 rounded-[6px]" />;
}

function MeetingRow({ m, onOpen }: { m: Meeting; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full items-center gap-3 border-b border-hairline px-4 py-3 text-left transition-colors duration-150 last:border-b-0 hover:bg-hover"
    >
      <ClientMark id={m.client} size={28} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-body font-medium text-fg">{m.title}</span>
        <span className="flex items-center gap-1.5 overflow-hidden whitespace-nowrap text-label text-fg-3">
          {m.client === "internal" ? "Internal" : clients[m.client].name} · {m.date} · {m.length} ·
          <ToolMark tool={m.tool} /> {toolName[m.tool]}
        </span>
      </span>
      <span className="hidden text-label text-fg-3 sm:block">{m.people} people</span>
      <span className="flex w-[130px] justify-end">
        <Pill tone={m.status.tone}>{m.status.label}</Pill>
      </span>
    </button>
  );
}

/* ---------------- Meetings ---------------- */

export function MeetingsPage({ onNavigate, onToast, flagsOpen }: { onNavigate: Nav; onToast: Toast; flagsOpen: number }) {
  const [filter, setFilter] = useState<"all" | "needs" | "sent">("all");
  const list = meetings
    .map((m) => (m.id === "checkout" ? { ...m, status: flagsOpen ? { label: `${flagsOpen} need your call`, tone: "warning" as const } : { label: "Reviewed", tone: "success" as const } } : m))
    .filter((m) => (filter === "needs" ? m.status.tone === "warning" : filter === "sent" ? m.status.label === "Recap sent" : true));
  const open = (m: Meeting) => (m.id === "checkout" ? onNavigate({ kind: "meeting" }) : onToast(`Only the Harvest checkout call is built in this demo.`));

  return (
    <Page
      title="Meetings"
      sub="8 meetings in the last two weeks across 3 clients"
      action={
        <Button variant="primary" icon={<Icon name="plus" size={16} />} onClick={() => onToast("Adding a meeting is designed in the case study.")}>
          Add meeting
        </Button>
      }
    >
      <div className="flex rounded-lg bg-subtle p-0.5 self-start">
        {(
          [
            ["all", "All"],
            ["needs", "Needs your call"],
            ["sent", "Recap sent"],
          ] as const
        ).map(([id, l]) => (
          <button
            key={id}
            type="button"
            onClick={() => setFilter(id)}
            className={`h-7 rounded-md px-2.5 text-label font-medium transition-colors duration-150 ${filter === id ? "bg-surface text-fg shadow-[0_0_0_1px_var(--mtt-border-hairline)]" : "text-fg-2 hover:text-fg"}`}
          >
            {l}
          </button>
        ))}
      </div>

      {filter !== "sent" && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl bg-accent-subtle p-4">
          <span className="grid size-6 place-items-center rounded-full bg-surface text-accent">
            <Icon name="flash" size={12} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-label font-medium text-accent-on-subtle">Ready to review · from your connected Loom</p>
            <p className="flex items-center gap-2 text-body text-fg">
              <ClientMark id="harvest" size={18} />
              <span className="font-medium">Checkout &amp; home review</span>
              <span className="text-fg-2">Harvest · 38 min · 5 people · Gemini notes found</span>
            </p>
          </div>
          <Button variant="primary" onClick={() => onNavigate({ kind: "meeting" })}>
            Review meeting
          </Button>
        </div>
      )}

      {(["this", "last"] as const).map((w) => {
        const items = list.filter((m) => m.week === w);
        if (!items.length) return null;
        return (
          <Card key={w}>
            <GroupHead right={<span className="text-label font-normal text-fg-3">{items.length}</span>}>{w === "this" ? "This week" : "Last week"}</GroupHead>
            {items.map((m) => (
              <MeetingRow key={m.id} m={m} onOpen={() => open(m)} />
            ))}
          </Card>
        );
      })}
    </Page>
  );
}

/* ---------------- Client ---------------- */

export function ClientPage({
  id,
  onNavigate,
  onToast,
}: {
  id: Exclude<ClientId, "internal">;
  onNavigate: Nav;
  onToast: Toast;
}) {
  const c = clients[id];
  const ms = meetings.filter((m) => m.client === id);
  const ts = tickets.filter((t) => t.client === id);
  const ws = waiting.filter((w) => w.client === id);
  return (
    <Page
      title={
        <span className="flex items-center gap-3">
          <ClientMark id={id} size={32} />
          {c.name}
        </span>
      }
      sub={`${c.project} · ${c.sow} · ${c.contact}`}
      action={
        <Button variant="tertiary" icon={<Icon name="ticket" size={16} className="text-icon" />} onClick={() => onToast(`This would open the ${c.key} project in Linear.`)}>
          {c.key} in Linear
        </Button>
      }
    >
      <div className="grid overflow-hidden rounded-xl shadow-[inset_0_0_0_1px_var(--mtt-border-hairline)] sm:grid-cols-3">
        {[
          ["Open tickets", String(c.open), `in ${c.key}`],
          ["Waiting on " + c.name, String(c.waiting), ws[0] ? ws[0].age + " oldest" : "nothing"],
          ["Next date", c.next.split(" ").slice(-3).join(" "), c.next.split(" ").slice(0, -3).join(" ") || "—"],
        ].map(([l, v, s], i) => (
          <div key={l} className={`flex flex-col gap-1 p-4 ${i ? "border-t border-hairline sm:border-l sm:border-t-0" : ""}`}>
            <span className="text-label text-fg-2">{l}</span>
            <span className="text-panel font-medium text-fg">{v}</span>
            <span className="text-label text-fg-3">{s}</span>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <GroupHead right={<span className="text-label font-normal text-fg-3">{ms.length}</span>}>Meetings</GroupHead>
          {ms.map((m) => (
            <MeetingRow key={m.id} m={m} onOpen={() => (m.id === "checkout" ? onNavigate({ kind: "meeting" }) : onToast("Only the Harvest checkout call is built in this demo."))} />
          ))}
        </Card>
        <div className="flex flex-col gap-6">
          <Card>
            <GroupHead right={<span className="text-label font-normal text-fg-3">{ts.length}</span>}>Recent tickets</GroupHead>
            {ts.map((t) => (
              <div key={t.id} className="flex items-center gap-3 border-b border-hairline px-4 py-3 last:border-b-0">
                <span className="w-16 font-mono text-caption text-fg-3">{t.id}</span>
                <span className="min-w-0 flex-1 truncate text-body text-fg">{t.title}</span>
                <Avatar id={t.owner} size={20} />
                <Pill tone={t.tone}>{t.status}</Pill>
              </div>
            ))}
          </Card>
          {ws.length > 0 && (
            <Card>
              <GroupHead>Waiting on {c.name}</GroupHead>
              {ws.map((w) => (
                <div key={w.id} className="flex items-center gap-3 px-4 py-3">
                  <Icon name="waiting" size={16} className="text-pending-solid" />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-body font-medium text-fg">{w.title}</span>
                    <span className="truncate text-label text-fg-3">{w.meta}</span>
                  </span>
                  <Pill tone="pending">{w.age}</Pill>
                </div>
              ))}
            </Card>
          )}
        </div>
      </div>
    </Page>
  );
}

/* ---------------- Inbox ---------------- */

export function InboxPage({ onNavigate, onToast }: { onNavigate: Nav; onToast: Toast }) {
  const [read, setRead] = useState<string[]>([]);
  const unread = inbox.filter((i) => i.unread && !read.includes(i.id)).length;
  return (
    <Page
      title="Inbox"
      sub={unread ? `${unread} unread` : "You’re all caught up"}
      action={
        <Button variant="tertiary" onClick={() => setRead(inbox.map((i) => i.id))} disabled={!unread}>
          Mark all as read
        </Button>
      }
    >
      <Card>
        {inbox.map((n) => {
          const isUnread = n.unread && !read.includes(n.id);
          return (
            <button
              key={n.id}
              type="button"
              onClick={() => {
                setRead((r) => [...r, n.id]);
                if (n.goto) onNavigate({ kind: "meeting" });
                else onToast("Only the Harvest checkout call is built in this demo.");
              }}
              className="flex w-full items-center gap-3 border-b border-hairline px-4 py-3.5 text-left transition-colors duration-150 last:border-b-0 hover:bg-hover"
            >
              <span className={`size-1.5 shrink-0 rounded-full ${isUnread ? "bg-accent" : "bg-transparent"}`} />
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-subtle text-icon">
                <Icon name={n.icon} size={16} />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className={`truncate text-body ${isUnread ? "font-medium text-fg" : "text-fg-2"}`}>{n.title}</span>
                <span className="truncate text-label text-fg-3">{n.meta}</span>
              </span>
              <span className="text-label text-fg-3">{n.time}</span>
            </button>
          );
        })}
      </Card>
    </Page>
  );
}

/* ---------------- Tickets ---------------- */

export function TicketsPage({
  fresh,
  onNavigate,
}: {
  fresh: { id: string; title: string; owner?: PersonId }[];
  onNavigate: Nav;
}) {
  const [client, setClient] = useState<"all" | keyof typeof clients>("all");
  const rows = [
    ...fresh.map((f) => ({ id: f.id, title: f.title, client: "harvest" as const, owner: f.owner, status: "Just sent", tone: "info" as const, from: "Checkout & home review", fresh: true })),
    ...tickets.filter((t) => !fresh.some((f) => f.id === t.id)).map((t) => ({ ...t, fresh: false })),
  ].filter((t) => client === "all" || t.client === client);

  return (
    <Page title="Tickets" sub="Everything sent to Linear from your meetings. Each ticket links back to the moment in the call.">
      <div className="flex flex-wrap gap-1.5">
        {(["all", "harvest", "paylane", "oriki"] as const).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setClient(c)}
            className={`flex h-8 items-center gap-1.5 rounded-full px-3 text-label font-medium transition-colors duration-150 ${client === c ? "bg-inverse text-fg-inverse" : "text-fg-2 shadow-[inset_0_0_0_1px_var(--mtt-border-strong)] hover:text-fg"}`}
          >
            {c !== "all" && <Image src={clients[c].logo} alt="" width={14} height={14} className="rounded" />}
            {c === "all" ? "All clients" : clients[c].name}
          </button>
        ))}
      </div>
      <Card>
        <div className="hidden h-10 items-center gap-3 border-b border-hairline bg-subtle px-4 text-label text-fg-3 md:flex">
          <span className="w-16">ID</span>
          <span className="flex-1">Title</span>
          <span className="w-56">From</span>
          <span className="w-6" />
          <span className="w-[92px] text-right">Status</span>
        </div>
        {rows.map((t) => (
          <div
            key={t.id}
            className={`flex items-center gap-3 border-b border-hairline px-4 py-3 last:border-b-0 ${t.fresh ? "bg-accent-subtle/40" : ""}`}
          >
            <span className="w-16 font-mono text-caption text-fg-3">{t.id}</span>
            <span className="flex min-w-0 flex-1 items-center gap-2">
              <ClientMark id={t.client} size={16} />
              <span className="truncate text-body text-fg">{t.title}</span>
            </span>
            <button
              type="button"
              onClick={() => t.from.startsWith("Checkout & home") && onNavigate({ kind: "meeting" })}
              className="hidden w-56 truncate text-left text-label text-fg-3 hover:text-accent md:block"
            >
              {t.from}
            </button>
            <span className="w-6">{t.owner && <Avatar id={t.owner} size={20} />}</span>
            <span className="flex w-[92px] justify-end">
              <Pill tone={t.tone}>{t.status}</Pill>
            </span>
          </div>
        ))}
      </Card>
    </Page>
  );
}

/* ---------------- Waiting ---------------- */

export function WaitingPage({ onToast }: { onToast: Toast }) {
  const [nudged, setNudged] = useState<string[]>([]);
  return (
    <Page title="Waiting on client" sub="Things clients promised in a call. Nudge them before they block your team.">
      <Card>
        {waiting.map((w) => (
          <div key={w.id} className="flex flex-wrap items-center gap-3 border-b border-hairline px-4 py-3.5 last:border-b-0">
            <ClientMark id={w.client} size={28} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-body font-medium text-fg">{w.title}</span>
              <span className="truncate text-label text-fg-3">
                {clients[w.client].name} · {w.meta} · blocks <span className="font-mono">{w.blocks}</span>
              </span>
            </span>
            <Pill tone="pending">Waiting {w.age}</Pill>
            <Button
              variant="tertiary"
              disabled={nudged.includes(w.id)}
              onClick={() => {
                setNudged((n) => [...n, w.id]);
                onToast(`Friendly nudge drafted for ${clients[w.client].name}.`);
              }}
            >
              {nudged.includes(w.id) ? "Nudged" : "Nudge"}
            </Button>
          </div>
        ))}
      </Card>
    </Page>
  );
}
