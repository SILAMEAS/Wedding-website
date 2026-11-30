"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PrintButton({ label, className }: { label: string; className?: string }) {
  return (
    <Button className={className} onClick={() => window.print()}>
      <Printer aria-hidden /> {label}
    </Button>
  );
}
