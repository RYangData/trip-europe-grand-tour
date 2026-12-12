import "../autumn.css";
import Link from "next/link";
import { exchangeRates } from "../../../lib/exchange-rates";
export const metadata = { title: "Art, maps & research | Autumn Grand Tour" };
export default function Credits() {
  return (
    <main className="autumn-v2 a-credit-page">
      <div className="a-wrap">
        <a href="/v2">Back to the autumn journey</a>
        <h1>A note on the sources.</h1>
        <p>
          This is a family planning proposal, not a booking service. The
          original itinerary remains <Link href="/">here</Link>. No booking was
          made or cancelled while creating V2.
        </p>
        <h2>Flight research</h2>
        <p>
          Ryanair public booking pages were checked on 10 September 2026 with
          two adults selected. The notebook retains exact one-way Basic fares,
          flight numbers and local times. Earlier return-search results are
          labelled separately. Prices and seat availability are not live,
          reserved or guaranteed; recheck all legs with baggage, seats and
          payment fees before purchase.
        </p>
        <p>
          <a href="https://www.ryanair.com/gb/en/lp/promotion/flash-sale">
            Ryanair flash sale
          </a>
          : the fully loaded page showed booking by 11 September 2026, travel
          from 11 September to 31 October 2026. A 6 November return is outside
          that window. Original-currency subtotals are arithmetic sums of
          observed fares, not checkout totals.
        </p>
        <h2>GBP exchange-rate estimates</h2>
        <p>
          ECB reference rates dated {exchangeRates.rateDate}, checked on 10
          September 2026 at 11:11 UTC: EUR 1 = GBP 0.85898 and HUF 363.95. These
          were the latest published reference rates available at that check, not
          a same-day or live market quote. The ECB normally publishes around
          16:00 CET on working days.{" "}
          <a href={exchangeRates.sourcePage}>ECB reference-rate information</a>{" "}
          · <a href={exchangeRates.source}>Daily XML feed</a>.
        </p>
        <p>
          HUF amounts are divided by 363.95, then multiplied by 0.85898 to
          estimate GBP. EUR amounts are multiplied by 0.85898. Totals retain
          full rate precision until the final penny rounding. Individual
          displayed conversions can therefore sum to a penny more or less than
          the total. Rates are a fixed planning snapshot, not automatically
          refreshed. Airline or card exchange rates, conversion fees and payment
          charges may differ.
        </p>
        <h2>Art & photography</h2>
        <ul>
          <li>
            Claude Monet, <i>Autumn Effect at Argenteuil</i>, 1873.
            Public-domain artwork,{" "}
            <a href="https://commons.wikimedia.org/wiki/File:Monet_-_Herbst_in_Argentueil.jpg">
              Wikimedia Commons
            </a>
            . Used as an autumnal backdrop, not as a destination photograph.
          </li>
          <li>
            Porto, Ribeira waterfront:{" "}
            <a href="https://images.unsplash.com/photo-1555881400-74d7acaacd8b">
              Unsplash source image
            </a>
            . The legacy asset filename says Lisbon; the visible caption
            correctly identifies Porto.
          </li>
          <li>
            Madrid, Metropolis building and Gran Via:{" "}
            <a href="https://images.unsplash.com/photo-1539037116277-4db20889f2d4">
              Unsplash source image
            </a>
            . The legacy asset filename says Barcelona; the visible caption
            correctly identifies Madrid.
          </li>
          <li>
            Amsterdam canals:{" "}
            <a href="https://images.unsplash.com/photo-1534351590666-13e3e96b5017">
              Unsplash source image
            </a>
            . Season is not asserted. These three photographs are used under the{" "}
            <a href="https://unsplash.com/license">Unsplash licence</a>; cropped
            and colour-toned in the interface.
          </li>
          <li>
            Bergen panorama at night: TomasEE,{" "}
            <a href="https://commons.wikimedia.org/wiki/File:Bergen_panorama_at_night_-_panoramio_(1).jpg">
              Wikimedia Commons
            </a>
            ,{" "}
            <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>
            . Cropped and colour-toned.
          </li>
        </ul>
        <h2>Map</h2>
        <p>
          <a href="https://www.naturalearthdata.com/about/terms-of-use/">
            Natural Earth, public domain
          </a>
          : 1:110m Admin 0 country polygons, sourced from the{" "}
          <a href="https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_admin_0_countries.geojson">
            Natural Earth vector repository
          </a>
          . Generalised boundaries projected with D3. Route connectors are
          illustrative, not navigational. Small countries can be hard to
          distinguish at this scale; the numbered HTML stop list is the
          accessible reference.
        </p>
        <h2>Destination references</h2>
        <ul>
          <li>
            <a href="https://www.visitportugal.com/en">Visit Portugal</a> and{" "}
            <a href="https://www.cp.pt/">CP railways</a>: destination
            inspiration and train planning. The proposed 2 November rail leg is
            not yet booked or timetable-verified.
          </li>
          <li>
            <a href="https://www.spain.info/en/getting-around/">
              Spain tourism: getting around
            </a>
            . Specific rail fares and attraction opening times remain to be
            checked.
          </li>
          <li>
            <a href="https://www.iamsterdam.com/en/explore/autumn-in-amsterdam">
              I amsterdam: autumn
            </a>
            ,{" "}
            <a href="https://www.discover-utrecht.com/location/castle-de-haar-1/">
              Discover Utrecht: De Haar Castle
            </a>
            ,{" "}
            <a href="https://www.eurostar.com/us-en/train/amsterdam-to-london">
              Eurostar: Amsterdam to London
            </a>
            .
          </li>
          <li>
            <a href="https://www.visitnorway.com/plan-your-trip/seasons-climate/autumn/">
              Visit Norway: autumn
            </a>
            . Oslo and Bergen are not presented as an aurora itinerary.
          </li>
        </ul>
        <h2>Privacy & decisions</h2>
        <p>
          V2 does not request names, passport details or payments. Selection
          links contain only the chosen ending, routing and language. Downloaded
          plans remain on your device. External booking and destination links
          have their own privacy policies. Hosting access logs may be processed
          by Vercel. Only the Vienna concert on 21 October and Berlin concert on
          5 November were reported booked; all other arrangements remain
          provisional. Replacing Germany requires the family&apos;s explicit
          decision about Berlin.
        </p>
      </div>
    </main>
  );
}
