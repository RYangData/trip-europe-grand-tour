export type Words = readonly [string, string];
export type Lang = "en" | "zh";
export const w = (en: string, zh: string): Words => [en, zh];
export const pick = (value: Words, lang: Lang) => value[lang === "en" ? 0 : 1];
export type Chapter = {
  id: string;
  country: Words;
  name: Words;
  subtitle: Words;
  image: string;
  alt: Words;
  color: string;
  dates: Words;
  note: Words;
};
export const chapters: Chapter[] = [
  {
    id: "italy",
    country: w("Italy", "意大利"),
    name: w("The Italian overture", "意大利序曲"),
    subtitle: w("Florence & Milan", "佛罗伦萨与米兰"),
    image: "florence",
    alt: w(
      "Florence Cathedral above the terracotta rooftops",
      "佛罗伦萨红瓦屋顶上的圣母百花大教堂",
    ),
    color: "#864438",
    dates: w("12–15 October", "10月12–15日"),
    note: w(
      "Renaissance masterpieces, marble cathedrals, and an espresso with nowhere to rush.",
      "文艺复兴杰作、大理石教堂，还有一杯无需匆忙喝完的浓缩咖啡。",
    ),
  },
  {
    id: "swiss",
    country: w("Switzerland", "瑞士"),
    name: w("Through the looking glass", "窗外，是阿尔卑斯"),
    subtitle: w("St. Moritz · Chur · Lucerne", "圣莫里茨 · 库尔 · 卢塞恩"),
    image: "landwasser",
    alt: w(
      "A RhB train on the Landwasser Viaduct, photographed in winter, not an October weather forecast",
      "RhB列车驶过兰德瓦瑟高架桥；冬季照片，不代表十月天气",
    ),
    color: "#315c54",
    dates: w("16–19 October", "10月16–19日"),
    note: w(
      "Let the railway do the sightseeing. Alpine curves, little old towns, and time beside the lake.",
      "让火车带您看风景：高山铁路、古朴小镇，还有悠闲的湖畔时光。",
    ),
  },
  {
    id: "vienna",
    country: w("Austria", "奥地利"),
    name: w("A little night music", "一曲维也纳"),
    subtitle: w("Vienna", "维也纳"),
    image: "vienna",
    alt: w(
      "St. Stephen’s Cathedral and Vienna at dusk",
      "暮色中的维也纳与圣斯蒂芬大教堂",
    ),
    color: "#703444",
    dates: w("20–24 October", "10月20–24日"),
    note: w(
      "Imperial palaces, coffee-house afternoons, and the first of two very special evenings.",
      "皇家宫殿、咖啡馆的午后，以及旅途中第一场特别的音乐会。",
    ),
  },
  {
    id: "budapest",
    country: w("Hungary", "匈牙利"),
    name: w("The Danube, after dark", "多瑙河畔的夜色"),
    subtitle: w("Budapest", "布达佩斯"),
    image: "budapest",
    alt: w(
      "Matthias Church and the towers of Fisherman’s Bastion",
      "马加什教堂与渔人堡的塔楼",
    ),
    color: "#795a29",
    dates: w("25–27 October", "10月25–27日"),
    note: w(
      "Fairytale stonework above the river. A warm thermal bath. A city that glows after sunset.",
      "河畔童话般的建筑、温暖的温泉，还有日落后闪耀的城市。",
    ),
  },
  {
    id: "prague",
    country: w("Czechia", "捷克"),
    name: w("A hundred golden spires", "金色百塔之城"),
    subtitle: w("Prague", "布拉格"),
    image: "prague",
    alt: w(
      "The domes, spires and historic rooftops of Prague",
      "布拉格的桥梁与历史天际线",
    ),
    color: "#815034",
    dates: w("28–30 October", "10月28–30日"),
    note: w(
      "Cross the Charles Bridge, follow the old lanes, and watch the red roofs catch the light.",
      "走过查理大桥，漫步古巷，看阳光洒在红瓦屋顶上。",
    ),
  },
  {
    id: "munich",
    country: w("Germany", "德国"),
    name: w("The Bavarian interlude", "巴伐利亚间奏"),
    subtitle: w("Munich", "慕尼黑"),
    image: "munich",
    alt: w("The historic centre of Munich", "慕尼黑历史悠久的市中心"),
    color: "#365573",
    dates: w("31 October–2 November", "10月31日–11月2日"),
    note: w(
      "Grand squares, palace gardens, and a friendly table in a traditional Bavarian beer hall.",
      "宏伟的广场、宫殿花园，还有巴伐利亚啤酒馆里温馨的一桌。",
    ),
  },
  {
    id: "berlin",
    country: w("Germany", "德国"),
    name: w("One magnificent finale", "一场盛大的终曲"),
    subtitle: w("Berlin & home", "柏林与归途"),
    image: "berlin",
    alt: w("The Brandenburg Gate in Berlin", "柏林勃兰登堡门"),
    color: "#314d58",
    dates: w("3–6 November", "11月3–6日"),
    note: w(
      "Art, history, a slower final chapter — and a Berlin Philharmonic evening to carry home.",
      "艺术、历史、放慢脚步的终章，以及值得珍藏的柏林爱乐之夜。",
    ),
  },
];
export type Day = {
  date: string;
  chapter: string;
  city: Words;
  title: Words;
  moments: Words[];
  tip: Words;
  concert?: "vienna" | "berlin";
  travel?: boolean;
};
export const days: Day[] = [
  {
    date: "2026-10-12",
    chapter: "italy",
    city: w("Florence", "佛罗伦萨"),
    title: w("Buongiorno, Firenze.", "你好，佛罗伦萨。"),
    moments: [
      w(
        "Arrive in Florence and settle in. Palazzo Oliveto is the suggested stay, not a confirmed booking.",
        "抵达佛罗伦萨，安顿休息。Palazzo Oliveto 是建议住宿，尚未确认预订。",
      ),
      w(
        "Take a gentle stroll through the city centre, then enjoy an early dinner.",
        "悠闲漫步市中心，早点享用晚餐。",
      ),
    ],
    tip: w(
      "Keep arrival day light. Inbound travel and check-in time still need arranging.",
      "抵达日尽量轻松。去程交通和入住时间仍需安排。",
    ),
    travel: true,
  },
  {
    date: "2026-10-13",
    chapter: "italy",
    city: w("Florence", "佛罗伦萨"),
    title: w("A day in the Renaissance", "走进文艺复兴"),
    moments: [
      w(
        "Spend the morning with the masterpieces at the Uffizi Gallery.",
        "上午在乌菲兹美术馆欣赏艺术杰作。",
      ),
      w(
        "Explore Florence Cathedral and the Duomo complex; choose any climbs according to energy.",
        "下午参观圣母百花大教堂建筑群，根据体力决定是否登顶。",
      ),
    ],
    tip: w(
      "Reserve timed museum entry. Dome climbs are strenuous; the cathedral square is lovely at ground level too.",
      "提前预订博物馆时段。登穹顶较费体力，在广场欣赏建筑同样美好。",
    ),
  },
  {
    date: "2026-10-14",
    chapter: "italy",
    city: w("Milan", "米兰"),
    title: w("From masterpieces to marble", "从艺术之城到时尚之都"),
    moments: [
      w(
        "Take a high-speed train from Florence to Milan and leave the bags at the hotel.",
        "乘高铁从佛罗伦萨前往米兰，在酒店寄存行李。",
      ),
      w(
        "Visit Milan Cathedral and its rooftop terraces in the afternoon.",
        "下午参观米兰大教堂及屋顶露台。",
      ),
    ],
    tip: w(
      "Allow a relaxed connection to the hotel. Check lift-access terrace tickets; some steps may remain.",
      "为前往酒店留出充裕时间。可查看电梯登顶票，但仍可能有部分台阶。",
    ),
    travel: true,
  },
  {
    date: "2026-10-15",
    chapter: "italy",
    city: w("Milan", "米兰"),
    title: w("The art of doing very little", "悠闲本身就是艺术"),
    moments: [
      w(
        "Stroll through the Galleria Vittorio Emanuele II beneath its glass roof.",
        "漫步埃马努埃莱二世长廊，欣赏玻璃穹顶。",
      ),
      w(
        "Choose Sforza Castle, or simply settle in for a long coffee break.",
        "参观斯福尔扎城堡，或坐下来享受悠长的咖啡时光。",
      ),
    ],
    tip: w(
      "Prepare for tomorrow’s longer rail journey: easy-to-carry bags, snacks, and downloaded tickets once booked.",
      "为明天较长的火车行程做准备：轻便行李、零食，以及预订后的离线车票。",
    ),
  },
  {
    date: "2026-10-16",
    chapter: "swiss",
    city: w("St. Moritz", "圣莫里茨"),
    title: w("A window onto the Alps", "一扇通往阿尔卑斯的窗"),
    moments: [
      w(
        "Travel from Milan to Tirano, allowing a generous interchange buffer.",
        "从米兰前往蒂拉诺，预留充足换乘时间。",
      ),
      w(
        "Cross the Bernina route towards St. Moritz, with mountain scenery from the train.",
        "沿伯尔尼纳线路前往圣莫里茨，在列车上欣赏高山风景。",
      ),
    ],
    tip: w(
      "Check 16 October service patterns before booking. Bernina Express panoramic seats need a separate reservation; regional trains are an alternative. Snow is not guaranteed.",
      "订票前确认10月16日的班次。伯尔尼纳全景列车需额外订座，也可考虑普通区域列车；不能保证雪景。",
    ),
    travel: true,
  },
  {
    date: "2026-10-17",
    chapter: "swiss",
    city: w("Chur", "库尔"),
    title: w("Over the Landwasser Viaduct", "穿越兰德瓦瑟高架桥"),
    moments: [
      w(
        "Take the Albula railway from St. Moritz towards Chur, passing the Landwasser Viaduct.",
        "从圣莫里茨乘阿尔布拉铁路前往库尔，途经兰德瓦瑟高架桥。",
      ),
      w(
        "Explore Chur’s historic old town after checking in.",
        "入住后漫步库尔历史悠久的老城。",
      ),
    ],
    tip: w(
      "This is a scenic travel day, not a race. Leave time for lunch and an unhurried arrival.",
      "今天以沿途风景为主，不必赶路。留出午餐和从容抵达的时间。",
    ),
    travel: true,
  },
  {
    date: "2026-10-18",
    chapter: "swiss",
    city: w("Lucerne", "卢塞恩"),
    title: w("Where the mountains meet the lake", "山与湖相遇的地方"),
    moments: [
      w(
        "Travel from Chur to Lucerne; confirm connections when selecting trains.",
        "从库尔乘车前往卢塞恩，选车次时确认换乘。",
      ),
      w(
        "Settle in by the lake and enjoy a quiet waterside walk.",
        "安顿好后，在湖畔悠闲散步。",
      ),
    ],
    tip: w(
      "A hotel near the station can make both arrival and the Vienna departure easier.",
      "车站附近的酒店有助于轻松抵达，也方便之后前往维也纳。",
    ),
    travel: true,
  },
  {
    date: "2026-10-19",
    chapter: "swiss",
    city: w("Lucerne", "卢塞恩"),
    title: w("A lakeside pause", "在湖畔停一停"),
    moments: [
      w(
        "Walk across Chapel Bridge and explore the shores of Lake Lucerne.",
        "走过卡佩尔廊桥，漫步卢塞恩湖畔。",
      ),
      w(
        "If weather and energy allow, consider a Mount Rigi excursion using its railway or cable-car connections.",
        "天气和体力允许的话，可搭乘山区铁路或缆车前往瑞吉山。",
      ),
    ],
    tip: w(
      "Keep the mountain outing optional. Check weather, seasonal operations and the last return connection.",
      "登山作为可选安排。提前查看天气、季节运营及最后一班返程。",
    ),
  },
  {
    date: "2026-10-20",
    chapter: "vienna",
    city: w("Vienna", "维也纳"),
    title: w("East, to the city of music", "向东，前往音乐之都"),
    moments: [
      w(
        "Travel from Lucerne via Zürich, then onward to Vienna on a suitable long-distance service.",
        "从卢塞恩经苏黎世，换乘合适的长途列车前往维也纳。",
      ),
      w(
        "Check in, find a simple dinner, and rest ahead of tomorrow’s concert.",
        "入住后简单用餐，好好休息，为明天的音乐会养足精神。",
      ),
    ],
    tip: w(
      "Treat this as a full travel day. There is no assumed direct Lucerne–Vienna train; verify the exact route and arrive a day before the concert.",
      "这一天以交通为主。不要默认有卢塞恩直达维也纳的列车；需核实路线，确保音乐会前一天抵达。",
    ),
    travel: true,
  },
  {
    date: "2026-10-21",
    chapter: "vienna",
    city: w("Vienna", "维也纳"),
    title: w("An evening worth travelling for", "为这一晚而来"),
    moments: [
      w(
        "Visit St. Stephen’s Cathedral and enjoy a gentle wander along the Ringstraße.",
        "参观圣斯蒂芬大教堂，悠闲漫步环城大道。",
      ),
      w(
        "Return to the hotel for a proper rest, then attend your booked Vienna concert.",
        "回酒店充分休息后，前往已购票的维也纳音乐会。",
      ),
    ],
    tip: w(
      "Concert date is fixed. Venue, programme and start time must be checked against your tickets; none were supplied in the draft.",
      "音乐会日期固定。场馆、曲目和开始时间请以票面为准，草案中尚未提供。",
    ),
    concert: "vienna",
  },
  {
    date: "2026-10-22",
    chapter: "vienna",
    city: w("Vienna", "维也纳"),
    title: w("A palace, at your own pace", "按自己的节奏逛宫殿"),
    moments: [
      w(
        "Choose Schönbrunn Palace or the Hofburg Palace for today’s main visit.",
        "今天选择美泉宫或霍夫堡宫作为主要参观项目。",
      ),
      w(
        "Make room for a leisurely lunch and a café stop afterwards.",
        "留出时间悠闲用餐，再去咖啡馆坐坐。",
      ),
    ],
    tip: w(
      "One palace is plenty. Book the specific tour you want rather than trying to see everything.",
      "一天一座宫殿就足够了。预订感兴趣的参观路线，不必面面俱到。",
    ),
  },
  {
    date: "2026-10-23",
    chapter: "vienna",
    city: w("Vienna", "维也纳"),
    title: w("Paintings & patisserie", "名画与甜点"),
    moments: [
      w(
        "Visit Belvedere Palace or the Kunsthistorisches Museum.",
        "参观美景宫或艺术史博物馆。",
      ),
      w(
        "Experience Viennese coffee-house culture, with cake and time to linger.",
        "体验维也纳咖啡馆文化，慢慢品尝咖啡与蛋糕。",
      ),
    ],
    tip: w(
      "Choose the museum that interests you most; exhibitions and entry slots still need checking.",
      "选择最感兴趣的博物馆；展览和入场时段仍需确认。",
    ),
  },
  {
    date: "2026-10-24",
    chapter: "vienna",
    city: w("Vienna", "维也纳"),
    title: w("A day with no appointments", "没有预约的一天"),
    moments: [
      w(
        "Keep a free day for a favourite neighbourhood, a missed sight, or simply a late breakfast.",
        "自由安排：重游喜欢的街区、补看景点，或睡醒后慢慢吃早餐。",
      ),
      w(
        "Organise bags and the next day’s journey to Budapest.",
        "整理行李，准备第二天前往布达佩斯。",
      ),
    ],
    tip: w(
      "Protect this breathing space. It is the easiest day to keep flexible if plans change.",
      "保留这段休息时间。如果计划变化，这一天最容易调整。",
    ),
  },
  {
    date: "2026-10-25",
    chapter: "budapest",
    city: w("Budapest", "布达佩斯"),
    title: w("Follow the Danube", "沿着多瑙河前行"),
    moments: [
      w(
        "Take an international train from Vienna to Budapest.",
        "乘国际列车从维也纳前往布达佩斯。",
      ),
      w(
        "Enjoy the illuminated Chain Bridge and Danube views in the evening.",
        "晚上欣赏灯光下的链子桥与多瑙河。",
      ),
    ],
    tip: w(
      "Check the arrival station before choosing the hotel transfer. Journey length depends on the selected service.",
      "选择酒店接驳前先确认到达车站，行程时长以所选车次为准。",
    ),
    travel: true,
  },
  {
    date: "2026-10-26",
    chapter: "budapest",
    city: w("Budapest", "布达佩斯"),
    title: w("A fairytale above the river", "河岸上的童话"),
    moments: [
      w(
        "Explore Fisherman’s Bastion and Matthias Church.",
        "游览渔人堡与马加什教堂。",
      ),
      w(
        "Continue to the Buda Castle district, with stops for the river panorama.",
        "继续漫步布达城堡区，沿途欣赏河景。",
      ),
    ],
    tip: w(
      "Castle Hill has slopes and cobbles. Use local transport or a taxi when a walk feels too much.",
      "城堡山有坡道与石板路，步行累时可选择公共交通或出租车。",
    ),
  },
  {
    date: "2026-10-27",
    chapter: "budapest",
    city: w("Budapest", "布达佩斯"),
    title: w("Warm water, cool autumn air", "秋日里的温泉时光"),
    moments: [
      w(
        "Relax in the Széchenyi Thermal Baths if comfortable and medically suitable for you.",
        "如身体状况适合，可在塞切尼温泉浴场放松。",
      ),
      w(
        "Visit nearby Heroes’ Square and take a gentle park stroll.",
        "参观附近的英雄广场，再在公园散步。",
      ),
    ],
    tip: w(
      "Check current bath rules, ticket types and opening hours. Pack swimwear and suitable footwear.",
      "查看浴场最新规定、票种及营业时间，带好泳衣和合适的拖鞋。",
    ),
  },
  {
    date: "2026-10-28",
    chapter: "prague",
    city: w("Prague", "布拉格"),
    title: w("Next stop: a hundred spires", "下一站，百塔之城"),
    moments: [
      w(
        "Travel from Budapest to Prague by direct train, or compare a flight including airport transfers.",
        "从布达佩斯乘直达火车前往布拉格，或比较含机场接驳时间的航班方案。",
      ),
      w(
        "Settle into the hotel and enjoy an easy evening nearby.",
        "入住酒店，在附近轻松度过夜晚。",
      ),
    ],
    tip: w(
      "This is another substantial travel day. Compare door-to-door time and luggage costs, not only headline fares.",
      "这是另一段较长旅程。比较门到门总时间与行李费用，不要只看票价。",
    ),
    travel: true,
  },
  {
    date: "2026-10-29",
    chapter: "prague",
    city: w("Prague", "布拉格"),
    title: w("Bridges, clocks & little lanes", "古桥、钟楼与小巷"),
    moments: [
      w(
        "Walk across Charles Bridge, taking time for the river views.",
        "走过查理大桥，慢慢欣赏河景。",
      ),
      w(
        "Explore Old Town Square and the Astronomical Clock.",
        "游览老城广场与天文钟。",
      ),
    ],
    tip: w(
      "Cobbles can be tiring; comfortable shoes and regular café breaks make a real difference.",
      "石板路容易走累，舒适的鞋和适时的咖啡馆休息很重要。",
    ),
  },
  {
    date: "2026-10-30",
    chapter: "prague",
    city: w("Prague", "布拉格"),
    title: w("Above the red rooftops", "红瓦屋顶之上"),
    moments: [
      w("Visit Prague Castle and Golden Lane.", "参观布拉格城堡与黄金巷。"),
      w(
        "Pause for views over the red-roofed city, then enjoy your final Prague evening.",
        "驻足俯瞰红瓦之城，享受在布拉格的最后一晚。",
      ),
    ],
    tip: w(
      "Dad’s alternative is to reach Munich today. Use the planning switch to compare; this removes the dedicated castle day.",
      "爸爸的备选是今天抵达慕尼黑。可用下方开关比较，此方案会减少一天专门的城堡游览。",
    ),
  },
  {
    date: "2026-10-31",
    chapter: "munich",
    city: w("Munich", "慕尼黑"),
    title: w("Welcome to Bavaria", "欢迎来到巴伐利亚"),
    moments: [
      w(
        "Travel from Prague to Munich, then check in and unpack.",
        "从布拉格前往慕尼黑，入住并安顿好行李。",
      ),
      w(
        "Enjoy a first stroll around the old town and a relaxed Bavarian dinner.",
        "初探老城，享用一顿轻松的巴伐利亚晚餐。",
      ),
    ],
    tip: w(
      "The rail route and any engineering works need checking before tickets are purchased.",
      "购票前需要确认铁路路线及是否有施工影响。",
    ),
    travel: true,
  },
  {
    date: "2026-11-01",
    chapter: "munich",
    city: w("Munich", "慕尼黑"),
    title: w("Squares & autumn gardens", "广场与秋日花园"),
    moments: [
      w(
        "Explore Marienplatz and the New Town Hall.",
        "游览玛利亚广场与新市政厅。",
      ),
      w(
        "Stroll through the English Garden, weather permitting.",
        "天气允许的话，漫步英国花园。",
      ),
    ],
    tip: w(
      "It is a Sunday: plan around shop closures and check individual attraction and restaurant hours.",
      "这天是周日，请考虑商店停业，并确认各景点与餐馆营业时间。",
    ),
  },
  {
    date: "2026-11-02",
    chapter: "munich",
    city: w("Munich", "慕尼黑"),
    title: w("Palaces & a Bavarian table", "宫殿与巴伐利亚餐桌"),
    moments: [
      w(
        "Choose a palace visit, such as the Munich Residenz, after checking opening hours.",
        "确认开放时间后，可选择慕尼黑王宫等宫殿参观。",
      ),
      w(
        "Experience traditional Bavarian beer-hall culture; there is no need to drink alcohol to enjoy the atmosphere.",
        "体验传统巴伐利亚啤酒馆文化，不喝酒也能享受气氛。",
      ),
    ],
    tip: w(
      "Keep dinner easy and bags ready for the following day’s train to Berlin.",
      "轻松用餐，整理好行李，准备次日乘火车前往柏林。",
    ),
  },
  {
    date: "2026-11-03",
    chapter: "berlin",
    city: w("Berlin", "柏林"),
    title: w("The final chapter begins", "终章开启"),
    moments: [
      w(
        "Take a German ICE high-speed train from Munich to Berlin.",
        "乘德国ICE高铁从慕尼黑前往柏林。",
      ),
      w(
        "Check in and get to know the neighbourhood at an easy pace.",
        "入住后悠闲熟悉酒店周边。",
      ),
    ],
    tip: w(
      "The proposed arrival leaves two nights before the concert. Keep this buffer when adjusting the route.",
      "拟定抵达日距离音乐会还有两晚。调整路线时请保留这段缓冲。",
    ),
    travel: true,
  },
  {
    date: "2026-11-04",
    chapter: "berlin",
    city: w("Berlin", "柏林"),
    title: w("A city of many stories", "一座城市，许多故事"),
    moments: [
      w(
        "Explore Museum Island; choose an open museum and verify access before booking.",
        "游览博物馆岛，预订前选择开放的博物馆并确认参观情况。",
      ),
      w(
        "Visit the Brandenburg Gate and Berlin Wall Memorial, using public transport between areas.",
        "参观勃兰登堡门与柏林墙纪念馆，区域之间可乘公共交通。",
      ),
    ],
    tip: w(
      "These sights are spread out. Drop one if the day feels full; not every Museum Island building is necessarily open.",
      "景点较分散，感觉太满可以少看一处；博物馆岛并非所有建筑都一定开放。",
    ),
  },
  {
    date: "2026-11-05",
    chapter: "berlin",
    city: w("Berlin", "柏林"),
    title: w("The grand finale", "压轴之夜"),
    moments: [
      w(
        "Enjoy a leisurely day with art, a favourite café, or a proper rest.",
        "悠闲欣赏艺术、探访喜欢的咖啡馆，或好好休息。",
      ),
      w(
        "Attend your booked Berlin Philharmonic concert this evening.",
        "晚上欣赏已购票的柏林爱乐音乐会。",
      ),
    ],
    tip: w(
      "Concert date is fixed. Confirm the venue, entrance and start time on your tickets, and leave a generous arrival buffer.",
      "音乐会日期固定。请确认票面的场馆、入口与开始时间，并预留充裕时间到场。",
    ),
    concert: "berlin",
  },
  {
    date: "2026-11-06",
    chapter: "berlin",
    city: w("London", "伦敦"),
    title: w("Home, with a few more stories", "带着故事回家"),
    moments: [
      w(
        "Check out and travel to Berlin’s airport for the proposed flight home to London.",
        "退房后前往柏林机场，搭乘拟定的航班返回伦敦。",
      ),
      w(
        "Flight, airport transfer and baggage arrangements remain to be booked.",
        "航班、机场交通与行李安排均待预订。",
      ),
    ],
    tip: w(
      "Choose the flight after the concert plan is settled. An unhurried departure is worth considering.",
      "音乐会安排明确后再选航班，可考虑不必太早出发的班次。",
    ),
    travel: true,
  },
];
export function buildDays(earlyMunich: boolean): Day[] {
  if (!earlyMunich) return days;
  return days.map((day) => {
    if (day.date === "2026-10-29")
      return {
        ...day,
        tip: w(
          "With Munich on 30 October, the dedicated castle day is removed. If the castle is a priority, swap it for part of today’s old-town route; Golden Lane remains optional. Do not cram everything in.",
          "若10月30日抵达慕尼黑，将没有专门的城堡日。如重视城堡，可替换今天部分老城行程，黄金巷仍为可选，不要勉强全部塞入。",
        ),
      };
    if (day.date === "2026-10-30")
      return {
        ...day,
        chapter: "munich",
        city: w("Munich", "慕尼黑"),
        title: w("Bavaria, one day earlier", "提前一天到巴伐利亚"),
        travel: true,
        moments: [
          w(
            "Travel from Prague to Munich today, following Dad’s suggested Friday arrival.",
            "按爸爸的建议，今天周五从布拉格前往慕尼黑。",
          ),
          w(
            "Check in and keep the evening easy. This exchanges one Prague night for one Munich night.",
            "入住后轻松度过夜晚。此方案将一晚布拉格住宿改为慕尼黑。",
          ),
        ],
        tip: w(
          "This is an alternative, not a booking. The Prague Castle / Golden Lane day must be shortened, swapped into 29 October, or skipped.",
          "这只是备选方案，并非预订。布拉格城堡和黄金巷需精简、调整到10月29日，或舍去。",
        ),
      };
    if (day.date === "2026-10-31")
      return {
        ...day,
        title: w("An extra day to exhale", "多一天，慢慢来"),
        travel: false,
        moments: [
          w(
            "Enjoy a bonus free day in Munich: a late breakfast, old-town lanes, or time to rest.",
            "享受慕尼黑多出的一天：晚一点吃早餐、逛老城，或休息。",
          ),
          w(
            "Keep the main Marienplatz, garden and palace plans for the next two days.",
            "玛利亚广场、花园与宫殿的主要安排仍保留在接下来两天。",
          ),
        ],
        tip: w(
          "The earlier arrival adds breathing room in Bavaria but makes Prague shorter. Both concert dates remain unchanged.",
          "提前抵达让巴伐利亚行程更宽松，但会缩短布拉格停留。两场音乐会日期不变。",
        ),
      };
    return day;
  });
}
export const legs = [
  {
    date: "14 Oct",
    route: w("Florence → Milan", "佛罗伦萨 → 米兰"),
    detail: w(
      "High-speed rail · allow around 2 hours on the train",
      "高铁 · 车程约2小时",
    ),
    note: w("Compare fares and seat reservations.", "比较票价与订座。"),
    operator: "Trenitalia",
    url: "https://www.trenitalia.com/en.html",
  },
  {
    date: "16 Oct",
    route: w("Milan → Tirano → St. Moritz", "米兰 → 蒂拉诺 → 圣莫里茨"),
    detail: w(
      "Regional + Bernina route · a full scenic travel day",
      "区域列车 + 伯尔尼纳线路 · 全天景观旅程",
    ),
    note: w(
      "Check Trenord connections and the exact RhB service. Panoramic reservation is separate from the rail ticket.",
      "核实Trenord换乘与RhB班次。全景车厢订座与车票分开。",
    ),
    operator: "RhB / Bernina",
    url: "https://www.rhb.ch/en/",
    extraUrl: "https://www.trenord.it/en/",
    extraOperator: "Trenord",
  },
  {
    date: "17 Oct",
    route: w("St. Moritz → Chur", "圣莫里茨 → 库尔"),
    detail: w(
      "Albula railway · allow around 2–3 hours",
      "阿尔布拉铁路 · 约2–3小时",
    ),
    note: w(
      "Choose a route via the Landwasser Viaduct.",
      "选择经兰德瓦瑟高架桥的路线。",
    ),
    operator: "RhB",
    url: "https://www.rhb.ch/en/",
  },
  {
    date: "18 Oct",
    route: w("Chur → Lucerne", "库尔 → 卢塞恩"),
    detail: w("Swiss rail · allow around 2–3 hours", "瑞士铁路 · 约2–3小时"),
    note: w(
      "Compare connections and Swiss pass versus individual tickets.",
      "比较换乘方案，以及通票与单程票价格。",
    ),
    operator: "SBB",
    url: "https://www.sbb.ch/en",
  },
  {
    date: "20 Oct",
    route: w("Lucerne → Zürich → Vienna", "卢塞恩 → 苏黎世 → 维也纳"),
    detail: w(
      "Connecting trains · allow around 9–10 hours overall",
      "换乘列车 · 总计约9–10小时",
    ),
    note: w(
      "Long travel day. Verify the Zürich connection and arrive before the 21 October concert.",
      "长途交通日。核实苏黎世换乘，确保10月21日音乐会前抵达。",
    ),
    operator: "ÖBB",
    url: "https://www.oebb.at/en/",
  },
  {
    date: "25 Oct",
    route: w("Vienna → Budapest", "维也纳 → 布达佩斯"),
    detail: w(
      "International rail · allow around 2½–3 hours",
      "国际列车 · 约2.5–3小时",
    ),
    note: w(
      "Confirm the actual departure and arrival stations.",
      "确认具体出发与到达车站。",
    ),
    operator: "ÖBB",
    url: "https://www.oebb.at/en/",
  },
  {
    date: "28 Oct",
    route: w("Budapest → Prague", "布达佩斯 → 布拉格"),
    detail: w(
      "Direct train · allow around 7 hours; flight alternative",
      "直达列车 · 约7小时；也可考虑航班",
    ),
    note: w(
      "Compare door-to-door travel times, not just flight duration.",
      "比较门到门总时间，而非仅看飞行时间。",
    ),
    operator: "České dráhy",
    url: "https://www.cd.cz/en/",
  },
  {
    date: "31 Oct",
    route: w("Prague → Munich", "布拉格 → 慕尼黑"),
    detail: w("Rail · allow around 6 hours", "铁路 · 约6小时"),
    note: w(
      "30 October is the alternative. Check engineering works and service changes.",
      "也可改为10月30日。确认铁路施工与班次变动。",
    ),
    operator: "Deutsche Bahn",
    url: "https://int.bahn.de/en",
  },
  {
    date: "3 Nov",
    route: w("Munich → Berlin", "慕尼黑 → 柏林"),
    detail: w(
      "ICE high-speed rail · allow around 4–5 hours",
      "ICE高铁 · 约4–5小时",
    ),
    note: w(
      "A seat reservation is worth considering for a relaxed journey.",
      "可考虑预订座位，让旅程更轻松。",
    ),
    operator: "Deutsche Bahn",
    url: "https://int.bahn.de/en",
  },
  {
    date: "6 Nov",
    route: w("Berlin → London", "柏林 → 伦敦"),
    detail: w(
      "Flight home · airline and time to be decided",
      "返程航班 · 航空公司与时间待定",
    ),
    note: w(
      "Nothing booked. Include baggage and airport transfers when comparing.",
      "尚未预订。比较时计入行李与机场交通。",
    ),
    operator: "Berlin Airport",
    url: "https://ber.berlin-airport.de/en.html",
  },
];
export const tasks: Words[] = [
  w(
    "Check both concert tickets: venue, date, entrance and start time",
    "核对两场音乐会的场馆、日期、入口与开始时间",
  ),
  w(
    "Choose the final route, especially Munich on 30 or 31 October",
    "确定最终路线，尤其是10月30日或31日到慕尼黑",
  ),
  w(
    "Compare and book flights and intercity trains",
    "比较并预订航班与城际列车",
  ),
  w(
    "Check Bernina train availability and panoramic reservations",
    "确认伯尔尼纳列车班次与全景车厢订座",
  ),
  w(
    "Choose hotels with convenient access, lifts and suitable cancellation terms",
    "选择交通方便、有电梯、取消条款合适的酒店",
  ),
  w(
    "Check passport, entry requirements and travel insurance",
    "检查护照、入境要求与旅行保险",
  ),
  w(
    "Reserve priority sights, then download tickets and offline maps",
    "预订重点景点，再下载门票与离线地图",
  ),
];
export function dateLabel(date: string, lang: Lang, full = false) {
  return new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "zh-CN", {
    month: full ? "long" : "short",
    day: "numeric",
    ...(full ? { weekday: "long" as const } : {}),
    timeZone: "UTC",
  }).format(new Date(date + "T12:00:00Z"));
}
