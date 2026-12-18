"use client";

import { useEffect, useRef, useState } from "react";
import { certificatePdfUrl } from "../validity";
import { CertificateIllustration } from "./CertificateIllustration";

export function CertificatePreview({ url, name }: { url?: string | null; name?: string }) {
  const pdf = certificatePdfUrl(url);
  const [failed, setFailed] = useState(false);
  const [illustration, setIllustration] = useState(false);
  const placeholder = useRef<HTMLDivElement>(null);
  const canPreview = pdf && !failed && typeof navigator !== "undefined" && navigator.pdfViewerEnabled !== false;
  const showingPdf = Boolean(canPreview && !illustration);

  useEffect(() => {
    if (!showingPdf || !placeholder.current) return;
    // Beberapa browser menampilkan isi cadangan object tanpa mengirim event error.
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.height > 0) setFailed(true);
    });
    observer.observe(placeholder.current);
    return () => observer.disconnect();
  }, [showingPdf]);

  const fallback = (
    <div>
      <CertificateIllustration name={name} large />
      <p className="border-t border-line px-4 py-3 text-center !text-xs text-muted-foreground">
        Pratinjau ilustratif · {pdf ? "Gunakan Unduh PDF untuk melihat dokumen asli." : "PDF belum tersedia."}
      </p>
    </div>
  );

  return (
    <section aria-label="Pratinjau sertifikat" className="min-w-0 overflow-hidden rounded-2xl border border-line bg-white">
      {pdf && showingPdf ? (
        <object
          data={pdf + (pdf.includes("#") ? "" : "#view=Fit&toolbar=0&navpanes=0")}
          type="application/pdf"
          aria-label={`PDF sertifikat ${name || ""}`}
          onError={() => setFailed(true)}
          className="block aspect-[1.4] min-h-64 w-full bg-slate-100"
        >
          <div ref={placeholder}>{fallback}</div>
        </object>
      ) : fallback}
      {canPreview && (
        <div className="flex items-center justify-between gap-2 border-t border-line px-4 py-3 text-xs">
          <span className="text-muted-foreground">{illustration ? "Ilustrasi" : "Pratinjau PDF"}</span>
          <button type="button" className="font-medium text-navy800 hover:underline" onClick={() => setIllustration(!illustration)}>
            {illustration ? "Tampilkan PDF" : "Tampilkan ilustrasi"}
          </button>
        </div>
      )}
    </section>
  );
}
