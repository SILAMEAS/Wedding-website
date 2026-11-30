import QRCode from "qrcode";

// Brand colours: deep purple on white. Error correction "Q" (25%) so printed
// codes survive small marks/folds while staying easy to scan.
const OPTIONS = { errorCorrectionLevel: "Q" as const, margin: 2, color: { dark: "#513477", light: "#FFFFFF" } };

export function qrPng(text: string, width = 1024): Promise<Buffer> {
  return QRCode.toBuffer(text, { ...OPTIONS, type: "png", width });
}

export function qrSvg(text: string, dark: string = OPTIONS.color.dark): Promise<string> {
  return QRCode.toString(text, { ...OPTIONS, color: { ...OPTIONS.color, dark }, type: "svg" });
}

export function qrDataUrl(text: string, width = 320): Promise<string> {
  return QRCode.toDataURL(text, { ...OPTIONS, width });
}

/** Vector QR as a data URL: stays sharp at any print size and small enough to inline many on one page. */
export async function qrSvgDataUrl(text: string, dark?: string): Promise<string> {
  return `data:image/svg+xml;base64,${Buffer.from(await qrSvg(text, dark)).toString("base64")}`;
}
