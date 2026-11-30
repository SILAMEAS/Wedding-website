import Link from "next/link";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import type { AppLocale } from "@/i18n/locales";
import { cn } from "@/lib/utils";
import { DownloadTicketButton } from "./download-ticket-button";
import { PrintButton } from "./print-button";

/** Screen-only controls above printable tickets: ticket language, download / print buttons, printing tips. */
export async function TicketToolbar({
  basePath,
  lang,
  photo,
  download,
  children,
}: {
  basePath: string;
  lang: AppLocale | null;
  /** Photo background on/off (shown only when the wedding has a photo). */
  photo?: { on: boolean; available: boolean };
  /** Offer "Download image" for the ticket with this DOM id. */
  download?: { targetId: string; filename: string };
  children?: ReactNode;
}) {
  const t = await getTranslations("Admin.invitations");
  const href = (l: AppLocale | null, withPhoto: boolean) => {
    const sp = new URLSearchParams();
    if (l) sp.set("lang", l);
    if (!withPhoto) sp.set("photo", "0");
    const q = sp.toString();
    return q ? `${basePath}?${q}` : basePath;
  };
  const photoOn = photo?.on ?? true;
  const pill = (active: boolean) => cn("rounded-full border px-3 py-1 transition-colors", active ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted");
  const options: { value: AppLocale | null; label: string; lang?: string }[] = [
    { value: null, label: t("langGuest") },
    { value: "kh", label: "ខ្មែរ", lang: "km" },
    { value: "en", label: "English", lang: "en" },
  ];

  return (
    <div className="mx-auto mb-6 flex w-full max-w-[52rem] flex-col gap-3 rounded-xl border border-border bg-background p-4 print:hidden">
      {children}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label={t("ticketLanguage")} className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted-foreground">{t("ticketLanguage")}</span>
          {options.map((o) => {
            const active = lang === o.value;
            return (
              <Link
                key={o.value ?? "guest"}
                href={href(o.value, photoOn)}
                // Rendering a ticket decrypts the link and is audited: never prefetch it.
                prefetch={false}
                replace
                lang={o.lang}
                aria-current={active ? "true" : undefined}
                className={pill(active)}
              >
                {o.label}
              </Link>
            );
          })}
          {photo?.available && (
            <>
              <span className="ml-2 text-muted-foreground">{t("ticketPhoto")}</span>
              {[true, false].map((on) => (
                <Link key={String(on)} href={href(lang, on)} prefetch={false} replace aria-current={photoOn === on ? "true" : undefined} className={pill(photoOn === on)}>
                  {on ? t("ticketPhotoOn") : t("ticketPhotoOff")}
                </Link>
              ))}
            </>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {download && <DownloadTicketButton targetId={download.targetId} filename={download.filename} label={t("downloadTicket")} errorLabel={t("downloadTicketFailed")} />}
          <PrintButton label={t("print")} />
        </div>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">{t("printHint")}</p>
    </div>
  );
}
