import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import { WeddingTicket } from "@/components/wedding/wedding-ticket";
import { defaultLocale } from "@/i18n/locales";
import { displayName } from "@/lib/names";
import { qrSvgDataUrl } from "@/lib/qr";
import { TICKET_QR_COLOR } from "@/components/wedding/wedding-ticket";
import { requireAdmin } from "@/server/policies/admin";
import { getInvitation, revealInvitationLink } from "@/server/services/invitation.service";
import { loadTicketKit, parseTicketLang, parseTicketPhoto } from "../../ticket-kit";
import { TicketToolbar } from "../../ticket-toolbar";

/** e.g. "ticket-Sok-Dara.png" (Khmer names kept; characters not allowed in file names removed). */
function ticketFilename(name: string): string {
  const safe = name.replace(/[\\/:*?"<>|]/g, "").trim().replace(/\s+/g, "-").slice(0, 60);
  return `ticket-${safe || "guest"}.png`;
}

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("Admin.invitations"))("print") };
}

/** Printable wedding ticket. Rendering it decrypts the link, so it is audited like a QR download. */
export default async function PrintInvitationPage({ params, searchParams }: PageProps<"/admin/invitations/[id]/print">) {
  const ctx = await requireAdmin();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const sp = await searchParams;
  const lang = parseTicketLang(sp.lang);
  const withPhoto = parseTicketPhoto(sp.photo);
  // revealInvitationLink refuses missing/revoked invitations and ones without a live token.
  const [inv, { url, locale: linkLocale }] = await Promise.all([
    getInvitation(ctx, id),
    revealInvitationLink(ctx, id, defaultLocale, "qr_download"),
  ]).catch(() => notFound());
  // The QR always opens the guest's own language; only the printed card can be switched.
  const locale = lang ?? linkLocale;
  const [qr, kit] = await Promise.all([qrSvgDataUrl(url, TICKET_QR_COLOR), loadTicketKit(locale)]);
  const owner = inv.type === "INDIVIDUAL" ? inv.guest : inv.group;
  const guestName = owner ? displayName(owner, locale) : "";

  return (
    <div className="bg-background px-2 py-6 sm:px-6 print:p-0">
      <style>{"@page { size: A4 portrait; margin: 10mm; }"}</style>
      <TicketToolbar basePath={`/admin/invitations/${id}/print`} lang={lang} photo={{ on: withPhoto, available: !!kit.photo }} download={{ targetId: "ticket", filename: ticketFilename(guestName) }} />
      <WeddingTicket
        locale={locale}
        id="ticket"
        guestName={guestName}
        qrSrc={qr}
        {...kit.content}
        labels={kit.labelsFor(inv.capacity)}
        photo={withPhoto ? kit.photo : null}
      />
    </div>
  );
}
