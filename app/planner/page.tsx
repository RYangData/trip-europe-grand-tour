import { readFile } from "node:fs/promises";
import path from "node:path";
import { geoMercator, geoPath } from "d3-geo";
import type { FeatureCollection } from "geojson";
import Planner from "./Planner";

export const metadata = {
  title: "The Autumn Planning Room | Grand Tour",
  description:
    "A flexible family journey from 10 October to 15 November 2026. Compare, move, discuss and lock your plans.",
};
export default async function Page() {
  const data = JSON.parse(
    await readFile(
      path.join(process.cwd(), "public/maps/countries.geojson"),
      "utf8",
    ),
  ) as FeatureCollection;
  const projection = geoMercator()
    .center([10, 55])
    .scale(570)
    .translate([450, 350])
    .clipExtent([
      [0, 0],
      [900, 740],
    ]);
  const draw = geoPath(projection);
  const countries = data.features
    .map((f) => ({
      name: String(f.properties?.NAME_EN),
      code: String(f.properties?.ADM0_A3),
      d: draw(f) || "",
    }))
    .filter((f) => f.d);
  return <Planner countries={countries} />;
}
