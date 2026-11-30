import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { WeddingTicket } from "@/components/wedding/wedding-ticket";
import { type AppLocale, defaultLocale, locales } from "@/i18n/locales";
import { displayName } from "@/lib/names";
import { qrSvgDataUrl } from "@/lib/qr";
import { TICKET_QR_COLOR } from "@/components/wedding/wedding-ticket";
import { cn } from "@/lib/utils";
import { requireAdmin } from "@/server/policies/admin";
import { revealActiveLinksForPrint } from "@/server/services/invitation.service";
import { loadTicketKit, parseTicketLang, parseTicketPhoto, type TicketKit } from "../ticket-kit";
import { TicketToolbar } from "../ticket-toolbar";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("Admin.invitations"))("printAllTitle") };
}

/**
 * Every active invitation as a printable ticket, two per A4 sheet.
 * Rendering decrypts every link, so each one is audited as a QR download.
 */
export default async function PrintAllTicketsPage({ searchParams }: PageProps<"/admin/invitations/print-all">) {
  const ctx = await requireAdmin();
  const sp = await searchParams;
  const lang = parseTicketLang(sp.lang);
  const withPhoto = parseTicketPhoto(sp.photo);
  const [t, invitations] = await Promise.all([getTranslations("Admin.invitations"), revealActiveLinksForPrint(ctx, defaultLocale)]);

  const needed = lang ? [lang] : locales.filter((l) => invitations.some((i) => i.locale === l));
  const [kits, qrs] = await Promise.all([
    Promise.all(needed.map(async (l) => [l, await loadTicketKit(l)] as const)).then((e) => new Map<AppLocale, TicketKit>(e)),
    Promise.all(invitations.map((i) => qrSvgDataUrl(i.url, TICKET_QR_COLOR))),
  ]);

  return (
    <div className="bg-background px-2 py-6 sm:px-6 print:p-0">
      <style>{"@page { size: A4 portrait; margin: 10mm; }"}</style>
      <TicketToolbar basePath="/admin/invitations/print-all" lang={lang} photo={{ on: withPhoto, available: [...kits.values()].some((k) => !!k.photo) }}>
        <div>
          <h1 className="font-serif text-2xl text-purple-deep">{t("printAllTitle")}</h1>
          <p className="text-sm text-muted-foreground">{t("printAllCount", { count: invitations.length })}</p>
        </div>
      </TicketToolbar>

      {invitations.length === 0 ? (
        <p className="py-16 text-center text-muted-foreground">{t("printAllEmpty")}</p>
      ) : (
        <div className="space-y-8 print:space-y-0">
          {invitations.map((inv, i) => {
            const locale = lang ?? inv.locale;
            const kit = kits.get(locale)!;
            return (
              // Two tickets per sheet: a page break after every second one.
              <div key={inv.id} className={cn("break-inside-avoid print:pb-[6mm]", i % 2 === 1 && i < invitations.length - 1 && "print:break-after-page")}>
                <WeddingTicket
                  locale={locale}
                  guestName={displayName(inv.owner, locale)}
                  qrSrc={qrs[i]!}
                  {...kit.content}
                  labels={kit.labelsFor(inv.capacity)}
                  photo={withPhoto ? kit.photo : null}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
