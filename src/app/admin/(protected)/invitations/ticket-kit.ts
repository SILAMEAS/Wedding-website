import "server-only";
import { getTranslations } from "next-intl/server";
import { formatSeats, type TicketEvent, type TicketLabels } from "@/components/wedding/wedding-ticket";
import { type AppLocale, isAppLocale } from "@/i18n/locales";
import { prisma } from "@/lib/prisma/client";
import { pickLocalized } from "@/lib/validation/localized";
import { imageRefs } from "@/server/services/media.service";
import { getPublicEvents, getSiteBasics } from "@/server/services/public-content.service";

/** Most events that fit on the card; the full programme is on the invitation page. */
const MAX_TICKET_EVENTS = 3;

/** `?lang=kh|en` overrides the ticket language; anything else means "each guest's own language". */
export function parseTicketLang(value: string | string[] | undefined): AppLocale | null {
  return isAppLocale(value) ? value : null;
}

/** `?photo=0` prints the plain ivory card (less ink); default shows the couple's photo when there is one. */
export function parseTicketPhoto(value: string | string[] | undefined): boolean {
  return value !== "0";
}

/** The couple's photo (the invitation's hero image) and the lunar date, if set. */
async function ticketExtras(locale: AppLocale): Promise<{ photo: string | null; lunarDate: string }> {
  const s = await prisma.weddingSettings.findUnique({ where: { id: 1 }, select: { heroAssetId: true, story: true } });
  const lunarDate = pickLocalized((s?.story as Record<string, unknown> | null)?.lunarDate, locale).text;
  if (!s?.heroAssetId) return { photo: null, lunarDate };
  return { photo: (await imageRefs([s.heroAssetId], 1200)).get(s.heroAssetId)?.src ?? null, lunarDate };
}

/** Everything a ticket needs in one language: wedding content plus labels. */
export async function loadTicketKit(locale: AppLocale) {
  const [t, ta, basics, events, extras] = await Promise.all([
    getTranslations({ locale, namespace: "Ticket" }),
    getTranslations({ locale, namespace: "Admin.invitations" }),
    getSiteBasics(locale),
    getPublicEvents(locale),
    ticketExtras(locale),
  ]);
  const ticketEvents: TicketEvent[] = events
    .slice(0, MAX_TICKET_EVENTS)
    .map((e) => ({ id: e.id, title: e.title, startsAt: e.startsAt, venue: e.location?.name ?? null }));

  return {
    content: {
      groomName: basics.groomName,
      brideName: basics.brideName,
      date: basics.weddingDate ?? events[0]?.startsAt ?? null,
      events: ticketEvents,
      lunarDate: extras.lunarDate,
    },
    photo: extras.photo,
    labelsFor(seats: number): TicketLabels {
      return {
        title: t("title"),
        invite: t("invite"),
        honour: t("honour"),
        groom: t("groom"),
        bride: t("bride"),
        and: t("and"),
        programme: t("programme"),
        dateTba: t("dateTba"),
        blessing: t("blessing"),
        admission: t("admission"),
        guests: t("guests"),
        seats: t("seatsValue", { count: formatSeats(seats, locale) }),
        scan: t("scan"),
        keep: t("keep"),
        qrAlt: ta("qr"),
      };
    },
  };
}

export type TicketKit = Awaited<ReturnType<typeof loadTicketKit>>;
