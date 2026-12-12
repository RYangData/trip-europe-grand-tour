---
name: The Long Way Round
idea: A travel journal left open on a writing desk. Warm paper, one oxblood ink for everything you can press, frosted paper over Botticelli's Primavera and the rooftops of Prague.
scope: "`/` (`app/page.tsx` + `app/home.css`) and the trip pages `/austria`, `/austria/packing`, `/austria/options`, `/austria/hotels`, `/spain` (shared shell in `app/_site/`, page styles in `austria.css` and `spain.css`). Everything is scoped under `.gt`. `/planner`, `/v2` and `/credits` keep `app/globals.css` and their own fonts."
fonts:
  display: Newsreader (variable, opsz 6-72, weights 200-800, roman and italic). SIL OFL 1.1, Google Fonts via next/font.
  text: Geist (variable, weights 100-900, roman only). SIL OFL 1.1, Google Fonts via next/font.
  why: Newsreader is a text face drawn for long reading with a lively italic, which suits a journal whose second headline line is always italic. Geist is plain and even, so dates, times and lists stay quiet beside it.
  arabic: Amiri 400 (SIL OFL 1.1, Google Fonts via next/font), for the one Arabic line on /spain.
  note: font-synthesis is off. Geist has no italic, so italics are only ever set in Newsreader. Chinese falls back to Songti SC (display) and PingFang SC (text).
colours:
  paper: "#f5efdf  page background"
  paper-deep: "#ece4d0  alternate bands (gallery, the music), image placeholders"
  card: "#fffaf0  the one card surface, footer"
  ink: "#2b2a25  headings and body (12.5:1 on paper, 13.8:1 on card)"
  soft: "#4d473a  secondary text (8.0:1 on paper, 7.3:1 on paper-deep, 8.9:1 on card)"
  oxblood: "#6b2433  doing: primary button, links, labels, selected states, the italic headline line (9.5:1 on paper; cream #fff8ea on it is 10.3:1)"
  oxblood-deep: "#521a27  hover of the above"
  pine: "#285142  knowing: confirmed tags, checklist ticks, progress (7.8:1 on paper)"
  brass: "#8a6630  strokes only: route line, map pins, the tip icon. Never text."
  line: "#d8cbb0  hairlines and card borders; #a8987a for control outlines"
  chapter: "seven colours from lib/journey.ts, used only as the chapter number and a 3px rule"
type:
  display: Newsreader 400, clamp(2.75rem, 6.4vw, 5.25rem), line-height 1.02, tracking -0.02em
  h1: Newsreader 400, clamp(2rem, 4vw, 3.125rem), line-height 1.1, tracking -0.015em
  h2: Newsreader 500, 1.5rem, line-height 1.2
  h3: Geist 500, 1.125rem, line-height 1.45
  body: Geist 400, 1rem, line-height 1.6
  caption: Geist 400, 0.875rem, line-height 1.5
  label: Geist 600, 0.75rem, uppercase, tracking 0.12em
shape:
  radius: 14px for the card and photographs; 999px for buttons, tabs, tags and nav pills; the hero photograph keeps its arch
  card: "#fffaf0, 1px line border, 24px padding, no shadow"
  well: "paper background, 1px line border, 10px radius. Only ever inside a card (map frame, weather box, walk and option tiles, pass tiles, food rows)."
  glass: card colour at 90%, blur 18px, saturate 1.25, 1px inner highlight, two-layer shadow. Header is paper at 93%.
motion:
  ease: cubic-bezier(0.22, 1, 0.36, 1)
  ui: 180-200 ms
  hero-button: label swaps to the outcome and the arrow nudges on a 900 ms loop; no size change
  reduced: all animation and transitions off
---

# The Long Way Round

The Grand Tour journal for Mum and Dad's autumn 2026 trip: 26 days, seven chapters, two concerts. The page was upgraded on 25 November 2026 with Richard's eight-step method (landing-page variation). Same content, same features, same order of sections.

## What makes it this page

1. Botticelli's Primavera across the whole first screen, with the headline on a sheet of frosted paper and Budapest in a tall arch beside it.
2. Every section title is two lines of Newsreader: the first upright in ink, the second italic in oxblood.
3. One oxblood for everything pressable. The main button says "Open the travel journal" and, on hover, what you get: "26 days · 10 stops", counted from the itinerary and the route.
4. The hand-drawn schematic route: brass dashes between numbered pins, a music note on the two concert cities.

## Rules

- Seven text styles, applied with the `.t-*` classes in `app/home.css`. No other font sizes.
- One card (`.gt-card`): route map, chapter list, journal, Munich option, full itinerary, concerts, transport and checklist all use it. Emphasis comes from type and spacing.
- Glass only over a photograph (hero sheet, hero strip, arch caption, day-photo place tag, closing sheet) or as a fixed bar (header, phone action bar). Text on glass stays at 7:1 or better even over black; if that drops, raise the opacity.
- The button's hover line is computed (`itinerary.length`, `stops.length`). Never type a number into it.
- Navigation has two groups: This journey (4 anchors) and Other trips (2 routes). The link for the section in view is filled.
- On phones a frosted action bar appears once the hero has scrolled away and hides while the journal is on screen.
- Tap targets are at least 44px. Focus rings are 2px oxblood.

## Never

- Purple or blue gradients, glows, gold gradient buttons, text under 12px.
- A second card style, numbered section prefixes ("01 /"), ornament that carries no information.
- Invented facts about the trip. Only the two concerts are booked; the page must keep saying so.
- Hotlinked images. Everything is in `public/images`.

## Trip pages (added 25 November 2026, pass 2)

`/austria` with its packing, options and hotels sub-pages, and `/spain`, whose Málaga, Granada, Madrid and Barcelona days are sections of one page (`/granada` redirects there). They are working documents used on the road, so they follow the method's internal-tool variation: no background photograph, glass on the sticky bars and photo captions only, density kept.

- **Same shell as the home page**: `app/_site/TripShell.tsx` gives them the same header (This journey, four links back to the journal; Other trips, with the current trip marked), the same footer and the same fonts (`app/_site/fonts.ts`).
- **Same scale**: every font size in `austria.css` and `spain.css` is one of the seven steps, through the `--fs-*` variables in `app/_site/trip.css`. Nothing below 12px.
- **One card, plus wells**: sections are the card; boxes inside a card are wells.
- **One primary button per trip**, with a counted hover line: "Open the packing lists" shows the number of items in the two lists; "Show the passes" shows the number of codes and people.
- **Colour**: the pages' old blues, purples, oranges and reds are gone. Pressable things are oxblood, confirmed things pine. Day and city colours from the data survive only as a 3px rule or a map pin. Tags are outlined pills; only a real disruption is filled.
- **Photographs** carry a frosted caption instead of white text on a dark gradient.
- **Sticky bars**: the site header, then the Spain day rail under it. On phones the site header scrolls away and the day rail is the sticky element. Anchor offsets are set per page so jump links land below the bars.
- Kept on purpose: emoji markers in the Austria text (they are referred to in the copy), the gold tint on leaf-marked stops, white behind every QR and barcode so they scan.
- Not done: the roughly 164 Wikimedia photographs on these pages are still loaded from Wikimedia by URL (`lib/austria.ts`, `lib/granada.ts`) rather than stored in the project.

## Hidden values (25 November 2026)

Personal data is hidden, not deleted, so the pages still read as a finished trip.

- **The chip**: `Hidden` in `app/_site/Hidden.tsx`, styled as `.gt-hidden` in `app/_site/trip.css`. A dashed pill with a hatched fill, a dot and a plain label ("code hidden", "seat hidden", "street address hidden"), announced to screen readers as "… hidden for privacy".
- **In data**: the real value is replaced in the source with a token such as `[code hidden]`; `redact()` turns tokens into chips where the string is drawn. Map popups show the token as plain text. A CSS blur over real text is never used.
- **What is hidden**: booking references, ticket and confirmation numbers, seats, surnames, phone numbers and street addresses tied to a booking, prices paid, the Airbnb hosts' names and contacts, Wi-Fi name and entry instructions. Addresses keep their neighbourhood ("El Perchel, Málaga", "Argüelles", "Eixample Dreta").
- **Maps**: the three Airbnb pins are rounded to two decimal places and the Austria route lines stop short of the house.
- **Codes and boarding passes**: every QR, barcode and voucher image in `public/` is a pixelated and blurred copy. PDFs and ticket screenshots are not published; their links are a "document hidden" chip.
- **Originals**: in `_private/` at the project root, which `.vercelignore` and `.gitignore` exclude. Never move anything from there back into `public/`.

## Deliberately removed in the upgrade

Decoration only, no information lost: the corner stars and frame lines, the crest seal on the arch, the "CH 2026" postmark, "EST. MMXXVI · LA DOLCE VITA", the map grid, compass rose and "№ 01", the ticket barcode strip, and the "01 /" to "04 /" prefixes on section labels.

## Images (all stored in `public/images`; full credits at `/credits`)

| File | Subject | Source and licence |
|---|---|---|
| primavera.jpg | Botticelli, Primavera, c. 1480 | Google Art Project via Wikimedia Commons, public domain |
| landwasser.jpg | RhB train on the Landwasser Viaduct | Kabelleger / David Gubler, CC BY-SA 3.0, Wikimedia Commons |
| florence.jpg | Florence Cathedral from Michelangelo hill | Petar Milošević, CC BY-SA 4.0, Wikimedia Commons |
| vienna, budapest, prague, munich, berlin .jpg | City photographs | Unsplash Licence; photo IDs in `public/images/README.md` |

No images were added in this upgrade.
