import { Amiri, Geist, Newsreader } from "next/font/google";

// "The Long Way Round" pairing (see DESIGN.md), shared by / and the trip pages.
// Not loaded in the root layout, so /planner, /v2 and /credits keep their own fonts.
export const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
});
export const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});
// One Arabic line on /spain. Replaces a render-blocking @import from fonts.googleapis.com.
export const amiri = Amiri({
  subsets: ["arabic"],
  weight: "400",
  variable: "--font-amiri",
  display: "swap",
});
export const siteFonts = `${newsreader.variable} ${geist.variable}`;
