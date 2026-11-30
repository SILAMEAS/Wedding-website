import { CalendarPlus } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { GoldGradientDefs, KbachDivider, LotusMark, PlaqueOrnament } from "@/components/wedding/kbach";
import { type AppLocale, htmlLang, WEDDING_TIME_ZONE } from "@/i18n/locales";
import { googleCalendarUrl } from "@/lib/calendar";
import { formatDate, formatTime } from "@/lib/dates";
import { formatKhmerDate, formatKhmerTime, khmerDigits } from "@/lib/khmer-date";

type Names = { kh: string; en: string };

/**
 * The opening of a traditional Khmer wedding card, as a page section:
 * both families' parents under a monogram seal, the formal invitation,
 * "កូនប្រុសនាម … ជាគូនឹង … កូនស្រីនាម …", and a date card with the solar and
 * (as given by the family) lunar date. Parts the couple left empty are hidden.
 */
export async function TraditionalSection({
  locale,
  groom,
  bride,
  weddingDate,
  traditional,
  hasEvents,
}: {
  locale: AppLocale;
  groom: Names;
  bride: Names;
  weddingDate: Date | null;
  traditional: { groomParents: string[]; brideParents: string[]; lunarDate: string };
  hasEvents: boolean;
}) {
  const t = await getTranslations({ locale, namespace: "Traditional" });
  const kh = locale === "kh";
  const name = (n: Names) => (kh ? n.kh || n.en : n.en || n.kh);
  const other = (n: Names) => (kh ? n.en : n.kh);
  const initial = (n: Names) => (n.en || n.kh).trim().charAt(0).toUpperCase();
  const hasParents = traditional.groomParents.length > 0 || traditional.brideParents.length > 0;

  const day = weddingDate
    ? new Intl.DateTimeFormat("en-GB", { timeZone: WEDDING_TIME_ZONE, day: "numeric" }).format(weddingDate)
    : null;
  const weekday = weddingDate ? `${kh ? "ថ្ងៃ" : ""}${formatDate(weddingDate, locale, { weekday: "long" })}` : null;
  const monthYear = weddingDate ? formatDate(weddingDate, locale, { month: "long", year: "numeric", ...(kh ? { numberingSystem: "khmr" } : {}) }) : null;
  const fullDate = weddingDate ? (kh ? `${formatKhmerDate(weddingDate)} ${formatKhmerTime(weddingDate)}` : `${formatDate(weddingDate, locale)}, ${formatTime(weddingDate, locale)}`) : null;
  const couple = [name(groom), name(bride)].filter(Boolean).join(" & ");

  return (
    <section id="invitation" aria-labelledby="traditional-title" lang={htmlLang(locale)} className="ticket-silk relative px-5 py-16 text-center sm:py-20">
      <GoldGradientDefs />
      <div className="mx-auto max-w-2xl">
        {/* monogram seal */}
        <div
          aria-hidden="true"
          className="mx-auto flex size-24 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff,#f4ead7_60%,#e6d3ad)] font-serif text-2xl text-[#9a6b1f] shadow-[inset_0_2px_6px_rgba(255,255,255,0.9),inset_0_-3px_8px_rgba(154,107,31,0.25),0_6px_18px_-8px_rgba(77,15,29,0.4)] ring-1 ring-[#d9b25e]/70"
        >
          {initial(groom)}·{initial(bride)}
        </div>

        {hasParents && (
          <div className="mt-8 grid grid-cols-2 divide-x divide-[#d9b25e]/60">
            {[
              { label: t("groomSide"), names: traditional.groomParents },
              { label: t("brideSide"), names: traditional.brideParents },
            ].map((side) => (
              <div key={side.label} className="px-3">
                <p className="text-xs text-gold-ink">{side.label}</p>
                {side.names.map((n) => (
                  <p key={n} className="mt-1 font-display text-sm leading-loose text-[#6b1a2b] sm:text-lg">
                    {n}
                  </p>
                ))}
              </div>
            ))}
          </div>
        )}

        <h2 id="traditional-title" className="text-gold-foil mt-10 font-display text-3xl leading-loose sm:text-4xl">
          {t("invite")}
        </h2>
        <p className="mx-auto mt-3 max-w-xl leading-loose text-foreground/80">{t("intro")}</p>

        <div aria-hidden="true" className="mt-6 flex items-center justify-center">
          <PlaqueOrnament className="-mr-2 h-10 w-16" />
          <LotusMark className="h-8 w-11 text-[#c9973a]" />
          <PlaqueOrnament className="-ml-2 h-10 w-16 -scale-x-100" />
        </div>

        <div className="mt-4 space-y-1">
          <p className="text-sm text-gold-ink">{t("son")}</p>
          <p className="font-display text-3xl leading-loose text-[#6b1a2b] sm:text-4xl">{name(groom)}</p>
          {other(groom) && <p className="text-xs tracking-[0.3em] text-muted-foreground uppercase">{other(groom)}</p>}
        </div>
        <div className="mx-auto my-5 flex max-w-xs items-center gap-3">
          <span className="h-px flex-1 bg-[#d9b25e]" />
          <span className="text-gold-foil font-display text-lg leading-loose">{t("pairedWith")}</span>
          <span className="h-px flex-1 bg-[#d9b25e]" />
        </div>
        <div className="space-y-1">
          <p className="text-sm text-gold-ink">{t("daughter")}</p>
          <p className="font-display text-3xl leading-loose text-[#6b1a2b] sm:text-4xl">{name(bride)}</p>
          {other(bride) && <p className="text-xs tracking-[0.3em] text-muted-foreground uppercase">{other(bride)}</p>}
        </div>

        {weddingDate && (
          <div className="relative mx-auto mt-12 max-w-md rounded-2xl bg-[linear-gradient(160deg,#fffdf8,#f6ecd9)] p-7 shadow-[0_18px_40px_-24px_rgba(77,15,29,0.55)] ring-1 ring-[#d9b25e]/70">
            <div aria-hidden="true" className="pointer-events-none absolute inset-2 rounded-xl border border-[#d9b25e]/50" />
            <LotusMark className="mx-auto h-8 w-12 text-[#c9973a]" />
            <p className="mt-1 text-sm text-gold-ink">{weekday}</p>
            <p className="text-gold-foil font-display text-7xl leading-tight">{kh ? khmerDigits(day ?? "") : day}</p>
            <p className="font-display text-xl leading-loose text-[#6b1a2b]">{monthYear}</p>
            <KbachDivider className="mx-auto mt-2 w-44 text-[#c9973a]" />
            {traditional.lunarDate && <p className="mt-2 leading-loose text-foreground/85">{traditional.lunarDate}</p>}
            <p className="text-sm leading-loose text-muted-foreground">{traditional.lunarDate ? t("correspondsTo", { date: fullDate ?? "" }) : fullDate}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-2 text-sm">
              {hasEvents && (
                <a href={`/api/public/calendar?locale=${locale}`} className="ticket-satin inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[#fbf3e4] ring-1 ring-[#d8b45e]/70 hover:brightness-110">
                  <CalendarPlus className="size-4" aria-hidden /> {t("addToCalendar")}
                </a>
              )}
              <a
                href={googleCalendarUrl({ id: "wedding", title: t("weddingTitle", { names: couple }), description: "", startsAt: weddingDate, endsAt: null, location: "" })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#d9b25e] px-4 py-2 text-[#6b1a2b] hover:bg-[#fffaf0]"
              >
                {t("googleCalendar")}
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
