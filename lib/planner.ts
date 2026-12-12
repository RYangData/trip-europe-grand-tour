import { flights, flightLink } from "./autumn";
import { w, type Words } from "./journey";
import { normalizeBookings, seedBookings, type Booking } from "./bookings";
import { validateJournals, type DayJournals } from "./day-journal";

export const START = "2026-10-10";
export const END = "2026-11-15";
export const CONCERT = "2026-10-21";
export const STORAGE_KEY = "grand-tour:planner:v1";
export const MAX_WORKSPACE_BYTES = 10000000;
export type Status = "draft" | "agreed" | "booked";
export type Stop = {
  id: string;
  city: string;
  start: string;
  nights: number;
  status: Status;
  notes: string;
};
export type Decision = {
  id: string;
  title: Words;
  options: Words[];
  choice: number | null;
  agreed: boolean;
  notes: string;
};
export type Quote = {
  id: string;
  from: string;
  to: string;
  date: string;
  price: number;
  currency: "GBP" | "EUR" | "HUF";
  checkedAt: string;
  number: string;
  source: "research" | "manual";
  notes: string;
};
export type Plan = {
  id: string;
  name: string;
  stops: Stop[];
  decisions: Decision[];
  quotes: Quote[];
  bookings?: Booking[];
  journals?: DayJournals;
};
export type Workspace = { version: 1; activeId: string; plans: Plan[] };
export type City = {
  name: Words;
  country: string;
  point: [number, number];
  airports: string[];
  colour: string;
  ideas: Words;
};
const city = (
  en: string,
  zh: string,
  country: string,
  point: [number, number],
  airports: string[],
  colour: string,
  ideas: Words,
): City => ({ name: w(en, zh), country, point, airports, colour, ideas });
export const cities: Record<string, City> = {
  london: city(
    "London",
    "伦敦",
    "GBR",
    [-0.128, 51.507],
    ["STN", "LHR", "LGW", "LTN"],
    "#786347",
    w(
      "Family time, laundry and a buffer before Melbourne. Arrival airport and arrival city still need confirming.",
      "探亲、洗衣，为墨尔本航班留出缓冲。抵达机场与城市仍需确认。",
    ),
  ),
  florence: city(
    "Florence",
    "佛罗伦萨",
    "ITA",
    [11.256, 43.77],
    ["FLR", "PSA"],
    "#9b523c",
    w(
      "Uffizi, Duomo and a gentle first afternoon. Reserve timed entries.",
      "乌菲齐美术馆、大教堂和悠闲午后。需预约门票。",
    ),
  ),
  milan: city(
    "Milan",
    "米兰",
    "ITA",
    [9.19, 45.464],
    ["MXP", "BGY"],
    "#92553e",
    w(
      "Duomo rooftop, Galleria and the gateway to Tirano and the Bernina railway.",
      "大教堂屋顶、购物长廊，以及通往蒂拉诺和伯尔尼纳铁路的起点。",
    ),
  ),
  stmoritz: city(
    "St. Moritz",
    "圣莫里茨",
    "CHE",
    [9.839, 46.49],
    ["ZRH"],
    "#4c6a60",
    w(
      "Bernina scenery and Albula railway. Zurich airport is distant: allow a substantial ground transfer.",
      "伯尔尼纳风景与阿尔布拉铁路。苏黎世机场较远，需预留地面交通时间。",
    ),
  ),
  lucerne: city(
    "Lucerne",
    "卢塞恩",
    "CHE",
    [8.309, 47.05],
    ["ZRH"],
    "#4c6a60",
    w(
      "Chapel Bridge and lakeside walks. Zurich is the airport gateway, not a Lucerne city airport.",
      "卡佩尔桥与湖畔散步。苏黎世是航空门户，并非卢塞恩市内机场。",
    ),
  ),
  prague: city(
    "Prague",
    "布拉格",
    "CZE",
    [14.438, 50.075],
    ["PRG"],
    "#8d6249",
    w(
      "Charles Bridge, Old Town or the castle district. A full day is better than a rushed stop.",
      "查理大桥、老城或城堡区。至少留一个完整游览日。",
    ),
  ),
  vienna: city(
    "Vienna",
    "维也纳",
    "AUT",
    [16.373, 48.208],
    ["VIE"],
    "#713d4e",
    w(
      "The 21 October concert is fixed. Aim to arrive the day before; palaces and coffee houses around it.",
      "10月21日音乐会固定，建议前一天到达，再安排宫殿与咖啡馆。",
    ),
  ),
  budapest: city(
    "Budapest",
    "布达佩斯",
    "HUN",
    [19.04, 47.498],
    ["BUD"],
    "#95733d",
    w(
      "Buda Castle, Fisherman’s Bastion, thermal baths and river evenings.",
      "布达城堡、渔人堡、温泉与河畔夜景。",
    ),
  ),
  tromso: city(
    "Tromsø",
    "特罗姆瑟",
    "NOR",
    [18.955, 69.65],
    ["TOS"],
    "#3d656b",
    w(
      "Allow several nights for aurora chances. Cloud and weather matter; mid-October whale tours are not assumed.",
      "留多晚等待极光，云量与天气很重要；不默认十月中旬有观鲸活动。",
    ),
  ),
  lofoten: city(
    "Lofoten",
    "罗弗敦",
    "NOR",
    [14.568, 68.234],
    ["SVJ", "LKN", "EVE"],
    "#3d656b",
    w(
      "Fishing villages and coastal scenery. EVE needs a long ground transfer; SVJ/LKN are local airports. Treat the move from Tromsø as a travel day.",
      "渔村与海岸风景。EVE 需较长地面接驳，SVJ/LKN 为当地机场。从特罗姆瑟转移需按交通日安排。",
    ),
  ),
  oslo: city(
    "Oslo",
    "奥斯陆",
    "NOR",
    [10.752, 59.914],
    ["OSL", "TRF"],
    "#3d656b",
    w(
      "Museums and waterfront architecture. Torp (TRF) is not Oslo Gardermoen (OSL).",
      "博物馆与海滨建筑。托普 TRF 并非奥斯陆 OSL 机场。",
    ),
  ),
  bergen: city(
    "Bergen",
    "卑尔根",
    "NOR",
    [5.322, 60.392],
    ["BGO"],
    "#3d656b",
    w(
      "Bryggen, galleries and a clear-weather viewpoint. Rain plans help.",
      "布吕根、画廊和晴天观景台，准备雨天方案。",
    ),
  ),
  lisbon: city(
    "Lisbon",
    "里斯本",
    "PRT",
    [-9.139, 38.722],
    ["LIS"],
    "#a16140",
    w(
      "Belém, tiled streets and riverside afternoons. Choose a lift-accessible hotel; the city is hilly.",
      "贝伦、瓷砖街道和河畔午后。城市多坡，建议有电梯的酒店。",
    ),
  ),
  porto: city(
    "Porto",
    "波尔图",
    "PRT",
    [-8.629, 41.157],
    ["OPO"],
    "#a16140",
    w(
      "Ribeira, a port cellar and slow meals. Train from Lisbon; check the timetable.",
      "里贝拉、葡萄酒窖与悠闲用餐。可从里斯本乘火车，需核实时刻。",
    ),
  ),
  madrid: city(
    "Madrid",
    "马德里",
    "ESP",
    [-3.704, 40.417],
    ["MAD"],
    "#a16c35",
    w(
      "Retiro autumn walks, the Prado and Royal Palace. One main sight per day.",
      "秋日丽池公园、普拉多与王宫，每天一个主要景点。",
    ),
  ),
  barcelona: city(
    "Barcelona",
    "巴塞罗那",
    "ESP",
    [2.173, 41.385],
    ["BCN", "GRO", "REU"],
    "#a16c35",
    w(
      "Sagrada Família, Gothic Quarter and the waterfront. BCN is the city airport; GRO/REU mean longer transfers.",
      "圣家堂、哥特区与海边。BCN 为城市机场，GRO/REU 需更长接驳。",
    ),
  ),
  valencia: city(
    "Valencia",
    "瓦伦西亚",
    "ESP",
    [-0.376, 39.47],
    ["VLC", "CDT"],
    "#a16c35",
    w(
      "Turia gardens, architecture and paella. Castellón (CDT) is not Valencia Airport (VLC).",
      "图里亚花园、建筑与海鲜饭。CDT 并非瓦伦西亚 VLC 机场。",
    ),
  ),
  amsterdam: city(
    "Amsterdam",
    "阿姆斯特丹",
    "NLD",
    [4.904, 52.368],
    ["AMS", "EIN"],
    "#66704a",
    w(
      "Canals, apple pie, a covered boat and one art museum. Eindhoven is distant; consider Eurostar from London.",
      "运河、苹果派、有顶游船与一座美术馆。埃因霍温较远，可考虑伦敦欧洲之星。",
    ),
  ),
  utrecht: city(
    "Utrecht",
    "乌得勒支",
    "NLD",
    [5.121, 52.09],
    ["AMS", "EIN"],
    "#66704a",
    w(
      "Oudegracht cafés, De Haar Castle OR Amelisweerd woods and pancakes. Mid-November foliage is not guaranteed.",
      "老运河咖啡馆、德哈尔城堡，或森林散步与荷兰煎饼。十一月中旬不保证秋叶满树。",
    ),
  ),
  berlin: city(
    "Berlin",
    "柏林",
    "DEU",
    [13.405, 52.52],
    ["BER"],
    "#626275",
    w(
      "The earlier 5 November concert was reported booked. Discuss keeping it before abandoning this stop; no tickets have been cancelled.",
      "此前11月5日音乐会已订。放弃柏林前需确认取舍，未取消任何票。",
    ),
  ),
  munich: city(
    "Munich",
    "慕尼黑",
    "DEU",
    [11.582, 48.135],
    ["MUC", "FMM"],
    "#626275",
    w(
      "Palaces, Marienplatz and Bavarian food. Memmingen (FMM) requires a long transfer.",
      "宫殿、玛利亚广场与巴伐利亚美食。FMM 需较长接驳。",
    ),
  ),
};
export function addDays(date: string, days: number) {
  const d = new Date(date + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
export const dateSpan = (start: string, end: string) =>
  Math.round(
    (Date.parse(end + "T12:00:00Z") - Date.parse(start + "T12:00:00Z")) /
      86400000,
  );
export const validDate = (date: unknown): date is string =>
  typeof date === "string" &&
  /^2026-\d{2}-\d{2}$/.test(date) &&
  !Number.isNaN(Date.parse(date + "T12:00:00Z")) &&
  new Date(date + "T12:00:00Z").toISOString().slice(0, 10) === date;
export const endDate = (s: Stop) => addDays(s.start, s.nights);
export const occupies = (s: Stop, date: string) =>
  s.start <= date && endDate(s) > date;
export const sorted = (stops: Stop[]) =>
  [...stops].sort(
    (a, b) => a.start.localeCompare(b.start) || a.id.localeCompare(b.id),
  );
export const dates = Array.from({ length: dateSpan(START, END) + 1 }, (_, i) =>
  addDays(START, i),
);
export function newId() {
  return globalThis.crypto.randomUUID();
}
export const makeStop = (
  id: string,
  city: string,
  start: string,
  nights: number,
  notes = "",
): Stop => ({ id, city, start, nights, status: "draft", notes });
const decision = (
  id: string,
  title: Words,
  options: Words[],
  notes = "",
): Decision => ({ id, title, options, notes, choice: null, agreed: false });
export function initialWorkspace(): Workspace {
  const stops = [
    makeStop(
      "arrival",
      "london",
      START,
      2,
      "Provisional arrival city: confirm airport and arrival time. / 抵达城市暂定，需核对机场与时间。",
    ),
    makeStop("florence", "florence", "2026-10-12", 2),
    makeStop("milan", "milan", "2026-10-14", 2),
    makeStop("stmoritz", "stmoritz", "2026-10-16", 1),
    makeStop("lucerne", "lucerne", "2026-10-17", 1),
    makeStop("prague", "prague", "2026-10-18", 2),
    makeStop("vienna", "vienna", "2026-10-20", 4),
    makeStop("budapest", "budapest", "2026-10-24", 4),
    makeStop("london-hub", "london", "2026-10-28", 1),
    makeStop("lisbon", "lisbon", "2026-10-29", 4),
    makeStop("porto", "porto", "2026-11-02", 4),
    makeStop("family", "london", "2026-11-06", 2),
    makeStop("amsterdam", "amsterdam", "2026-11-08", 3),
    makeStop("utrecht", "utrecht", "2026-11-11", 2),
    makeStop("buffer", "london", "2026-11-13", 2),
  ];
  return {
    version: 1,
    activeId: "working",
    plans: [
      {
        id: "working",
        name: "Our working draft",
        bookings: seedBookings(),
        journals: {},
        stops,
        decisions: [
          decision(
            "arrival",
            w("Where do we land on 10 October?", "10月10日在哪里抵达？"),
            [w("London", "伦敦"), w("Italy", "意大利"), w("Norway", "挪威")],
          ),
          decision(
            "opening",
            w(
              "Italy & the Alps, or Arctic Norway?",
              "意大利与阿尔卑斯，还是北极挪威？",
            ),
            [
              w("Italy + Switzerland", "意大利 + 瑞士"),
              w("Tromsø + Lofoten", "特罗姆瑟 + 罗弗敦"),
              w("Tromsø only; leave breathing room", "仅特罗姆瑟，多留空闲"),
            ],
          ),
          decision(
            "berlin",
            w(
              "What about the booked Berlin concert?",
              "已订的柏林音乐会怎么办？",
            ),
            [
              w("Keep 5 November in Berlin", "保留11月5日柏林"),
              w(
                "Discuss an alternative; ticket unresolved",
                "讨论其他路线，票务未处理",
              ),
            ],
            "Earlier reported booked. Latest brief fixes Vienna only. Confirm this explicitly; choosing an option does not cancel a ticket. / 此前已订，最新要求仅固定维也纳。需明确确认，选择选项不会取消票。",
          ),
          decision("iberia", w("Portugal or Spain?", "葡萄牙还是西班牙？"), [
            w("Lisbon + Porto", "里斯本 + 波尔图"),
            w("Madrid + Barcelona", "马德里 + 巴塞罗那"),
            w("Valencia + Madrid", "瓦伦西亚 + 马德里"),
          ]),
          decision(
            "hub",
            w(
              "Is London a family visit or a detour?",
              "伦敦是探亲，还是绕路？",
            ),
            [
              w("Stay with family via London", "经伦敦探亲"),
              w("Fly direct from Budapest", "从布达佩斯直飞"),
            ],
          ),
          decision(
            "finish",
            w("A Dutch autumn before Melbourne?", "回墨尔本前，去荷兰赏秋？"),
            [
              w(
                "Amsterdam + Utrecht, 8–13 November",
                "11月8–13日阿姆斯特丹 + 乌得勒支",
              ),
              w("Stay in London and rest", "留在伦敦休息"),
            ],
          ),
        ],
        quotes: Object.entries(flights).map(([id, f]) => ({
          id,
          from: f.from,
          to: f.to,
          date: f.date,
          price: f.price,
          currency: f.currency,
          checkedAt: "2026-09-10T10:50:00Z",
          number: f.number,
          source: "research",
          notes:
            "Historical research snapshot, not live or held. / 历史查询快照，非实时，未锁票。",
        })),
      },
    ],
  };
}
export type Alternative = {
  id: string;
  title: Words;
  subtitle: Words;
  image: string;
  alt: Words;
  start: string;
  end: string;
  stops: { city: string; nights: number }[];
  tradeoff: Words;
};
export const alternatives: Alternative[] = [
  {
    id: "italy",
    title: w("The Italian overture", "意大利序曲"),
    subtitle: w("Florence · Milan · Swiss rail", "佛罗伦萨 · 米兰 · 瑞士铁路"),
    image: "florence",
    alt: w("Florence Cathedral", "佛罗伦萨大教堂"),
    start: "2026-10-12",
    end: "2026-10-18",
    stops: [
      { city: "florence", nights: 2 },
      { city: "milan", nights: 2 },
      { city: "stmoritz", nights: 1 },
      { city: "lucerne", nights: 1 },
    ],
    tradeoff: w(
      "Six nights, four bases. Swiss rail is scenic, but the short Swiss section is travel-heavy. Zurich–Prague connection still needs checking.",
      "六晚四个落脚点。瑞士铁路风景美，但交通密集。苏黎世至布拉格衔接仍需核实。",
    ),
  },
  {
    id: "arctic",
    title: w("The Arctic opening", "北极开篇"),
    subtitle: w("Tromsø · Lofoten", "特罗姆瑟 · 罗弗敦"),
    image: "monet-autumn",
    alt: w(
      "Monet autumn painting, a mood image rather than a Norwegian landscape",
      "莫奈秋景画，意境图，并非挪威风景",
    ),
    start: "2026-10-12",
    end: "2026-10-18",
    stops: [
      { city: "tromso", nights: 3 },
      { city: "lofoten", nights: 3 },
    ],
    tradeoff: w(
      "Replaces Italy AND the Swiss section. Allow a travel day between bases. Aurora is not guaranteed; onward flights to Prague are unverified.",
      "替换意大利及瑞士。两地之间留交通日。极光无保证，后续至布拉格航班未核实。",
    ),
  },
  {
    id: "portugal",
    title: w("Portugal, slowly", "慢游葡萄牙"),
    subtitle: w("Lisbon · Porto", "里斯本 · 波尔图"),
    image: "lisbon",
    alt: w("Porto Ribeira waterfront", "波尔图里贝拉河畔"),
    start: "2026-10-29",
    end: "2026-11-06",
    stops: [
      { city: "lisbon", nights: 4 },
      { city: "porto", nights: 4 },
    ],
    tradeoff: w(
      "Two bases, one intercity train. Both cities are hilly. This version conflicts with Berlin on 5 November.",
      "两地之间乘一次火车。两城多坡，此方案与11月5日柏林音乐会冲突。",
    ),
  },
  {
    id: "spain",
    title: w("An Iberian golden hour", "伊比利亚金色时光"),
    subtitle: w("Madrid · Barcelona", "马德里 · 巴塞罗那"),
    image: "barcelona",
    alt: w("Madrid Gran Via at sunset", "日落中的马德里格兰大道"),
    start: "2026-10-29",
    end: "2026-11-06",
    stops: [
      { city: "madrid", nights: 4 },
      { city: "barcelona", nights: 4 },
    ],
    tradeoff: w(
      "Art, parks and architecture, with one high-speed train. Specific rail times are unverified. Also conflicts with Berlin on 5 November.",
      "艺术、公园与建筑，一次高铁连接。火车时刻未核实，同样与11月5日柏林冲突。",
    ),
  },
  {
    id: "dutch",
    title: w("Canals before goodbye", "告别前的运河之旅"),
    subtitle: w("Amsterdam · Utrecht", "阿姆斯特丹 · 乌得勒支"),
    image: "amsterdam-autumn",
    alt: w("Amsterdam canal houses", "阿姆斯特丹运河房屋"),
    start: "2026-11-08",
    end: "2026-11-13",
    stops: [
      { city: "amsterdam", nights: 3 },
      { city: "utrecht", nights: 2 },
    ],
    tradeoff: w(
      "Return to London on the 13th for a buffer. Autumn leaves may have fallen; plan cosy cafes and museum options. Check Eurostar and UK/Schengen re-entry.",
      "13日回伦敦留缓冲。秋叶可能已落，准备咖啡馆与博物馆方案。核对欧洲之星及英国/申根再次入境。",
    ),
  },
  {
    id: "rest",
    title: w("Room to come home", "留时间回家"),
    subtitle: w("London · family · no extra flight", "伦敦 · 家人 · 少坐飞机"),
    image: "monet-autumn",
    alt: w("Monet autumn painting", "莫奈秋景画"),
    start: "2026-11-08",
    end: "2026-11-13",
    stops: [{ city: "london", nights: 5 }],
    tradeoff: w(
      "Fewer transfers and more family time. Leaves the Netherlands for another trip.",
      "减少交通，增加探亲时间。荷兰留给下次旅行。",
    ),
  },
];
export function applyAlternative(plan: Plan, alt: Alternative): Plan {
  const affected = plan.stops.filter(
    (s) => s.start < alt.end && endDate(s) > alt.start,
  );
  if (affected.some((s) => s.status !== "draft"))
    throw Error("Unlock agreed or booked stops in this date window first.");
  if (affected.some((s) => s.start < alt.start || endDate(s) > alt.end))
    throw Error(
      "A stop crosses the replacement window. Adjust its dates first; no stop has been truncated.",
    );
  let start = alt.start;
  const stops = alt.stops.map((s) => {
    const result = makeStop(newId(), s.city, start, s.nights);
    start = addDays(start, s.nights);
    return result;
  });
  return {
    ...plan,
    stops: [...plan.stops.filter((s) => !affected.includes(s)), ...stops],
  };
}
export function updateStop(plan: Plan, next: Stop): Plan {
  const before = plan.stops.find((s) => s.id === next.id);
  if (!before && plan.stops.length >= 80)
    throw Error("Keep up to 80 stays per scenario.");
  if (
    before &&
    before.status !== "draft" &&
    (before.city !== next.city ||
      before.start !== next.start ||
      before.nights !== next.nights)
  )
    throw Error("Unlock this stop before changing its city or dates.");
  if (
    !Object.hasOwn(cities, next.city) ||
    !validDate(next.start) ||
    next.start < START ||
    !Number.isInteger(next.nights) ||
    next.nights < 1 ||
    next.nights > 36 ||
    endDate(next) > END
  )
    throw Error(
      "Choose a valid city and overnight dates within 10 October–15 November.",
    );
  return {
    ...plan,
    stops: before
      ? plan.stops.map((s) => (s.id === next.id ? next : s))
      : [...plan.stops, next],
  };
}
export type Issue = { level: "error" | "note"; text: Words };
export function review(plan: Plan): {
  issues: Issue[];
  gaps: string[];
  overlaps: string[];
  covered: number;
} {
  const nights = dates.slice(0, -1),
    gaps = nights.filter((d) => !plan.stops.some((s) => occupies(s, d))),
    overlaps = nights.filter(
      (d) => plan.stops.filter((s) => occupies(s, d)).length > 1,
    );
  const issues: Issue[] = [];
  if (gaps.length)
    issues.push({
      level: "note",
      text: w(
        `${gaps.length} unplanned nights. These are breathing room, not hotel bookings.`,
        `${gaps.length}晚尚未安排，是留白，并非酒店预订。`,
      ),
    });
  if (overlaps.length)
    issues.push({
      level: "error",
      text: w(
        `${overlaps.length} nights have overlapping stops. Resolve before booking.`,
        `${overlaps.length}晚存在地点重叠，预订前需处理。`,
      ),
    });
  if (!plan.stops.some((s) => s.city === "vienna" && occupies(s, CONCERT)))
    issues.push({
      level: "error",
      text: w(
        "The plan does not place you in Vienna on the concert night, 21 October.",
        "计划未安排10月21日音乐会当晚住在维也纳。",
      ),
    });
  else if (
    !plan.stops.some((s) => s.city === "vienna" && occupies(s, "2026-10-20"))
  )
    issues.push({
      level: "note",
      text: w(
        "Arriving in Vienna on concert day is risky. Consider 20 October.",
        "音乐会当天才到维也纳有风险，建议20日到达。",
      ),
    });
  if (
    !["2026-11-13", "2026-11-14"].every((d) =>
      plan.stops.some((s) => s.city === "london" && occupies(s, d)),
    )
  )
    issues.push({
      level: "error",
      text: w(
        "Protect the Melbourne flight: plan to be back in London by 13 November, with the 14th free.",
        "保护墨尔本航班：建议11月13日回到伦敦，14日留作缓冲。",
      ),
    });
  const berlin = plan.decisions.find((d) => d.id === "berlin");
  if (
    berlin?.choice === 0 &&
    !plan.stops.some((s) => s.city === "berlin" && occupies(s, "2026-11-05"))
  )
    issues.push({
      level: "error",
      text: w(
        "You chose to keep Berlin on 5 November, but the route is elsewhere.",
        "已选择保留11月5日柏林音乐会，但路线在其他地方。",
      ),
    });
  if (berlin?.choice === null || !berlin?.agreed)
    issues.push({
      level: "note",
      text: w(
        "Resolve the earlier Berlin concert booking as a family. Nothing is cancelled here.",
        "全家需确认此前柏林音乐会的取舍，此处不取消任何预订。",
      ),
    });
  const ordered = sorted(plan.stops);
  if (
    ordered.some(
      (s, i) => i > 0 && s.city !== ordered[i - 1].city && s.nights === 1,
    )
  )
    issues.push({
      level: "note",
      text: w(
        "Some one-night stops mean frequent packing. Check the actual travel times; the planner does not validate connections.",
        "部分一晚停留意味着频繁收拾行李。需核对实际交通，本规划器不验证衔接。",
      ),
    });
  return { issues, gaps, overlaps, covered: nights.length - gaps.length };
}
export function ryanairSearch(from: string, to: string, date: string) {
  if (
    !/^[A-Z]{3}$/.test(from) ||
    !/^[A-Z]{3}$/.test(to) ||
    from === to ||
    !validDate(date) ||
    date < START ||
    date > END
  )
    return null;
  return flightLink({ from, to, date });
}
export function parseWorkspace(text: string): Workspace {
  if (text.length > MAX_WORKSPACE_BYTES)
    throw Error("This file is too large. Choose a planner export under 10 MB.");
  const value = JSON.parse(text) as Workspace;
  if (
    value?.version !== 1 ||
    !Array.isArray(value.plans) ||
    !value.plans.length ||
    value.plans.length > 12 ||
    typeof value.activeId !== "string"
  )
    throw Error("This is not a supported planner file.");
  const statuses = ["draft", "agreed", "booked"];
  const planIds = new Set<string>();
  const str = (v: unknown, max: number) =>
    typeof v === "string" && v.length <= max;
  const words = (v: unknown) =>
    Array.isArray(v) && v.length === 2 && v.every((x) => str(x, 500));
  for (const p of value.plans) {
    if (
      !str(p.id, 100) ||
      planIds.has(p.id) ||
      !str(p.name, 80) ||
      !Array.isArray(p.stops) ||
      p.stops.length > 80 ||
      !Array.isArray(p.decisions) ||
      p.decisions.length > 30 ||
      !Array.isArray(p.quotes) ||
      p.quotes.length > 100
    )
      throw Error("Invalid plan data.");
    planIds.add(p.id);
    p.bookings = normalizeBookings(p.bookings);
    p.journals = validateJournals(p.journals);
    const stopIds = new Set<string>();
    for (const s of p.stops) {
      if (
        !str(s.id, 100) ||
        stopIds.has(s.id) ||
        !statuses.includes(s.status) ||
        !str(s.notes, 5000)
      )
        throw Error("Invalid stop data.");
      stopIds.add(s.id);
      updateStop({ ...p, stops: [] }, s);
    }
    const decisionIds = new Set<string>();
    for (const d of p.decisions) {
      if (
        !str(d.id, 100) ||
        decisionIds.has(d.id) ||
        !words(d.title) ||
        !Array.isArray(d.options) ||
        d.options.length < 1 ||
        d.options.length > 10 ||
        !d.options.every(words) ||
        !(
          d.choice === null ||
          (Number.isInteger(d.choice) &&
            d.choice >= 0 &&
            d.choice < d.options.length)
        ) ||
        typeof d.agreed !== "boolean" ||
        (d.agreed && d.choice === null) ||
        !str(d.notes, 5000)
      )
        throw Error("Invalid decision data.");
      decisionIds.add(d.id);
    }
    const quoteIds = new Set<string>();
    for (const q of p.quotes) {
      if (
        !str(q.id, 100) ||
        quoteIds.has(q.id) ||
        !ryanairSearch(q.from, q.to, q.date) ||
        !Number.isFinite(q.price) ||
        q.price <= 0 ||
        q.price > 10000000 ||
        !["GBP", "EUR", "HUF"].includes(q.currency) ||
        !str(q.number, 80) ||
        !str(q.notes, 2000) ||
        !["manual", "research"].includes(q.source) ||
        !str(q.checkedAt, 40) ||
        Number.isNaN(Date.parse(q.checkedAt))
      )
        throw Error("Invalid fare data.");
      quoteIds.add(q.id);
    }
  }
  if (!planIds.has(value.activeId))
    throw Error("The selected plan is missing.");
  return value;
}
