import { type AppLocale, htmlLang } from "@/i18n/locales";
import { formatDate, formatTime } from "@/lib/dates";
import { formatKhmerDate, formatKhmerTime, khmerDigits } from "@/lib/khmer-date";
import { cn } from "@/lib/utils";
import { GoldGradientDefs, KbachCorner, KbachDivider, kbachBandStyle, LotusMark, PlaqueOrnament } from "./kbach";

/** QR colour on the ticket: deep burgundy to match the stub (dark enough for any scanner). */
export const TICKET_QR_COLOR = "#4d0f1d";

export type TicketEvent = { id: string; title: string; startsAt: Date; venue: string | null };

export type TicketLabels = {
  title: string;
  invite: string;
  honour: string;
  groom: string;
  bride: string;
  and: string;
  programme: string;
  dateTba: string;
  blessing: string;
  admission: string;
  guests: string;
  /** Already formatted, e.g. "៤ នាក់" / "4". */
  seats: string;
  scan: string;
  keep: string;
  qrAlt: string;
};

export type WeddingTicketProps = {
  locale: AppLocale;
  guestName: string;
  qrSrc: string;
  groomName: string;
  brideName: string;
  date: Date | null;
  events: TicketEvent[];
  labels: TicketLabels;
  className?: string;
  /** DOM id, e.g. for saving the ticket as an image. */
  id?: string;
  /** Couple's photo behind the card (the invitation's hero image); omit for the plain ivory card. */
  photo?: string | null;
  /** Khmer lunar date as entered by the couple (shown under the date). */
  lunarDate?: string;
};

function dateText(date: Date, locale: AppLocale) {
  return locale === "kh" ? formatKhmerDate(date) : formatDate(date, locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

function timeText(date: Date, locale: AppLocale) {
  return locale === "kh" ? formatKhmerTime(date) : formatTime(date, locale);
}

export function formatSeats(count: number, locale: AppLocale) {
  return locale === "kh" ? khmerDigits(count) : String(count);
}

/**
 * Printable wedding ticket in a traditional Khmer style: a cream silk card with a
 * fine gold frame and kbach corners, a burgundy satin ribbon with a wax seal,
 * glowing gold Moul lettering, the guest's name on a gold-framed plaque, and a
 * burgundy tear-off stub carrying the personal QR code used for check-in.
 *
 * Landscape (card | stub) from the `sm` breakpoint — which includes A4 print —
 * and stacked on phones. The notches are "cut" with the page background, so
 * place it on bg-background.
 */
export function WeddingTicket({ locale, guestName, qrSrc, groomName, brideName, date, events, labels, className, id, photo, lunarDate }: WeddingTicketProps) {
  // Moul and Battambang ship their own heavy Latin glyphs, so English tickets use the Cormorant serif.
  const title = locale === "kh" ? "font-ticket-title" : "font-serif font-semibold";
  const burgundy = "text-[#6b1a2b]";
  return (
    <article
      id={id}
      lang={htmlLang(locale)}
      className={cn(
        locale === "kh" ? "font-ticket" : "font-serif",
        "wedding-ticket relative mx-auto grid w-full max-w-[52rem] overflow-hidden rounded-2xl text-[#3b2417] shadow-[0_18px_50px_-20px_rgba(77,15,29,0.55)] ring-1 ring-[#c9a24e]/70 break-inside-avoid sm:grid-cols-[1fr_15rem] print:max-w-none print:shadow-none",
        className,
      )}
    >
      <GoldGradientDefs />
      {/* ---------------- main card: cream silk ---------------- */}
      <section className="ticket-silk relative isolate overflow-hidden px-8 pt-8 pb-7 text-center sm:px-14 print:pt-6 print:pb-5">
        {photo && (
          // the couple's photo as a faint watermark under the silk
          // eslint-disable-next-line @next/next/no-img-element -- printable card: a plain img prints and exports reliably
          <img src={photo} alt="" className="absolute inset-0 -z-10 size-full object-cover opacity-[0.16] mix-blend-multiply" />
        )}
        <div aria-hidden="true" className="absolute inset-3 rounded-xl border border-[#c9a24e]/90" />
        <div aria-hidden="true" className="absolute inset-[17px] rounded-[10px] border border-[#c9a24e]/45" />
        <KbachCorner className="absolute top-1.5 left-1.5 size-16 text-[#c79a3e]" />
        <KbachCorner className="absolute top-1.5 right-1.5 size-16 -scale-x-100 text-[#c79a3e]" />
        <KbachCorner className="absolute bottom-1.5 left-1.5 size-16 -scale-y-100 text-[#c79a3e]" />
        <KbachCorner className="absolute right-1.5 bottom-1.5 size-16 rotate-180 text-[#c79a3e]" />

        <div className="relative">
          <div aria-hidden="true" className="flex items-center justify-center">
            <PlaqueOrnament className="-mr-1.5 h-8 w-12" />
            <LotusMark className="h-7 w-10 text-[#c79a3e]" />
            <PlaqueOrnament className="-ml-1.5 h-8 w-12 -scale-x-100" />
          </div>
          <h2 className={`${title} text-gold-foil text-base leading-loose sm:text-lg`}>{labels.title}</h2>
          <p className={`${title} text-[1.7rem] leading-loose sm:text-[2rem]`}>
            <span className="text-gold-foil">{groomName}</span> <span className={`text-xl ${burgundy}`}>{labels.and}</span>{" "}
            <span className="text-gold-foil">{brideName}</span>
          </p>
        </div>

        {/* burgundy satin ribbon with a wax seal, edge to edge */}
        <div aria-hidden="true" className="ticket-satin relative -mx-8 my-3 h-7 border-y border-[#d8b45e]/80 sm:-mx-14">
          <div className="ticket-seal absolute top-1/2 left-1/2 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full ring-1 ring-[#e6c97a]/70">
            <div className="flex size-9 items-center justify-center rounded-full border border-dashed border-[#e6c97a]/80">
              <LotusMark className="h-4 w-6 text-[#f0d27e]" />
            </div>
          </div>
        </div>

        <div className="relative">
          <p className={`mt-1 text-sm leading-relaxed ${burgundy}`}>{labels.invite}</p>
          {/* guest-name plaque between two gold kbach ornaments */}
          <div className="mx-auto flex max-w-md items-center justify-center">
            <PlaqueOrnament className="-mr-3 h-11 w-16 shrink-0 sm:h-12 sm:w-[4.5rem]" />
            <p
              className={`${title} relative min-w-0 rounded-full border-2 border-[#c9a24e] bg-[#fffdf8] px-5 py-0.5 text-lg leading-loose ${burgundy} shadow-[inset_0_0_0_3px_#fffdf8,inset_0_0_0_4px_rgba(201,162,78,0.55),0_3px_10px_-4px_rgba(77,15,29,0.35)] sm:text-xl`}
            >
              {guestName}
            </p>
            <PlaqueOrnament className="-ml-3 h-11 w-16 shrink-0 -scale-x-100 sm:h-12 sm:w-[4.5rem]" />
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-[#5b3a24]">{labels.honour}</p>

          <KbachDivider className="mx-auto mt-1 w-44 text-[#c79a3e]" />
          <p className={`text-base leading-relaxed font-bold ${burgundy}`}>{date ? dateText(date, locale) : labels.dateTba}</p>
          {lunarDate && <p className="text-xs leading-relaxed text-[#6f4a2e]">{lunarDate}</p>}

          {events.length > 0 && (
            <div className="mx-auto mt-1.5 max-w-md">
              <p className="sr-only">{labels.programme}</p>
              <ul className="space-y-0.5 text-sm leading-relaxed">
                {events.map((e) => (
                  <li key={e.id} className="grid grid-cols-[auto_1fr] items-baseline gap-3 text-left">
                    <span className="font-bold whitespace-nowrap text-[#9a6b1f]">{timeText(e.startsAt, locale)}</span>
                    <span className="truncate">
                      {e.title}
                      {e.venue && <span className="text-[#7a5a3c]"> · {e.venue}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#6f4a2e] italic">{labels.blessing}</p>
        </div>
      </section>

      {/* ---------------- tear-off stub: burgundy satin ---------------- */}
      <aside className="ticket-satin-panel relative flex flex-col items-center justify-center gap-2.5 border-dashed border-[#d8b45e]/80 px-6 py-9 text-center text-[#fbf3e4] max-sm:border-t-2 sm:border-l-2 print:py-6">
        {/* notches where the stub tears off */}
        <span aria-hidden="true" className="absolute -top-3.5 -left-3.5 size-7 rounded-full bg-background" />
        <span aria-hidden="true" className="absolute size-7 rounded-full bg-background max-sm:-top-3.5 max-sm:-right-3.5 sm:-bottom-3.5 sm:-left-3.5" />
        <div aria-hidden="true" className="absolute inset-x-0 top-2 h-3" style={kbachBandStyle} />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-2 h-3" style={kbachBandStyle} />

        <LotusMark className="h-6 w-9 text-[#e6c06a]" />
        <p className={`${title} text-gold-foil text-base leading-loose`}>{labels.admission}</p>
        <div className="rounded-xl bg-white p-2 shadow-[0_0_0_5px_rgba(216,180,94,0.25)] ring-2 ring-[#d8b45e]">
          {/* eslint-disable-next-line @next/next/no-img-element -- QR generated server-side as a data URL */}
          <img src={qrSrc} alt={labels.qrAlt} width={160} height={160} className="size-36 sm:size-40" />
        </div>
        <p className={`max-w-[12rem] ${title} text-sm leading-loose break-words`}>{guestName}</p>
        <p className="flex items-baseline gap-2 text-sm">
          <span className="text-[#e6c06a]">{labels.guests}</span>
          <span className="font-bold">{labels.seats}</span>
        </p>
        <p className="max-w-[12rem] text-[11px] leading-relaxed text-[#fbf3e4]/85">{labels.scan}</p>
        <p className="max-w-[12rem] text-[10px] leading-relaxed text-[#e6c06a]/90">{labels.keep}</p>
      </aside>
    </article>
  );
}
