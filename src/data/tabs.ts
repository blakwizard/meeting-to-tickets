import type { PersonId } from "./meeting";

/* ---------- Transcript (Harvest call, Thu 4 Dec) ---------- */

export type Turn = { t: string; who: PersonId; text: string; tag?: { label: string; tone: "warning" | "success" | "neutral" | "pending" | "info" } };

export const transcript: Turn[] = [
  { t: "00:01", who: "tolu", text: "Morning everyone. Thanks for making time. Plan for today: walk through the checkout and home screen updates, then lock in timelines. Seyi, do you want to share?" },
  { t: "00:32", who: "seyi", text: "Sure, sharing now. This is the new home screen. We moved the reorder strip up top, since your data showed repeat orders are about 60% of volume." },
  { t: "01:15", who: "rachel", text: "Love that. That’s exactly what we talked about. Can the strip show the last three orders rather than two?", tag: { label: "Decision", tone: "success" } },
  { t: "01:22", who: "seyi", text: "Yeah, that’s easy. I’ll update it.", tag: { label: "Action", tone: "neutral" } },
  { t: "02:40", who: "rachel", text: "Quick one on timeline before I forget. We’re targeting launch on the 15th. That’s still realistic, right?", tag: { label: "Date conflict", tone: "warning" } },
  { t: "02:48", who: "dami", text: "The 15th works if we get final designs by the 9th.", tag: { label: "Date conflict", tone: "warning" } },
  { t: "02:55", who: "rachel", text: "Great." },
  { t: "05:10", who: "seyi", text: "Okay, checkout. Two options here. A is the full-page checkout like now but cleaner. B is a bottom sheet, so you never leave the cart." },
  { t: "05:42", who: "kofi", text: "Maybe we should try the bottom sheet? Feels more modern." },
  { t: "05:50", who: "rachel", text: "Hmm, I’m not sure yet. Let’s think about it. I worry about the address step in a sheet." },
  { t: "06:30", who: "dami", text: "Technically either is fine. Sheet is maybe two extra days." },
  { t: "09:15", who: "kofi", text: "Oh, and dark mode. Are we doing dark mode? Our users keep asking." },
  { t: "09:20", who: "rachel", text: "Yes, let’s add dark mode.", tag: { label: "Later reversed", tone: "neutral" } },
  { t: "09:24", who: "tolu", text: "Noted." },
  { t: "12:04", who: "kofi", text: "Also on timing. Our marketing campaign actually kicks off on the 12th, so I’d need the final screens for ads by Friday. This Friday.", tag: { label: "Date conflict", tone: "warning" } },
  { t: "12:15", who: "seyi", text: "This Friday, as in tomorrow?" },
  { t: "12:18", who: "kofi", text: "Yeah, tomorrow if possible. Or Monday at the latest." },
  { t: "12:25", who: "tolu", text: "Okay, let’s see what we can do." },
  { t: "15:40", who: "rachel", text: "Coming back to checkout. I looked at it again, and yeah, let’s go with the bottom sheet. But keep the address as a full page.", tag: { label: "Decision", tone: "success" } },
  { t: "15:52", who: "seyi", text: "Got it. Sheet for checkout, full page for address." },
  { t: "18:30", who: "kofi", text: "One more thing. Could we also add a referral page? Invite a friend, get ₦2,000 off. It would be great for the campaign.", tag: { label: "Scope change?", tone: "warning" } },
  { t: "18:41", who: "tolu", text: "That’s new. It wasn’t in the original scope. Let me check with the team and come back to you." },
  { t: "18:48", who: "kofi", text: "Sure, sure." },
  { t: "21:05", who: "rachel", text: "Someone should send over the updated copy for the empty cart and error states. Ours is very robotic right now.", tag: { label: "No owner", tone: "warning" } },
  { t: "21:12", who: "seyi", text: "Yeah, that would be good." },
  { t: "21:15", who: "rachel", text: "Cool." },
  { t: "24:30", who: "dami", text: "For the reorder strip, do we have an API for past orders, or do we build it?", tag: { label: "Action", tone: "neutral" } },
  { t: "24:38", who: "rachel", text: "We have one. I’ll get our backend guy, Musa, to send the docs.", tag: { label: "Waiting", tone: "pending" } },
  { t: "24:44", who: "dami", text: "Perfect, thanks." },
  { t: "27:50", who: "rachel", text: "Actually, thinking about the timeline, let’s park dark mode. It’s not worth risking the launch.", tag: { label: "Decision", tone: "success" } },
  { t: "27:58", who: "kofi", text: "Fair." },
  { t: "28:05", who: "tolu", text: "Okay, dark mode parked." },
  { t: "31:10", who: "rachel", text: "Can you share the Figma link after this so I can show our CEO?", tag: { label: "Action", tone: "neutral" } },
  { t: "31:14", who: "seyi", text: "Will do." },
  { t: "34:10", who: "rachel", text: "So to summarise: launch is still the 15th, but realistically maybe next week if checkout takes longer. Let’s keep it flexible.", tag: { label: "Date conflict", tone: "warning" } },
  { t: "34:25", who: "tolu", text: "Understood." },
  { t: "36:40", who: "kofi", text: "And please don’t forget the Figma link. I need it for the ad team too.", tag: { label: "Merged", tone: "neutral" } },
  { t: "36:45", who: "seyi", text: "Yep, I’ll send it to both of you." },
  { t: "37:30", who: "tolu", text: "Great, thanks both. We’ll send a recap." },
];

/* ---------- Client recap ---------- */

export type ToneId = "friendly" | "neutral" | "formal";
export const tones: { id: ToneId; label: string }[] = [
  { id: "friendly", label: "Friendly" },
  { id: "neutral", label: "Neutral" },
  { id: "formal", label: "Formal" },
];

export const recapCopy: Record<ToneId, { hi: string; open: string; asks: string; newReq: string; bye: string }> = {
  friendly: {
    hi: "Hi Rachel and Kofi,",
    open: "Thanks for the time today. Here’s what we agreed and what happens next.",
    asks: "What we need from you",
    newReq:
      "Kofi, thanks for the referral page idea. It’s a new piece of work on top of what we’re building now, so we’ll send a short quote by Fri 5 Dec and you can decide whether to add it.",
    bye: "Best,\nTolu",
  },
  neutral: {
    hi: "Hi Rachel, Kofi,",
    open: "Summary of today’s call and next steps below.",
    asks: "Needed from Harvest",
    newReq:
      "Referral page: this is new work beyond the current scope. We’ll send a quote by Fri 5 Dec for you to approve or decline.",
    bye: "Thanks,\nTolu",
  },
  formal: {
    hi: "Dear Rachel and Kofi,",
    open: "Thank you for your time today. Please find below a summary of the decisions made and the agreed next steps.",
    asks: "Items requiring your input",
    newReq:
      "Regarding the proposed referral page: as this falls outside the agreed statement of work, we will provide a quotation by Friday 5 December for your consideration.",
    bye: "Kind regards,\nTolu Adeyemi\nAccount Lead, Foldline Studio",
  },
};

export const recapAgreed: [string, string][] = [
  ["Checkout moves to a bottom sheet; the address step stays a full page.", "15:40"],
  ["The reorder strip moves to the top of home and shows the last 3 orders.", "01:15"],
  ["Dark mode is parked for now so it doesn’t put the launch at risk.", "27:50"],
];
export const recapDates: [string, string][] = [
  ["Ad screens for Kofi’s campaign: Mon 8 Dec", "12:04"],
  ["Final app designs: Tue 9 Dec, for launch on Mon 15 Dec", "02:48"],
];
export const recapAsks: [string, string][] = [
  ["Rachel, can you confirm Mon 15 Dec is a firm launch date? You mentioned it might slip.", "34:10"],
  ["The orders API docs from Musa, so Dami can build the reorder strip.", "24:38"],
];

/* ---------- Team handoff ---------- */

export type HandoffId = "seyi" | "dami" | "ife";

export const handoffPeople: {
  id: HandoffId;
  name: string;
  role: string;
  meta: string;
  warn?: string;
  initials?: string;
  avatar?: PersonId;
}[] = [
  { id: "seyi", name: "Seyi Bakare", role: "Designer", meta: "4 items · on the call", warn: "Busy week: 2 deadlines Mon–Tue", avatar: "seyi" },
  { id: "dami", name: "Dami Okafor", role: "Dev lead", meta: "1 item · on the call", avatar: "dami" },
  { id: "ife", name: "Ife Nwosu", role: "Junior designer", meta: "1 item · wasn’t on the call", initials: "IN" },
];

export type Brief = {
  sub: string;
  banner?: string;
  intro: string;
  task: { title: string; meta: string };
  clip: { who: PersonId; range: string; quote: string; secs: number };
  context: [string, string | null][];
  dont?: string;
};

export const briefs: Record<HandoffId, Brief> = {
  ife: {
    sub: "Junior designer · picks up a task with no owner from this call",
    banner: "Assigning Ife clears the “No owner” flag on the copy task",
    intro:
      "Hi Ife, Harvest wants friendlier copy for the empty cart and error states in their app. You’re picking this up from Thursday’s call with them.",
    task: { title: "Rewrite the empty-cart and error copy", meta: "HAR-142 · Due Tue 9 Dec, with the final app designs" },
    clip: { who: "rachel", range: "21:05 – 21:15", quote: "Someone should send over the updated copy for the empty cart and error states. Ours is very robotic right now.", secs: 10 },
    context: [
      ["Checkout is now a bottom sheet, so error messages need to fit a smaller space.", "15:40"],
      ["The tone for Harvest is friendly. Their recap went out in “Friendly”.", null],
      ["Launch is planned for Mon 15 Dec, still to be confirmed by Rachel.", "34:10"],
    ],
    dont: "Don’t write copy for the referral page yet. It’s waiting for Harvest to approve a quote.",
  },
  seyi: {
    sub: "Designer · was on the call · 4 items this week",
    intro:
      "Hi Seyi, here’s your part from Thursday’s Harvest call. Two deadlines land Mon–Tue, so the ad screens come first.",
    task: { title: "Ad screens for Kofi’s campaign", meta: "HAR-145 · Due Mon 8 Dec · then final app designs Tue 9 Dec" },
    clip: { who: "kofi", range: "12:04 – 12:18", quote: "I’d need the final screens for ads by Friday. Tomorrow if possible, or Monday at the latest.", secs: 14 },
    context: [
      ["Kofi’s “Friday” became Mon 8 Dec when the dates were split.", "12:18"],
      ["The reorder strip shows the last 3 orders, not 2.", "01:15"],
      ["Share the Figma link with both Rachel and Kofi. They asked twice.", "31:10"],
    ],
    dont: "Don’t design dark mode. It was agreed, then parked to protect the launch.",
  },
  dami: {
    sub: "Dev lead · was on the call · 1 item",
    intro: "Hi Dami, one build task from Thursday’s call, and it’s blocked until Harvest sends the API docs.",
    task: { title: "Build the reorder strip on the orders API", meta: "HAR-139 · Blocked until Musa sends the API docs" },
    clip: { who: "rachel", range: "24:38 – 24:44", quote: "We have one. I’ll get our backend guy, Musa, to send the docs.", secs: 6 },
    context: [
      ["Checkout is a bottom sheet; the address step stays a full page. About two extra days.", "06:30"],
      ["Final designs arrive Tue 9 Dec for a Mon 15 Dec launch.", "02:48"],
    ],
    dont: "Don’t build against a guessed API. Tolu is chasing Rachel for the docs.",
  },
};

/* ---------- Linear ---------- */

export const linearIds: Record<string, string> = {
  orders: "HAR-141",
  figma: "HAR-143",
  api: "HAR-139",
  ads: "HAR-145",
  final: "HAR-146",
  "copy-new": "HAR-142",
  sheet: "HAR-147",
  strip: "HAR-148",
  dark: "HAR-149",
  docs: "HAR-150",
  "referral-new": "HAR-151",
};
