"use client";

import { useState } from "react";
import { RiDownloadLine, RiFileCopyLine } from "@remixicon/react";
import { Button } from "@/features/shared/ui";

export function CopyCertificateValue({ value, label, isLink }: { value: string; label: string; isLink?: boolean }) {
  const [status, setStatus] = useState<"ready" | "copied" | "error">("ready");
  return (
    <Button variant="outline" className={isLink ? "h-[38px] min-w-[167px] gap-1.5 rounded-lg border-slate-300 shadow-none" : "h-7 gap-1.5 rounded-md border-slate-300 px-2 text-xs shadow-none [&_svg]:size-3.5"} aria-live="polite" disabled={!value} onClick={async () => {
      try {
        await navigator.clipboard.writeText(isLink ? new URL(value, window.location.origin).href : value);
        setStatus("copied");
      } catch {
        setStatus("error");
      }
    }}>
      <RiFileCopyLine aria-hidden="true" /> {status === "copied" ? "Tersalin" : status === "error" ? "Gagal menyalin" : label}
    </Button>
  );
}

export function DownloadCertificate({ url, forList = false }: { url?: string | null; forList?: boolean }) {
  const classes = "rounded-lg bg-navy800 shadow-none hover:bg-navy700 " + (forList ? "h-9 flex-[1.75]" : "h-[38px] min-w-[120px]");
  if (!url) return <Button disabled className={classes}><RiDownloadLine aria-hidden="true" /> Unduh PDF</Button>;
  return (
    <Button asChild className={classes}>
      <a href={url} target="_blank" rel="noopener noreferrer"><RiDownloadLine aria-hidden="true" /> Unduh PDF</a>
    </Button>
  );
}

export function formatCertificateDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date.toLocaleDateString("id-ID", { dateStyle: "long" }) : "—";
}
