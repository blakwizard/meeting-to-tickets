// Everything around the one call this demo is about: other meetings, clients, inbox, tickets.

export type ClientId = "harvest" | "paylane" | "oriki" | "internal";
export type Tool = "zoom" | "meet" | "loom";

export const clients: Record<
  Exclude<ClientId, "internal">,
  { name: string; logo: string; project: string; key: string; contact: string; sow: string; next: string; open: number; waiting: number }
> = {
  harvest: {
    name: "Harvest",
    logo: "/logo-harvest.png",
    project: "Grocery delivery app redesign",
    key: "HAR",
    contact: "Rachel Mensah, Head of Product",
    sow: "SOW v2 · signed 12 Nov",
    next: "Launch Mon 15 Dec",
    open: 12,
    waiting: 1,
  },
  paylane: {
    name: "Paylane",
    logo: "/logo-paylane.png",
    project: "Fintech onboarding",
    key: "PAY",
    contact: "Adaeze Obi, Product Lead",
    sow: "SOW v1 · signed 3 Oct",
    next: "KYC fix Thu 11 Dec",
    open: 5,
    waiting: 1,
  },
  oriki: {
    name: "Oriki Museum",
    logo: "/logo-oriki.png",
    project: "Museum website",
    key: "ORI",
    contact: "Bisi Lawal, Digital Curator",
    sow: "SOW v1 · signed 20 Oct",
    next: "Homepage build starts Fri 12 Dec",
    open: 2,
    waiting: 1,
  },
};

export type MeetingStatus = { label: string; tone: "warning" | "success" | "neutral" | "pending" | "info" };
export type Meeting = {
  id: string;
  title: string;
  client: ClientId;
  date: string;
  length: string;
  tool: Tool;
  people: number;
  status: MeetingStatus;
  week: "this" | "last";
};

export const meetings: Meeting[] = [
  { id: "checkout", title: "Checkout & home review", client: "harvest", date: "Thu 4 Dec", length: "38 min", tool: "zoom", people: 5, status: { label: "3 need your call", tone: "warning" }, week: "this" },
  { id: "kyc", title: "KYC onboarding sync", client: "paylane", date: "Wed 3 Dec", length: "25 min", tool: "meet", people: 3, status: { label: "2 need your call", tone: "warning" }, week: "this" },
  { id: "brand", title: "Brand assets handover", client: "harvest", date: "Tue 2 Dec", length: "15 min", tool: "loom", people: 2, status: { label: "Recap draft", tone: "neutral" }, week: "this" },
  { id: "homepage", title: "Homepage sign-off", client: "oriki", date: "Mon 1 Dec", length: "30 min", tool: "zoom", people: 3, status: { label: "Recap sent", tone: "success" }, week: "this" },
  { id: "weekly", title: "Weekly planning", client: "internal", date: "Mon 1 Dec", length: "24 min", tool: "meet", people: 4, status: { label: "Internal", tone: "neutral" }, week: "this" },
  { id: "kickoff", title: "Checkout kickoff", client: "harvest", date: "Thu 27 Nov", length: "52 min", tool: "zoom", people: 5, status: { label: "Recap sent", tone: "success" }, week: "last" },
  { id: "errors", title: "Error states review", client: "paylane", date: "Tue 25 Nov", length: "18 min", tool: "loom", people: 2, status: { label: "Recap sent", tone: "success" }, week: "last" },
  { id: "content", title: "Content plan", client: "oriki", date: "Mon 24 Nov", length: "41 min", tool: "zoom", people: 3, status: { label: "Recap sent", tone: "success" }, week: "last" },
];

export const inbox = [
  { id: "i1", icon: "video" as const, title: "New recording from Loom: Checkout & home review", meta: "Harvest · 38 min · read and ready to review", time: "8 min", unread: true, goto: "checkout" },
  { id: "i2", icon: "conflict" as const, title: "2 flags waiting in KYC onboarding sync", meta: "Paylane · a date and an owner need your call", time: "1 h", unread: true },
  { id: "i3", icon: "clock" as const, title: "Musa still hasn’t sent the orders API docs", meta: "Harvest · promised on 4 Dec · blocks HAR-139", time: "3 h", unread: true },
  { id: "i4", icon: "decision" as const, title: "Rachel replied to the Brand assets recap", meta: "Harvest · “All good, thanks Tolu!”", time: "Yesterday", unread: true },
  { id: "i5", icon: "send" as const, title: "Ife marked her Paylane brief as “Got it”", meta: "Paylane · upload error state", time: "Tue", unread: false },
];

export const tickets = [
  { id: "HAR-139", title: "Build the reorder strip on the orders API", client: "harvest" as const, owner: "dami" as const, status: "Blocked", tone: "danger" as const, from: "Checkout & home review · 24:30" },
  { id: "HAR-141", title: "Show the last 3 orders in the reorder strip", client: "harvest" as const, owner: "seyi" as const, status: "In progress", tone: "info" as const, from: "Checkout & home review · 01:22" },
  { id: "HAR-136", title: "Checkout bottom sheet, address as a full page", client: "harvest" as const, owner: "seyi" as const, status: "In progress", tone: "info" as const, from: "Checkout kickoff · 41:10" },
  { id: "HAR-133", title: "Update app icon and splash with new brand assets", client: "harvest" as const, owner: "seyi" as const, status: "Done", tone: "success" as const, from: "Brand assets handover · 06:40" },
  { id: "PAY-88", title: "Fix silent KYC upload failure on Android", client: "paylane" as const, owner: "dami" as const, status: "Todo", tone: "neutral" as const, from: "KYC onboarding sync · 04:27" },
  { id: "PAY-84", title: "Error states for the ID check", client: "paylane" as const, owner: "seyi" as const, status: "Done", tone: "success" as const, from: "Error states review · 09:12" },
  { id: "ORI-12", title: "Start the homepage build", client: "oriki" as const, owner: "dami" as const, status: "Todo", tone: "neutral" as const, from: "Homepage sign-off · 10:15" },
];

export const waiting = [
  { id: "w1", title: "Orders API docs from Musa", client: "harvest" as const, meta: "Promised by Rachel on Thu 4 Dec · no date given", age: "10 days", blocks: "HAR-139" },
  { id: "w2", title: "Final logo files in SVG", client: "paylane" as const, meta: "Asked on Tue 25 Nov · Adaeze said “end of week”", age: "19 days", blocks: "PAY-90" },
  { id: "w3", title: "Collection photos for the homepage", client: "oriki" as const, meta: "Asked on Mon 1 Dec · Bisi is shooting them this week", age: "13 days", blocks: "ORI-12" },
];
