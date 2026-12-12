// Packing lists for the Austria trip, 22–26 Oct 2026. Built around the forecast:
// Fri grey/dry 6–11°, Sat cold front (0–3° + light snow at the Hofalm, 8° Hallstatt), Sun wet (−1 to +3° on the pass, 8–12° valleys), Mon grey 8–12°.
export type PackItem = { id: string; label: string; note?: string };
export type PackGroup = { title: string; items: PackItem[] };

const shared = {
  docs: (who: "r" | "t"): PackGroup => ({ title: "Documents & money", items: [
    { id: `${who}-passport`, label: "Passport", note: "Austrian border is Schengen-internal but carry it; hotels ask" },
    { id: `${who}-boarding`, label: "Boarding pass on phone", note: "Also on the trip page — tap barcode to enlarge" },
    { id: `${who}-licence`, label: "Driving licence", note: who === "r" ? "You're driving — physical card, not just the app" : "Backup driver" },
    { id: `${who}-cards`, label: "Cards (Visa/MC) + a tap-to-pay phone", note: "Cash: get euros in Europe — Augustiner and the Hofalm huts are cash-only" },
    { id: `${who}-insurance`, label: "Travel insurance details saved offline" },
    { id: `${who}-tennengau`, label: "Tennengau+ Card & Guest Mobility Ticket link from the host", note: "Comes by email with two tabs; open from the email at the till / on the bus — screenshots are rejected. Free Salzburg-state transport + discounts (Golling waterfall, Lammerklamm, Hohenwerfen)" },
    { id: `${who}-vignette`, label: "Austrian digital vignette bought (shop.asfinag.at → 10-day car)", note: " 10-day €12.80, valid immediately, registered to the hire-car plate — buy once you have the car, before the Walserberg border (hire cars don't include it)" },
  ]}),
  work: (who: "r" | "t"): PackGroup => ({ title: "Work (Fri + Mon are workdays)", items: [
    { id: `${who}-laptop`, label: "Laptop + charger" },
    { id: `${who}-monitor`, label: "Portable second monitor + its cable", note: "Check it's USB-C video, not just power" },
    { id: `${who}-adapters`, label: "EU plug adapters ×2", note: "Type C/F. One for the laptop brick, one for everything else" },
    { id: `${who}-headset`, label: "Headphones/earbuds for calls" },
    { id: `${who}-hotspot`, label: "Roaming / eSIM sorted", note: "Check the Airbnb listing for Wi-Fi speed — you work from it Fri + Mon; a hotspot is the backup in a valley" },
    { id: `${who}-mouse`, label: "Mouse" },
  ]}),
  tech: (who: "r" | "t"): PackGroup => ({ title: "Tech", items: [
    { id: `${who}-phone-charger`, label: "Phone charger + cable" },
    { id: `${who}-powerbank`, label: "Power bank", note: "Cold kills phone batteries fast at 2,500 m — keep the phone in an inside pocket on the pass" },
    { id: `${who}-car-mount`, label: "Phone car mount + USB-C car charger", note: "Hire cars rarely have one; you're navigating 17 h" },
    { id: `${who}-camera`, label: "Camera / spare SD if bringing one" },
  ]}),
  wash: (who: "r" | "t"): PackGroup => ({ title: "Washbag", items: [
    { id: `${who}-toothbrush`, label: who === "r" ? "Electric toothbrush + charger" : "Toothbrush" },
    { id: `${who}-toothpaste`, label: "Toothpaste" },
    { id: `${who}-deo`, label: "Deodorant" },
    { id: `${who}-skincare`, label: "Moisturiser + SPF lip balm", note: "Wind at altitude strips skin; lips crack in a day" },
    { id: `${who}-meds`, label: "Any daily meds + paracetamol/ibuprofen", note: "Altitude headaches at KFJ-Höhe are common — ibuprofen before the pass" },
    { id: `${who}-plasters`, label: "Plasters / blister patches" },
    { id: `${who}-sunglasses`, label: "Sunglasses", note: "Fresh snow at 2,500 m is blinding even under cloud" },
  ]}),
  misc: (who: "r" | "t"): PackGroup => ({ title: "Car & day bag", items: [
    { id: `${who}-daypack`, label: "Small day pack", note: "One between you is enough — holds layers, water, thermos" },
    { id: `${who}-thermos`, label: "Thermos (buy at the Spar in Golling Fri evening)", note: "Hot tea at the Hofalm and on the pass = the parents' favourite moment" },
    { id: `${who}-bottle`, label: "Water bottle" },
    { id: `${who}-snacks`, label: "Snacks + breakfast things for the Airbnb", note: "Spar Golling Fri/Sat; Mon is a public holiday — shops shut" },
    { id: `${who}-socks-spare`, label: "Spare dry socks in the car Sat + Sun" },
    { id: `${who}-binbag`, label: "A bin bag for wet shoes/layers" },
  ]}),
};

export const richardList: PackGroup[] = [
  { title: "Outer layers — the forecast says bring them all", items: [
    { id: "r-beta", label: "Arc'teryx Beta shell", note: "Sat Hofalm (snow), Sun pass (wet snow → rain). Your most important item." },
    { id: "r-puffer-vest", label: "Puffer vest", note: "Under the Beta on Sat/Sun — core warmth without bulk in the car" },
    { id: "r-qz-1", label: "Patagonia quarter-zip #1", note: "Mid layer, Sat" },
    { id: "r-qz-2", label: "Patagonia quarter-zip #2", note: "Mid layer, Sun (Sat's will be damp)" },
    { id: "r-vest-nonpuffer", label: "Non-puffer vest", note: "Fri Salzburg / Mon over a shirt — the smart-casual one" },
    { id: "r-trench", label: "Trench coat", note: "Fri Salzburg dinner and Mon only. Useless in snow; leave it in the car Sat/Sun" },
  ]},
  { title: "Base & legs", items: [
    { id: "r-thermal-top", label: "Thermal base layer top", note: "Sat and Sun — feels −3° at the Hofalm, −5° on the pass" },
    { id: "r-thermal-bottom", label: "Thermal leggings", note: "Sun on the pass under trousers. Optional Sat." },
    { id: "r-trousers-walk", label: "Walking/soft-shell trousers", note: "Sat + Sun. Jeans soak and stay wet." },
    { id: "r-jeans", label: "Jeans / chinos ×1", note: "Fri, Mon, dinners" },
    { id: "r-tshirts", label: "T-shirts ×4" },
    { id: "r-shirt", label: "One collared shirt", note: "Zirkelwirt Fri / Döllerer Sat dinners" },
    { id: "r-underwear", label: "Underwear ×5, socks ×5", note: "Two pairs wool/thick for Sat–Sun" },
    { id: "r-sleep", label: "Sleepwear" },
  ]},
  { title: "Head, hands, feet", items: [
    { id: "r-beanie", label: "Beanie" },
    { id: "r-gloves", label: "Gloves (ideally touchscreen)", note: "Phone photos at −6° without them = 30 seconds then numb" },
    { id: "r-buff", label: "Buff / neck gaiter", note: "Wind at Edelweißspitze" },
    { id: "r-shoes-wp", label: "Waterproof trail shoes / Gore-Tex trainers", note: "The one thing to buy. Not boots. Hofalm snow-on-grass, Gosausee gravel, wet pass, Krimml." },
    { id: "r-rmw", label: "RM Williams", note: "Fri Salzburg, Sun evening, Mon. Not Saturday — leather + smooth sole on snowy grass is a bad idea." },
    { id: "r-sneakers", label: "Sneakers", note: "Backup / car / hotel. Optional if the trail shoes are comfy enough for town." },
  ]},
  { title: "Richard-specific", items: [
    { id: "r-flosser", label: "Water flosser + charger" },
    { id: "r-hairwax", label: "Hair wax" },
    { id: "r-3in1", label: "3-in-1 charger (phone / watch / earbuds)" },
    { id: "r-watch", label: "Watch + strap" },
  ]},
  shared.docs("r"), shared.work("r"), shared.tech("r"), shared.wash("r"), shared.misc("r"),
];

export const tessieList: PackGroup[] = [
  { title: "Outer layers — same weather, dress for the Hofalm", items: [
    { id: "t-shell", label: "Waterproof shell jacket", note: "Sat snow at the Hofalm, Sun wet snow on the pass. Non-negotiable." },
    { id: "t-insulated", label: "Insulated jacket or puffer", note: "Under or instead of the shell when it's dry and −3°" },
    { id: "t-mid", label: "Fleece / mid layer ×2", note: "One per cold day; Sat's gets damp" },
    { id: "t-smart-coat", label: "Smart coat for Salzburg & dinners", note: "Fri and Mon only" },
    { id: "t-scarf", label: "Big scarf", note: "Doubles as a blanket in the car and a layer at Gosausee at dusk" },
  ]},
  { title: "Base & legs", items: [
    { id: "t-thermal-top", label: "Thermal base layer top", note: "Sat + Sun" },
    { id: "t-thermal-leggings", label: "Thermal leggings", note: "Under trousers on the pass Sun; under a skirt/dress if wearing one in Salzburg" },
    { id: "t-trousers-walk", label: "Warm walking trousers / lined leggings", note: "Sat + Sun — not thin leggings, not jeans" },
    { id: "t-jeans", label: "Jeans / smart trousers ×1", note: "Fri, Mon, dinners" },
    { id: "t-tops", label: "Tops ×4", note: "Layering tops; one nicer for dinners" },
    { id: "t-dress", label: "One dinner outfit (optional)", note: "Zirkelwirt Fri / Döllerer Sat — Austrian restaurants are relaxed, jeans are fine" },
    { id: "t-underwear", label: "Underwear ×5, socks ×5", note: "Two pairs thick/wool for Sat–Sun" },
    { id: "t-sleep", label: "Sleepwear" },
  ]},
  { title: "Head, hands, feet", items: [
    { id: "t-beanie", label: "Warm hat" },
    { id: "t-gloves", label: "Gloves (touchscreen)", note: "You'll be taking the autumn-leaf photos — numb fingers ruin it" },
    { id: "t-shoes-wp", label: "Waterproof walking shoes or boots with grip", note: "Hofalm meadow in snow, Gosausee gravel, wet pass. Fashion trainers will soak through in 10 min." },
    { id: "t-shoes-town", label: "Town shoes / boots", note: "Fri Salzburg, dinners, Mon" },
    { id: "t-slippers", label: "Hotel slippers / warm socks for the room" },
  ]},
  { title: "Tessie-specific", items: [
    { id: "t-skincare-full", label: "Skincare + makeup bag" },
    { id: "t-hair", label: "Hair tools / dryer check", note: "Austrian hotels have dryers; bring straighteners if needed + adapter" },
    { id: "t-camera-phone", label: "Phone storage cleared", note: "Filzmoos larches, Gosausee, Hallstatt — this is the photo trip" },
    { id: "t-handwarmers", label: "Hand warmers ×4 (optional)", note: "Cheap, light, brilliant at Gosausee at dusk and on the pass" },
  ]},
  shared.docs("t"), shared.work("t"), shared.tech("t"), shared.wash("t"), shared.misc("t"),
];
