import { describe, expect, it } from "vitest";
import { formatKhmerDate, formatKhmerTime, khmerDayPeriod, khmerDigits } from "@/lib/khmer-date";

describe("khmer dates", () => {
  it("converts digits to Khmer numerals", () => {
    expect(khmerDigits(2027)).toBe("២០២៧");
    expect(khmerDigits("05:30")).toBe("០៥:៣០");
  });

  it("formats the date in traditional wording, in Phnom Penh time", () => {
    // 2027-01-15 20:00 UTC is already Saturday 16 January in Phnom Penh (UTC+7).
    expect(formatKhmerDate(new Date("2027-01-15T20:00:00Z"))).toBe("ថ្ងៃសៅរ៍ ទី១៦ ខែមករា ឆ្នាំ២០២៧");
    expect(formatKhmerDate(new Date("2027-01-15T03:00:00Z"))).toBe("ថ្ងៃសុក្រ ទី១៥ ខែមករា ឆ្នាំ២០២៧");
  });

  it("formats the time with a Khmer part of the day", () => {
    expect(formatKhmerTime(new Date("2027-01-15T10:30:00Z"))).toBe("ម៉ោង ៥:៣០ ល្ងាច"); // 17:30
    expect(formatKhmerTime(new Date("2027-01-15T00:00:00Z"))).toBe("ម៉ោង ៧:០០ ព្រឹក"); // 07:00
    expect(formatKhmerTime(new Date("2027-01-15T17:05:00Z"))).toBe("ម៉ោង ១២:០៥ ព្រឹក"); // 00:05
  });

  it("names the parts of the day", () => {
    expect([6, 12, 14, 18, 21].map(khmerDayPeriod)).toEqual(["ព្រឹក", "ថ្ងៃត្រង់", "រសៀល", "ល្ងាច", "យប់"]);
  });
});
