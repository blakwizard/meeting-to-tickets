// Content for the "Checkout & home review" call with Harvest (Thu 4 Dec, 38 min, Zoom).
// Mirrors screens A–D in the Figma file. Everything here is fictional.

export type Tone = "warning" | "success" | "neutral" | "pending" | "info" | "danger" | "accent";
export type StatusType = "conflict" | "owner" | "scope" | "decision" | "parked" | "action" | "waiting" | "split";
export type PersonId = "rachel" | "kofi" | "tolu" | "seyi" | "dami" | "ife";

export const people: Record<PersonId, { name: string; org: string; avatar: string }> = {
  rachel: { name: "Rachel Mensah", org: "Harvest", avatar: "/rachel.webp" },
  kofi: { name: "Kofi Asante", org: "Harvest", avatar: "/kofi.webp" },
  tolu: { name: "Tolu Adeyemi", org: "Foldline", avatar: "/tolu.webp" },
  seyi: { name: "Seyi Bakare", org: "Foldline", avatar: "/seyi.webp" },
  dami: { name: "Dami Okafor", org: "Foldline", avatar: "/dami.webp" },
  ife: { name: "Ife Nwosu", org: "Foldline", avatar: "" },
};

export type Item = {
  id: string;
  type: StatusType;
  title: string;
  meta: string;
  time: string;
  pill: { tone: Tone; label: string };
  owner?: PersonId;
  flag?: FlagId;
  isNew?: boolean;
  resolved?: boolean;
};

export type FlagId = "dates" | "owner" | "scope";

export type Group = { id: string; title: string; action?: string; items: Item[] };

export const initialGroups: Group[] = [
  {
    id: "needs",
    title: "Needs your call",
    items: [
      { id: "dates", flag: "dates", type: "conflict", title: "When is the launch, and when are designs due?", meta: "4 dates from 3 people · likely two deliverables", time: "02:40", pill: { tone: "warning", label: "Date conflict" } },
      { id: "copy", flag: "owner", type: "owner", title: "Rewrite the empty-cart and error copy", meta: "Nobody took it · suggested: Seyi", time: "21:05", pill: { tone: "warning", label: "No owner" } },
      { id: "referral", flag: "scope", type: "scope", title: "Referral page with ₦2,000 invite credit", meta: "Asked by Kofi · not in the signed scope", time: "18:30", pill: { tone: "warning", label: "Scope change?" } },
    ],
  },
  {
    id: "decisions",
    title: "Decisions",
    items: [
      { id: "sheet", type: "decision", title: "Checkout becomes a bottom sheet", meta: "Address stays a full page · unsure at 05:50, decided at 15:40", time: "15:40", pill: { tone: "success", label: "Decided" }, owner: "rachel" },
      { id: "strip", type: "decision", title: "Reorder strip moves to the top of home", meta: "Agreed by Rachel", time: "01:15", pill: { tone: "success", label: "Decided" }, owner: "rachel" },
      { id: "dark", type: "parked", title: "Dark mode", meta: "Agreed at 09:20, parked at 27:50 to protect the launch", time: "27:50", pill: { tone: "neutral", label: "Parked" }, owner: "rachel" },
    ],
  },
  {
    id: "actions",
    title: "Action items",
    action: "Approve",
    items: [
      { id: "orders", type: "action", title: "Show the last 3 orders in the reorder strip", meta: "Design", time: "01:22", pill: { tone: "neutral", label: "Ready" }, owner: "seyi" },
      { id: "figma", type: "action", title: "Share the Figma link with Rachel and Kofi", meta: "Asked twice · merged into one", time: "31:10", pill: { tone: "neutral", label: "Ready" }, owner: "seyi" },
      { id: "api", type: "action", title: "Build the reorder strip on the orders API", meta: "Blocked until Harvest sends API docs", time: "24:30", pill: { tone: "danger", label: "Blocked" }, owner: "dami" },
    ],
  },
  {
    id: "waiting",
    title: "Waiting on Harvest",
    items: [
      { id: "docs", type: "waiting", title: "Orders API docs from Musa", meta: "Promised by Rachel · no date given", time: "24:38", pill: { tone: "pending", label: "Waiting" } },
    ],
  },
];

// What each flag turns into when resolved.
export const resolutions: Record<FlagId, { title: string; meta: string; adds?: Item[] }> = {
  dates: {
    title: "Split into 2 deliverables",
    meta: "Moved to Action items · “Is 15 Dec firm?” added to the recap",
    adds: [
      { id: "ads", type: "split", title: "Ad screens for Kofi’s campaign", meta: "Due Mon 8 Dec · from the split", time: "12:04", pill: { tone: "info", label: "New" }, owner: "seyi", isNew: true },
      { id: "final", type: "split", title: "Final app designs for launch", meta: "Due Tue 9 Dec · launch 15 Dec, to confirm", time: "02:48", pill: { tone: "info", label: "New" }, owner: "dami", isNew: true },
    ],
  },
  owner: { title: "Copy rewrite assigned to Seyi", meta: "Seyi suggested at 21:05 · added to Action items", adds: [
    { id: "copy-new", type: "action", title: "Rewrite the empty-cart and error copy", meta: "Assigned from the flag · tone: friendly", time: "21:05", pill: { tone: "info", label: "New" }, owner: "seyi", isNew: true },
  ] },
  scope: { title: "Change request drafted", meta: "Tolu to quote by Fri 5 Dec · no work until Harvest approves" },
};

// The secondary choice in each panel, and assigning Ife from the team handoff.
export const altResolutions: Record<FlagId | "ownerIfe", { title: string; meta: string; adds?: Item[] }> = {
  dates: { title: "Kept one date: launch Mon 15 Dec", meta: "Ad screens fold into the final designs · “Is 15 Dec firm?” added to the recap" },
  owner: {
    title: "Copy rewrite assigned to Dami",
    meta: "Picked by Tolu · added to Action items",
    adds: [{ id: "copy-new", type: "action", title: "Rewrite the empty-cart and error copy", meta: "Assigned from the flag", time: "21:05", pill: { tone: "info", label: "New" }, owner: "dami", isNew: true }],
  },
  scope: {
    title: "Referral page treated as in scope",
    meta: "Added to Action items · no quote sent",
    adds: [{ id: "referral-new", type: "action", title: "Design the referral page", meta: "Kofi’s ₦2,000 invite credit", time: "18:30", pill: { tone: "info", label: "New" }, owner: "seyi", isNew: true }],
  },
  ownerIfe: {
    title: "Copy rewrite assigned to Ife",
    meta: "From the team handoff · HAR-142",
    adds: [{ id: "copy-new", type: "action", title: "Rewrite the empty-cart and error copy", meta: "Ife · due Tue 9 Dec with the final designs", time: "21:05", pill: { tone: "info", label: "New" }, owner: "ife", isNew: true }],
  },
};

export type Source ={ n: number; who: PersonId; time: string; quote: string };

export type FlagDetail = {
  pill: string;
  title: string;
  sub: string;
  read: (string | number)[]; // numbers render as citation chips
  sources: Source[];
  suggestion: { title: string; lines: [string, string][] };
  check: string;
  primary: string;
  secondary: string;
  ghost: string;
};

export const flags: Record<FlagId, FlagDetail> = {
  dates: {
    pill: "Date conflict",
    title: "When is the launch, and when are designs due?",
    sub: "4 dates from 3 people in this call",
    read: [
      "Rachel set launch for Mon 15 Dec ", 1, " and Dami needs final designs by Tue 9 Dec to hit it ", 2,
      ". Separately, Kofi wants ad screens by Friday, or Monday at the latest ", 3,
      ". Later, Rachel said launch could slip ", 4, ". These look like two deliverables, not one moving deadline.",
    ],
    sources: [
      { n: 1, who: "rachel", time: "02:40", quote: "We’re targeting launch on the 15th. That’s still realistic, right?" },
      { n: 2, who: "dami", time: "02:48", quote: "The 15th works if we get final designs by the 9th." },
      { n: 3, who: "kofi", time: "12:04", quote: "I’d need the final screens for ads by Friday. Tomorrow if possible, or Monday at the latest." },
      { n: 4, who: "rachel", time: "34:10", quote: "Launch is still the 15th, but realistically maybe next week if checkout takes longer." },
    ],
    suggestion: {
      title: "Suggested: split into 2 deliverables",
      lines: [
        ["Ad screens for Kofi", "due Mon 8 Dec"],
        ["Final app designs", "due Tue 9 Dec · launch 15 Dec"],
      ],
    },
    check: "Ask Rachel to confirm the 15 Dec launch in the recap",
    primary: "Split into 2",
    secondary: "Pick one date",
    ghost: "Ask Harvest first",
  },
  owner: {
    pill: "No owner",
    title: "Rewrite the empty-cart and error copy",
    sub: "Rachel asked for it at 21:05",
    read: [
      "Rachel said the empty-cart and error copy feels robotic ", 1,
      ". Seyi agreed it should change ", 2,
      ", but nobody said they’d do it. Seyi wrote the current copy and has the context, so he’s the natural owner.",
    ],
    sources: [
      { n: 1, who: "rachel", time: "21:05", quote: "Someone should send over the updated copy for the empty cart and error states. Ours is very robotic right now." },
      { n: 2, who: "seyi", time: "21:12", quote: "Yeah, that would be good." },
    ],
    suggestion: {
      title: "Suggested: assign it to Seyi",
      lines: [
        ["Seyi Bakare", "wrote the current copy"],
        ["Due with final designs", "Tue 9 Dec"],
      ],
    },
    check: "Tell Seyi in his handoff brief",
    primary: "Assign to Seyi",
    secondary: "Pick someone",
    ghost: "Drop it",
  },
  scope: {
    pill: "Scope change?",
    title: "Referral page with ₦2,000 invite credit",
    sub: "Asked by Kofi Asante at 18:30",
    read: [
      "Kofi asked for a referral page with a ₦2,000 invite credit for the campaign ", 1,
      ". Tolu said it wasn’t in the original scope and promised to check ", 2,
      ". Nothing in the signed SOW covers referrals, so this looks like a change request, not part of the current work.",
    ],
    sources: [
      { n: 1, who: "kofi", time: "18:30", quote: "Could we also add a referral page? Invite a friend, get ₦2,000 off. It would be great for the campaign." },
      { n: 2, who: "tolu", time: "18:41", quote: "That’s new. It wasn’t in the original scope. Let me check with the team and come back to you." },
    ],
    suggestion: {
      title: "Suggested: treat it as a change request",
      lines: [
        ["Change request", "for Tolu to quote by Fri 5 Dec"],
        ["Mention it in the recap", "as a next step, no commitment"],
      ],
    },
    check: "Don’t start any work until Harvest approves the quote",
    primary: "Create change request",
    secondary: "It’s in scope",
    ghost: "Decide later",
  },
};

export const sow = [
  { label: "Home screen redesign", ref: "§3.1", match: "yes" as const },
  { label: "Checkout flow", ref: "§3.2", match: "yes" as const },
  { label: "Order history and reorder", ref: "§3.3", match: "yes" as const },
  { label: "Promo banner on home", ref: "§3.4", match: "close" as const, note: "Closest match. Static content only, no referral logic." },
  { label: "Referral or invite pages", ref: "—", match: "no" as const, note: "Not found anywhere in the SOW" },
];

// The agent's scripted first read of the call.
export const readSteps = [
  { label: "Read the call", detail: "38 min · 5 speakers · Zoom transcript", ms: 700 },
  { label: "Found decisions", detail: "3 decisions, 1 later reversed", ms: 650 },
  { label: "Drafted tickets", detail: "3 action items, 1 waiting on Harvest", ms: 700 },
  { label: "Checked conflicts and scope", detail: "3 things need your call", ms: 750 },
];
