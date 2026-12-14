# Meeting to Tickets

An AI review board that turns client calls into decisions and Linear tickets, and asks you when it shouldn't decide alone.

This repo is the working build of **Moment 1** from the concept: an account lead at a small agency reviews what the agent pulled out of a 38-minute client call, then resolves the items it flagged before anything goes to the team's tracker.

> Concept and design by [Ibraheem Olasupo](https://www.linkedin.com/in/ibraheemolasupo). Foldline Studio, Harvest and everyone in the call are fictional.

## What you can try

- **The agent's first read.** On load, the agent "reads" the call: decisions, action items and flags appear as it finds them. Skip it, or press **Replay** to watch it again.
- **A date conflict.** Open *"When is the launch, and when are designs due?"*. The panel shows the agent's reasoning with numbered citations (hover one to find the quote), a timeline of the four dates, and the exact moments in the call.
- **Resolve it.** *Split into 2* turns one muddy deadline into two clear deliverables. They land in Action items, the counts update, and **Undo** puts everything back.
- **More flags.** *Next flag* (or ↑ / ↓) moves to the missing owner and the scope check against the client's SOW.
- **Light and dark.** Toggle in the top bar. Both themes come from the same semantic tokens as the Figma file.

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS v4 · Motion · Geist. No backend: the call, the agent's read and its suggestions are fixed data in `src/data/meeting.ts`, so the demo is fast, free to host and never breaks.

```
src/
  app/            layout (theme without flash), tokens in globals.css
  components/     review-app (board), flag-panel (agent read, timeline, SOW check), ui, icons
  data/meeting.ts the call: items, flags, sources, resolutions
```

## Run it

```bash
npm install
npm run dev
```

## Deploy

Import the repo on [vercel.com/new](https://vercel.com/new). There's no configuration to set.

Icons are from Hugeicons Pro and are used under its license.
