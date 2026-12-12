import { Plane, ArrowUpRight } from "lucide-react";
import { SALE_URL, type TravelLeg, type DealRequest } from "../../lib/calendar";
import type { Lang } from "../../lib/journey";
export default function LegLinks({
  leg,
  lang,
  onDeal,
}: {
  leg: TravelLeg;
  lang: Lang;
  onDeal: (r: DealRequest) => void;
}) {
  const t = (en: string, zh: string) => (lang === "en" ? en : zh);
  return (
    <div className="p-leg-links" data-leg-search={leg.id}>
      <a
        className="p-leg-search"
        href={leg.url || SALE_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${t("Ryanair deals", "瑞安优惠")}: ${leg.fromLabel} to ${leg.toLabel}, ${leg.search.date || "date to confirm"}`}
      >
        <Plane size={13} />
        {leg.url
          ? t("Ryanair · this leg", "瑞安 · 此段查询")
          : t("Ryanair sale page", "瑞安促销页")}
        <ArrowUpRight size={12} />
      </a>
      <button type="button" onClick={() => onDeal(leg.search)}>
        {t("Choose airports / dates", "选择机场 / 日期")}
      </button>
      <small>
        {leg.reason === "longhaul"
          ? t(
              "Ryanair does not fly to Melbourne. Use another airline; this sale link is general.",
              "瑞安不飞墨尔本，请查其他航空公司；此处仅为通用促销链接。",
            )
          : leg.reason === "same"
            ? t(
                "Same airport gateway: use ground transport. Sale link is not a flight for this leg.",
                "两地使用同一机场，需地面交通。促销链接不代表此段有航班。",
              )
            : !leg.url
              ? t(
                  "Route/date incomplete. Choose airports above; the sale page is not date-filtered.",
                  "路线或日期待补充。请先选择机场；促销页不按日期筛选。",
                )
              : `${leg.search.from} → ${leg.search.to} · ${leg.search.date} · ${t("suggested airports; service unverified", "建议机场，航线未核实")}`}
      </small>
    </div>
  );
}
