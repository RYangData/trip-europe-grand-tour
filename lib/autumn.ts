import { w, type Words } from "./journey";

export type Ending = "portugal" | "spain" | "netherlands" | "norway";
export type Stop = {
  city: Words;
  dates: string;
  nights: number;
  note: Words;
  point: [number, number];
  country: string;
};
const stop = (
  en: string,
  zh: string,
  dates: string,
  nights: number,
  note: Words,
  point: [number, number],
  country: string,
): Stop => ({ city: w(en, zh), dates, nights, note, point, country });
export const core: Stop[] = [
  stop(
    "Florence",
    "佛罗伦萨",
    "12-13 Oct",
    2,
    w(
      "Arrive and settle in. Keep the Uffizi and Duomo for the next day; reserve timed entries. Palazzo Oliveto is the proposed hotel, not a confirmed booking.",
      "抵达后休息，次日参观乌菲齐美术馆和大教堂；需预约。Palazzo Oliveto 是拟选酒店，尚未确认。",
    ),
    [11.2558, 43.7696],
    "ITA",
  ),
  stop(
    "Milan",
    "米兰",
    "14-15 Oct",
    2,
    w(
      "High-speed train from Florence. Duomo rooftop, the Galleria and a leisurely castle or cafe afternoon.",
      "从佛罗伦萨乘高铁。大教堂屋顶、埃马努埃莱二世长廊，再选城堡或咖啡馆度过悠闲午后。",
    ),
    [9.19, 45.464],
    "ITA",
  ),
  stop(
    "St. Moritz",
    "圣莫里茨",
    "16 Oct",
    1,
    w(
      "Milan to Tirano, then the Bernina route. Check connections and panoramic-seat reservations before booking.",
      "米兰经蒂拉诺乘伯尔尼纳线路；预订前核对衔接与景观车厢座位。",
    ),
    [9.839, 46.49],
    "CHE",
  ),
  stop(
    "Lucerne via Chur",
    "经库尔到卢塞恩",
    "17 Oct",
    1,
    w(
      "Albula line over the Landwasser Viaduct, change at Chur and continue to Lucerne. This is a travel day, not a mountain-excursion day.",
      "沿阿尔布拉线经过兰德瓦瑟高架桥，在库尔换车前往卢塞恩。这天以交通为主，不安排登山。",
    ),
    [8.309, 47.05],
    "CHE",
  ),
  stop(
    "Prague",
    "布拉格",
    "18-19 Oct",
    2,
    w(
      "Proposed transfer via Zurich airport and a flight to Prague: schedule not verified. One full day for Charles Bridge and Old Town, or the castle district.",
      "拟经苏黎世机场飞布拉格，航班尚未核实。一个完整游览日选择查理大桥与老城，或城堡区。",
    ),
    [14.438, 50.075],
    "CZE",
  ),
  stop(
    "Vienna",
    "维也纳",
    "20-23 Oct",
    4,
    w(
      "Train from Prague on 20 October. Concert on 21 October is booked. Leave that afternoon free; fit palaces and coffee houses around it.",
      "10月20日从布拉格乘火车抵达。21日音乐会已订，当天下午留白，其余时间安排宫殿与咖啡馆。",
    ),
    [16.373, 48.208],
    "AUT",
  ),
  stop(
    "Budapest",
    "布达佩斯",
    "24-27 Oct",
    4,
    w(
      "Train from Vienna. Fisherman's Bastion, Buda Castle, Matthias Church, thermal baths and Danube evenings, with room to rest.",
      "从维也纳乘火车抵达。渔人堡、布达城堡、马加什教堂、温泉与多瑙河夜景，留足休息时间。",
    ),
    [19.04, 47.498],
    "HUN",
  ),
];
export const london = stop(
  "London stopover",
  "伦敦中停",
  "28 Oct",
  1,
  w(
    "Fly to Stansted, collect bags and enter the UK. Stay overnight before the next separate ticket. Airport hotel or family stay: add the actual cost.",
    "飞抵斯坦斯特德，取行李并入境英国。次日另票出发。机场酒店或住家人处，按实际情况计入费用。",
  ),
  [0.235, 51.885],
  "GBR",
);
export const endings: Record<
  Ending,
  {
    title: Words;
    subtitle: Words;
    image: string;
    alt: Words;
    badge: Words;
    stops: Stop[];
    activities: Words[];
    caution: Words;
    source: string;
  }
> = {
  portugal: {
    title: w("Portugal, slowly", "慢游葡萄牙"),
    subtitle: w("Lisbon + Porto", "里斯本 + 波尔图"),
    image: "lisbon",
    alt: w(
      "Porto's colourful Ribeira waterfront beside the Douro",
      "波尔图杜罗河畔色彩缤纷的里贝拉街区",
    ),
    badge: w("Our pick for a gentle finish", "推荐：悠闲收尾"),
    stops: [
      stop(
        "Lisbon",
        "里斯本",
        "29 Oct-1 Nov",
        4,
        w(
          "Four nights for tiled facades, Belem, riverside promenades and unhurried meals. Choose a hotel with lift access and avoid a steep uphill walk with luggage.",
          "四晚欣赏瓷砖建筑、贝伦区与河畔，悠闲用餐。优先选择有电梯、无需拖行李爬坡的酒店。",
        ),
        [-9.139, 38.722],
        "PRT",
      ),
      stop(
        "Porto",
        "波尔图",
        "2-5 Nov",
        4,
        w(
          "Train north on 2 November. Ribeira, a Gaia cellar visit, cafes and a flexible river day. Fly to London on 6 November.",
          "11月2日乘火车北上。里贝拉街区、盖亚酒窖、咖啡馆与灵活的河畔时光。6日飞伦敦。",
        ),
        [-8.629, 41.157],
        "PRT",
      ),
    ],
    activities: [
      w(
        "Lisbon: Belem and an easy waterfront afternoon",
        "里斯本：贝伦区与轻松的河畔午后",
      ),
      w(
        "Optional Sintra day, only if everyone feels fresh",
        "可选辛特拉一日游，以体力充足为前提",
      ),
      w(
        "Porto: tiled churches, Ribeira and a port cellar",
        "波尔图：瓷砖教堂、里贝拉与葡萄酒窖",
      ),
      w(
        "Rain plan: museums, long lunches and coffee houses",
        "雨天方案：博物馆、悠闲午餐与咖啡馆",
      ),
    ],
    caution: w(
      "Both cities are hilly. Use taxis for steep stretches. Autumn rain is possible; this is not a beach-weather promise. Check CP train times and reservations.",
      "两座城市都有坡道，陡坡可乘出租车。秋季可能下雨，并不保证海滩天气。核对 CP 火车时刻与订位。",
    ),
    source: "https://www.visitportugal.com/en",
  },
  spain: {
    title: w("An Iberian golden hour", "伊比利亚的金色时光"),
    subtitle: w("Madrid + Barcelona", "马德里 + 巴塞罗那"),
    image: "barcelona",
    alt: w(
      "Madrid's Metropolis building and Gran Via at sunset",
      "日落时分的马德里大都会大厦与格兰大道",
    ),
    badge: w("Best checked Spain direction", "西班牙优选顺序"),
    stops: [
      stop(
        "Madrid",
        "马德里",
        "29 Oct-1 Nov",
        4,
        w(
          "Retiro in autumn, the Prado, Royal Palace and tapas. A Toledo day is optional, not another hotel change.",
          "秋日丽池公园、普拉多博物馆、王宫与小吃。托莱多可选一日游，无需再换酒店。",
        ),
        [-3.704, 40.417],
        "ESP",
      ),
      stop(
        "Barcelona",
        "巴塞罗那",
        "2-5 Nov",
        4,
        w(
          "High-speed train on 2 November. Sagrada Familia, the Gothic Quarter and seafront walks. Fly from BCN, not Girona or Reus, on 6 November.",
          "11月2日乘高铁。圣家堂、哥特区与海边散步。6日从 BCN 机场飞伦敦，不是赫罗纳或雷乌斯。",
        ),
        [2.173, 41.385],
        "ESP",
      ),
    ],
    activities: [
      w(
        "Madrid: golden leaves in Retiro and the Prado",
        "马德里：丽池公园金色秋叶与普拉多",
      ),
      w(
        "A palace morning, a long tapas lunch",
        "上午逛王宫，午间慢享西班牙小吃",
      ),
      w(
        "Barcelona: reserve Sagrada Familia, keep the afternoon loose",
        "巴塞罗那：预约圣家堂，下午留白",
      ),
      w(
        "Valencia is an alternative arrival, not a compulsory third city",
        "瓦伦西亚是备选入口，不必硬加第三座城市",
      ),
    ],
    caution: w(
      "Adding Valencia to Madrid and Barcelona means three bases in eight nights. Prefer two. VLC is Valencia Airport; Castellon (CDT) is a different, more distant airport.",
      "八晚游瓦伦西亚、马德里与巴塞罗那需要三个落脚点，建议只选两座。VLC 是瓦伦西亚机场；卡斯特利翁 CDT 是更远的另一座机场。",
    ),
    source: "https://www.spain.info/en/getting-around/",
  },
  netherlands: {
    title: w("Canals in copper", "铜色运河之秋"),
    subtitle: w("Amsterdam + Utrecht", "阿姆斯特丹 + 乌得勒支"),
    image: "amsterdam-autumn",
    alt: w(
      "Amsterdam canal houses and tree-lined water",
      "阿姆斯特丹运河沿岸的房屋与树木",
    ),
    badge: w("The most autumnal alternative", "最有秋意的备选"),
    stops: [
      stop(
        "Amsterdam",
        "阿姆斯特丹",
        "29 Oct-1 Nov",
        4,
        w(
          "Jordaan canals, brown cafes, Vondelpark and the Rijksmuseum. Check flights from London separately; no fare quote for this option.",
          "约旦区运河、传统咖啡馆、冯德尔公园与国立博物馆。需另查伦敦航班，此方案未报价。",
        ),
        [4.904, 52.368],
        "NLD",
      ),
      stop(
        "Utrecht",
        "乌得勒支",
        "2-5 Nov",
        4,
        w(
          "Oudegracht, cosy wharf cafes and a De Haar Castle day. Return to London via Amsterdam on 6 November; check Eurostar availability.",
          "老运河、温馨的码头咖啡馆与德哈尔城堡一日游。6日经阿姆斯特丹回伦敦，需核实欧洲之星。",
        ),
        [5.121, 52.09],
        "NLD",
      ),
    ],
    activities: [
      w("Canal walks under changing leaves", "漫步秋叶掩映的运河"),
      w(
        "Rijksmuseum or Van Gogh Museum on wet days",
        "雨天去国立博物馆或梵高博物馆",
      ),
      w(
        "De Haar Castle gardens; check tickets and local transport",
        "德哈尔城堡花园；核对门票与当地交通",
      ),
      w(
        "Utrecht wharf cafes and a slower city rhythm",
        "乌得勒支码头咖啡馆与慢节奏生活",
      ),
    ],
    caution: w(
      "Shorter daylight and rain are part of the season. No spring tulip gardens promised. Travel fares and autumn opening hours need checking.",
      "日照缩短，也可能下雨。此时没有春季郁金香花园。需核对交通票价与秋季开放时间。",
    ),
    source: "https://www.iamsterdam.com/en/explore/autumn-in-amsterdam",
  },
  norway: {
    title: w("A northern interlude", "北欧间奏曲"),
    subtitle: w("Oslo + Bergen", "奥斯陆 + 卑尔根"),
    image: "bergen",
    alt: w("Bergen harbour and mountains at dusk", "暮色中的卑尔根港口与群山"),
    badge: w("Scenery first, weather flexible", "风景优先，随天气调整"),
    stops: [
      stop(
        "Oslo",
        "奥斯陆",
        "29 Oct-1 Nov",
        4,
        w(
          "Waterfront architecture, the National Museum and MUNCH. London flight is a proposal, not a verified fare.",
          "海滨建筑、国家博物馆与蒙克博物馆。伦敦航班仅为提议，未核实票价。",
        ),
        [10.752, 59.914],
        "NOR",
      ),
      stop(
        "Bergen",
        "卑尔根",
        "2-5 Nov",
        4,
        w(
          "A scenic rail day to Bergen, then Bryggen, galleries and a clear-weather viewpoint. Check a London flight for 6 November.",
          "用一天乘景观火车到卑尔根，再游布吕根、画廊，晴天上观景台。另查6日返伦敦航班。",
        ),
        [5.322, 60.392],
        "NOR",
      ),
    ],
    activities: [
      w(
        "Oslo: MUNCH and waterfront architecture",
        "奥斯陆：蒙克博物馆与海滨建筑",
      ),
      w(
        "A daylight railway journey through the mountains",
        "白天乘火车穿越群山",
      ),
      w(
        "Bergen: Bryggen and a warm cafe between showers",
        "卑尔根：布吕根与雨间的温暖咖啡馆",
      ),
      w(
        "Keep outdoor plans swappable with galleries",
        "户外计划可灵活替换为画廊",
      ),
    ],
    caution: w(
      "Our fourth choice for late October: colder, shorter days, mountain snow risk and a higher likely budget. Oslo and Bergen are not a reliable northern-lights itinerary.",
      "十月下旬排第四：更冷、白昼更短、山区可能下雪，预算也可能更高。奥斯陆与卑尔根并非可靠的极光路线。",
    ),
    source:
      "https://www.visitnorway.com/plan-your-trip/seasons-climate/autumn/",
  },
};
export type Flight = {
  from: string;
  to: string;
  date: string;
  number: string;
  time: string;
  currency: "HUF" | "GBP" | "EUR";
  price: number;
  cheaper?: { time: string; price: number };
};
export const flights: Record<string, Flight> = {
  london: {
    from: "BUD",
    to: "STN",
    date: "2026-10-28",
    number: "FR 2517",
    time: "16:05 - 17:40",
    currency: "HUF",
    price: 37663,
    cheaper: { time: "06:20 - 07:55", price: 31020 },
  },
  madrid: {
    from: "STN",
    to: "MAD",
    date: "2026-10-29",
    number: "FR 347",
    time: "13:05 - 16:35",
    currency: "GBP",
    price: 21.51,
    cheaper: { time: "16:35 - 20:05", price: 16.99 },
  },
  lisbon: {
    from: "STN",
    to: "LIS",
    date: "2026-10-29",
    number: "FR 1882",
    time: "14:00 - 16:50",
    currency: "GBP",
    price: 31.99,
    cheaper: { time: "07:10 - 10:00", price: 19.99 },
  },
  barcelonaHome: {
    from: "BCN",
    to: "STN",
    date: "2026-11-06",
    number: "FR 8217",
    time: "13:40 - 15:05",
    currency: "EUR",
    price: 26.11,
    cheaper: { time: "21:55 - 23:20", price: 21.99 },
  },
  portoHome: {
    from: "OPO",
    to: "STN",
    date: "2026-11-06",
    number: "FR 1276",
    time: "10:30 - 12:55",
    currency: "EUR",
    price: 35.99,
    cheaper: { time: "17:45 - 20:10", price: 29.99 },
  },
  directMadrid: {
    from: "BUD",
    to: "MAD",
    date: "2026-10-29",
    number: "FR 5712",
    time: "16:45 - 20:05",
    currency: "HUF",
    price: 18795,
    cheaper: { time: "05:55 - 09:15", price: 12824 },
  },
  directLisbon: {
    from: "BUD",
    to: "LIS",
    date: "2026-10-29",
    number: "FR 8859",
    time: "11:45 - 14:40",
    currency: "HUF",
    price: 21562,
  },
};
export const flightLink = (f: Pick<Flight, "from" | "to" | "date">) =>
  "https://www.ryanair.com/gb/en/trip/flights/select?" +
  new URLSearchParams({
    adults: "2",
    teens: "0",
    children: "0",
    infants: "0",
    dateOut: f.date,
    dateIn: "",
    discount: "0",
    isReturn: "false",
    promoCode: "",
    originIata: f.from,
    destinationIata: f.to,
    tpAdults: "2",
    tpTeens: "0",
    tpChildren: "0",
    tpInfants: "0",
    tpStartDate: f.date,
    tpEndDate: "",
    tpDiscount: "0",
    tpPromoCode: "",
    tpOriginIata: f.from,
    tpDestinationIata: f.to,
  });
export function selectedFlights(ending: Ending, viaLondon: boolean) {
  if (ending !== "portugal" && ending !== "spain") return [];
  const inbound = ending === "portugal" ? flights.lisbon : flights.madrid;
  const direct =
    ending === "portugal" ? flights.directLisbon : flights.directMadrid;
  return [
    ...(viaLondon ? [flights.london, inbound] : [direct]),
    ending === "portugal" ? flights.portoHome : flights.barcelonaHome,
  ];
}
export function totalsByCurrency(items: Flight[], passengers = 2) {
  return Object.entries(
    items.reduce<Record<string, number>>((out, f) => {
      out[f.currency] =
        (out[f.currency] || 0) + Math.round(f.price * 100) * passengers;
      return out;
    }, {}),
  ).map(([currency, cents]) => ({ currency, amount: cents / 100 }));
}
export function routeStops(ending: Ending, viaLondon: boolean): Stop[] {
  const start = core.map((s) => ({ ...s }));
  if (!viaLondon)
    start[start.length - 1] = {
      ...start[start.length - 1],
      dates: "24-28 Oct",
      nights: 5,
    };
  return [...start, ...(viaLondon ? [london] : []), ...endings[ending].stops];
}
