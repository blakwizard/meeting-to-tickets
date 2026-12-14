"use client";

import Image from "next/image";
import type { ReactNode, ButtonHTMLAttributes } from "react";
import type { Tone, StatusType, PersonId } from "@/data/meeting";
import { people } from "@/data/meeting";
import { Icon } from "./icons";

const toneClass: Record<Tone, string> = {
  warning: "bg-warning-bg text-warning",
  success: "bg-success-bg text-success",
  neutral: "bg-neutral-bg text-neutral",
  pending: "bg-pending-bg text-pending",
  info: "bg-info-bg text-info",
  danger: "bg-danger-bg text-danger",
  accent: "bg-accent-subtle text-accent-on-subtle",
};

export function Pill({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex h-6 items-center whitespace-nowrap rounded-full px-2 text-label font-medium ${toneClass[tone]}`}
    >
      {children}
    </span>
  );
}

const statusColor: Record<StatusType, string> = {
  conflict: "text-warning-solid",
  owner: "text-warning-solid",
  scope: "text-warning-solid",
  decision: "text-success-solid",
  parked: "text-icon",
  action: "text-icon",
  waiting: "text-pending-solid",
  split: "text-accent",
};

export function StatusIcon({ type }: { type: StatusType }) {
  return <Icon name={type} size={16} className={statusColor[type]} />;
}

export function Avatar({ id, size = 20, ring = false }: { id: PersonId; size?: number; ring?: boolean }) {
  const p = people[id];
  if (!p.avatar)
    return (
      <span
        title={p.name}
        className={`grid shrink-0 place-items-center rounded-full bg-pending-bg font-medium text-pending ${ring ? "ring-2 ring-surface" : ""}`}
        style={{ width: size, height: size, fontSize: Math.round(size * 0.4) }}
      >
        {p.name.split(" ").map((w) => w[0]).join("")}
      </span>
    );
  return (
    <Image
      src={p.avatar}
      alt={p.name}
      title={p.name}
      width={size}
      height={size}
      className={`shrink-0 rounded-full object-cover ${ring ? "ring-2 ring-surface" : ""}`}
      style={{ width: size, height: size }}
    />
  );
}

type Variant = "primary" | "tertiary" | "ghost";

export function Button({
  variant = "tertiary",
  icon,
  children,
  className = "",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; icon?: ReactNode }) {
  const v: Record<Variant, string> = {
    primary: "bg-accent text-on-accent hover:bg-accent-hover",
    tertiary: "bg-surface text-fg shadow-[inset_0_0_0_1px_var(--mtt-border-strong)] hover:bg-hover",
    ghost: "text-fg-2 hover:bg-hover hover:text-fg",
  };
  return (
    <button
      type="button"
      className={`inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-body font-medium transition-[background-color,transform,color] duration-150 ease-out active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 ${v[variant]} ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}

export function IconButton({
  label,
  children,
  className = "",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`grid size-7 place-items-center rounded-md text-icon transition-[background-color,color,transform] duration-150 hover:bg-hover hover:text-fg active:scale-[0.94] disabled:opacity-40 ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

/** 24px round tinted frame used in card headers ("Agent's read", suggestions). */
export function RoundIcon({ children }: { children: ReactNode }) {
  return <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent-subtle text-accent">{children}</span>;
}
