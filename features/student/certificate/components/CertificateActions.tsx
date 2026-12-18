"use client";

import { useEffect, useState } from "react";
import { RiCheckLine, RiDownloadLine, RiFileCopyLine } from "@remixicon/react";
import { certificatePdfUrl } from "../validity";
import { Button } from "@/features/shared/ui";

export function CopyCertificateValue({ value, label, isLink, compact }: { value: string | null; label: string; isLink?: boolean; compact?: boolean }) {
  const [status, setStatus] = useState<"ready" | "copied" | "error">("ready");
  useEffect(() => {
    if (status === "ready") return;
    const timer = window.setTimeout(() => setStatus("ready"), 2200);
    return () => window.clearTimeout(timer);
  }, [status]);

  const message = status === "copied" ? "Tersalin" : status === "error" ? "Gagal menyalin" : label;
  const Icon = status === "copied" ? RiCheckLine : RiFileCopyLine;
  const classes = compact ? "relative size-8 shrink-0 rounded-lg p-0 text-navy800 hover:bg-navy50"
    : isLink ? "h-10 w-full gap-1.5 rounded-lg border-slate-300 shadow-none"
    : "h-7 gap-1.5 rounded-md border-slate-300 px-2 text-xs shadow-none [&_svg]:size-3.5";

  return (
    <Button variant={compact ? "ghost" : "outline"} className={classes} title={message}
      aria-live="polite" disabled={!value} onClick={async () => {
        if (!value) return;
        try {
          await navigator.clipboard.writeText(isLink ? new URL(value, window.location.origin).href : value);
          setStatus("copied");
        } catch {
          setStatus("error");
        }
      }}>
      <Icon aria-hidden="true" />
      <span className={!compact ? undefined : status === "error"
        ? "absolute bottom-full right-0 rounded-md bg-red-50 px-2 py-1 text-xs text-red-800" : "sr-only"}>
        {message}
      </span>
    </Button>
  );
}

export function DownloadCertificate({ url, forList = false }: { url?: string | null; forList?: boolean }) {
  const pdfUrl = certificatePdfUrl(url);
  const classes = "rounded-lg bg-navy800 shadow-none hover:bg-navy700 " + (forList ? "h-10 flex-[1.25] rounded-[10px] px-3" : "h-10 w-full");
  if (!pdfUrl) return <Button disabled className={classes}>PDF belum tersedia</Button>;
  return (
    <Button asChild className={classes}>
      <a href={pdfUrl} target="_blank" rel="noopener noreferrer"><RiDownloadLine aria-hidden="true" /> Unduh PDF</a>
    </Button>
  );
}

export function formatCertificateDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date.toLocaleDateString("id-ID", { dateStyle: "long", timeZone: "Asia/Jakarta" }) : "—";
}
