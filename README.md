# The Grand Tour

A bilingual (English and Chinese) travel journal and planner for a family trip around Europe in autumn 2026. Every day of the 26-day route, the concerts, the checklist and the notes work in both languages. It grew from a read-only itinerary into a small planning tool: a calendar planner with day notes, a bookings summary, sub-trips for Austria and Spain with maps and ticket wallets, and a shared packing list.

Live site: https://europe-grand-tour.vercel.app (the deployed version predates the packing-list fix described below).

This is a personal project, built with coding agents (including Codex) working from written briefs and a `DESIGN.md`, with me directing, reviewing and testing.

## Features
- `/`: the 26-day journal with chapter navigation, an optional early-Munich route, concert anchors, local notes, a checklist, a text download and a print view.
- `/planner`: a calendar of stops and nights with a day drawer, proposals, bookings, an exchange-rate helper and a summary export.
- `/austria` and `/spain`: day plans with Leaflet maps, hotel options, shop and sight lists, and a "passes" wallet. Booking codes, seats and documents are hidden, and the codes shown are blurred placeholders.
- `/austria/packing`: two packing lists shared between travellers through a small API route backed by Vercel Blob.
- `/credits`: image and data attribution.

## Stack
Next.js (App Router) with React 19 and TypeScript, Tailwind CSS, Leaflet / react-leaflet, d3-geo, lucide-react and `@vercel/blob`. Tests use Node's built-in test runner through `tsx`.

## Run it
```bash
npm install
npm run dev          # http://localhost:3000
npm test             # data and planner tests (tsx --test)
npm run build
```
Everything except the shared packing list works with no configuration. For the packing list, copy `.env.example` to `.env.local` and set:
- `BLOB_READ_WRITE_TOKEN`: a Vercel Blob store token.
- `PACKING_SECRET`: a shared code. Travellers type the same code into the "trip code" box on the packing page. If it is unset, the lists can be read but not saved.

## How it works
- **One source of truth per trip.** `lib/journey.ts` holds the 26 bilingual days. The planner (`lib/planner.ts`, `lib/calendar.ts`, `lib/day-workspace.ts`) derives calendar days, gaps and booking rows from those stops, and `tests/` checks the derived data: date coverage, fixed concert dates, the alternative route, both languages present, and summary rows.
- **Local-first.** Notes, checklist ticks, the language choice and planner edits stay in `localStorage` on the device. The only server state is the two packing lists.
- **Privacy by construction.** The source data never contains booking references, seat numbers or street addresses. The UI shows an explicit "hidden" marker in their place, and ticket images are unreadable placeholders.

## Checks run for this repository
On the staged copy, 12 Dec 2026: `npm test` passed (43 of 43 tests) and `npm run build` succeeded. `npm run lint` reports 36 errors and 11 warnings. Most come from the `react-hooks/set-state-in-effect` rule in the latest `eslint-config-next`, which flags the `localStorage` reads in effects. They do not stop the build.

## Known limits
- Train and coach times were rough estimates when planned, not verified timetables. The route diagram on `/` is schematic.
- The shared packing list is protected by one shared code, not by user accounts.
- No analytics and no accounts. The deployment uses `noindex`, which is not access control.

## Licence
Code: MIT (see `LICENSE`). Images and data: see `CREDITS.md`.
