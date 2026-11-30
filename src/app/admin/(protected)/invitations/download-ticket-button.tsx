"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

/**
 * Saves the ticket on screen as a high-resolution PNG (to send by Telegram or
 * print elsewhere). Rendered by the browser itself, so Khmer text is shaped
 * exactly as on screen, with the same fonts.
 */
export function DownloadTicketButton({ targetId, filename, label, errorLabel }: { targetId: string; filename: string; label: string; errorLabel: string }) {
  const [busy, setBusy] = useState(false);

  async function download() {
    const node = document.getElementById(targetId);
    if (!node) return;
    setBusy(true);
    try {
      const { toPng } = await import("html-to-image");
      await document.fonts.ready;
      // Exact size, and no centring margin inside the snapshot (it would shift and crop the image).
      const options = {
        pixelRatio: 3,
        cacheBust: true,
        backgroundColor: "#ffffff",
        width: node.offsetWidth,
        height: node.offsetHeight,
        style: { margin: "0" },
      };
      await toPng(node, options); // first pass loads fonts/images into the capture (Safari needs it)
      const dataUrl = await toPng(node, options);
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = filename;
      a.click();
    } catch {
      toast.error(errorLabel);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button variant="outline" disabled={busy} onClick={() => void download()}>
      <Download aria-hidden /> {busy ? "…" : label}
    </Button>
  );
}
