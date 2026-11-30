import { WEDDING_TIME_ZONE } from "@/i18n/locales";

/**
 * Traditional Khmer date/time wording for printed invitations, e.g.
 *   ថ្ងៃសុក្រ ទី១៥ ខែមករា ឆ្នាំ២០២៧
 *   ម៉ោង ៥:៣០ ល្ងាច
 * Always in wedding time (Asia/Phnom_Penh) and with Khmer numerals.
 */

const KHMER_DIGITS = ["០", "១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩"];

/** Replaces ASCII digits with Khmer digits: 2027 → ២០២៧. Other characters are kept. */
export function khmerDigits(value: number | string): string {
  return String(value).replace(/[0-9]/g, (d) => KHMER_DIGITS[Number(d)]!);
}

function parts(date: Date, options: Intl.DateTimeFormatOptions): Record<string, string> {
  const out: Record<string, string> = {};
  for (const p of new Intl.DateTimeFormat("km-KH", { timeZone: WEDDING_TIME_ZONE, ...options }).formatToParts(date)) {
    out[p.type] = p.value;
  }
  return out;
}

/** ថ្ងៃសុក្រ ទី១៥ ខែមករា ឆ្នាំ២០២៧ */
export function formatKhmerDate(date: Date): string {
  const p = parts(date, { weekday: "long", day: "numeric", month: "long", year: "numeric", numberingSystem: "latn" });
  return `ថ្ងៃ${p.weekday} ទី${khmerDigits(p.day ?? "")} ខែ${p.month} ឆ្នាំ${khmerDigits(p.year ?? "")}`;
}

/** Part of the day as said in Khmer: ព្រឹក (morning) … យប់ (night). Takes a 0–23 hour. */
export function khmerDayPeriod(hour: number): string {
  if (hour < 12) return "ព្រឹក";
  if (hour === 12) return "ថ្ងៃត្រង់";
  if (hour < 17) return "រសៀល";
  if (hour < 19) return "ល្ងាច";
  return "យប់";
}

/** ម៉ោង ៥:៣០ ល្ងាច */
export function formatKhmerTime(date: Date): string {
  const p = parts(date, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", numberingSystem: "latn" });
  const hour = Number(p.hour) % 24;
  const h12 = hour % 12 || 12;
  return `ម៉ោង ${khmerDigits(h12)}:${khmerDigits(p.minute ?? "00")} ${khmerDayPeriod(hour)}`;
}
