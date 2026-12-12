import { readFile } from "node:fs/promises";
import path from "node:path";
import { geoMercator, geoPath } from "d3-geo";
import type { FeatureCollection } from "geojson";
import AutumnJourney from "./AutumnJourney";
import { endings, type Ending } from "../../lib/autumn";

export const metadata = {
  title: "An Autumn Grand Tour | V2",
  description:
    "A slower European autumn, with real country boundaries and researched Iberian flight options.",
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const initialEnding: Ending =
    typeof query.ending === "string" && Object.hasOwn(endings, query.ending)
      ? (query.ending as Ending)
      : "portugal";
  const world = JSON.parse(
    await readFile(
      path.join(process.cwd(), "public/maps/countries.geojson"),
      "utf8",
    ),
  ) as FeatureCollection;
  const projection = geoMercator()
    .center([8, 49])
    .scale(900)
    .translate([480, 370])
    .clipExtent([
      [0, 0],
      [960, 710],
    ]);
  const draw = geoPath(projection);
  const countries = world.features
    .map((f) => ({
      code: String(f.properties?.ADM0_A3),
      name: String(f.properties?.NAME_EN || f.properties?.NAME),
      d: draw(f) || "",
    }))
    .filter((f) => f.d);
  return (
    <AutumnJourney
      countries={countries}
      initialEnding={initialEnding}
      initialVia={query.via !== "direct"}
      initialLang={query.lang === "zh" ? "zh" : "en"}
    />
  );
}
