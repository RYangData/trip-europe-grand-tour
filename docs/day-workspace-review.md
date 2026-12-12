# Day notebook: five review passes

Reviewed 10 September 2026. Scope: clickable daily discussion notes, original-note preservation, proposed plans, day-level reservations, and the user's follow-up requirement to keep the calendar and map visible.

## 1. Family discussion experience

- Replaced the initial modal design with a non-modal side panel. Desktop layout reserves space beside the calendar; phones/tablets use a bottom sheet with minimise/expand controls.
- Calendar dates remain clickable while notes are open. Hover still previews the map without switching the note being edited.
- Date changes retain date-specific drafts; each scenario has its own notebooks. Moving a stay does not silently move the discussion to another date.
- Booking forms identify the item date. If another calendar day is selected mid-edit, the unfinished form remains available until saved or closed, then returns to the selected day.
- Browser checks passed: open/switch dates, minimise/reopen, map remains visible, no modal backdrop, no horizontal overflow.

## 2. Preserve what the family actually said

- Typing saves a working draft; Preserve original note appends a dated, attributed, read-only original, retaining whitespace verbatim.
- Corrections are follow-ups, not rewrites. Proposed plans have separate immutable versions and source-note IDs.
- Agreed plan text requires an explicit reopen before editing. Agreement does not book anything or alter separate reservation/route locks.
- Found and fixed route undo restoring older notebooks. Current notebooks now survive route undo, including a newly copied scenario with discussion notes.
- Model and browser checks passed: exact original retention, reload survival, separate dates, follow-ups, versioning, agreement/reopen, undo preservation.

## 3. One day ledger, not duplicate records

- Day panels reuse Summary's booking model and editor. Added Ticket as a first-class category alongside hotel, flight, train, activity, concert and dinner.
- A multi-night hotel appears during its stay and explicitly on checkout day. Overnight transport appears on its arrival day too.
- Hotel quick-add fills the linked stay window. New event/ticket forms use the selected date. Unknown providers/times remain unknown.
- Found and fixed an unlock remount issue; locked booking details now become editable only after explicit unlock. Added an unsaved-form exit guard and brought its confirmation into focus.
- Browser checks passed: ticket/date defaults, one Summary record per day entry, booking lock/unlock, hotel window, checkout visibility, unsaved-form protection, per-leg Ryanair dialog handoff.

## 4. Persistence, backup and discussion handoff

- Existing workspaces without journals migrate without losing bookings or route data. JSON backups include original notes, drafts, plan history and agreement state.
- Export this day includes only that day's notebook plus trip context; Export discussions includes all notebooks in the active scenario.
- Found and fixed duplicated notebook content / other days' notes in the focused export.
- Simulated full browser storage: visible memory-only warning inside the panel, no false persistence claim. Simulated unreadable existing data: original raw backup not overwritten.
- Export remains essential: browser-local data is not shared by sending the website link. There is no automatic AI call or live family sync. Attach an exported discussion file to the chat to request planning help.
- Browser checks passed: JSON backup includes originals and both tested versions; single-day text export retains originals exactly once; copy/undo preserves new notes. Model tests cover import roundtrips and invalid data rejection.

## 5. Responsive, accessibility and regression review

- Tested all four notebook sections at widths 1440, 768, 390 and 320 pixels. No page or panel horizontal overflow; zero axe WCAG A/AA violations in those 16 combinations.
- Checked keyboard Enter opening/focusing the panel, date controls, minimising, and keeping the selected date in the visible calendar area. Reduced-motion preference disables panel animation.
- Visually inspected desktop side-by-side layout and phone map/calendar above the bottom sheet.
- The final visual pass exposed focus scrolling the page away from the map on mobile. Rendering the drawer outside the calendar content fixed it; focusing the notes field now leaves the main scroll position unchanged. Re-ran all 16 section/width accessibility checks after the fix with zero violations and no horizontal overflow.
- Automated suite: 43 passing tests, including 9 new notebook/day-ledger tests. ESLint and Next.js production build passed during review; final deployment verification recorded below.

## Deliberate boundaries

- Original notes are append-only within the app, not tamper-proof against manually edited export files.
- Browser storage can fail or be cleared; export backups regularly. No multi-device or real-time collaboration claim.
- Saving a record is not a purchase. Transport availability, durations, time zones and fares are not verified by the notebook.
- Notes remain tied to dates. Changed route context or new preserved notes flags the existing proposed plan for review; nothing is automatically rewritten.

## Release

- Production target: https://europe-grand-tour.vercel.app/planner
- The production deployment reached READY.
- Public-link smoke check passed (HTTP 200): open day drawer, write and preserve original, switch dates without leakage, reload retains original. Desktop panel leaves calendar uncovered; phone map remains above the panel while the note field is focused. No browser page errors.
