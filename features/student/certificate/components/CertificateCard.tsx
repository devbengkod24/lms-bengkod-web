import Link from "next/link";
import { CertificateBadge } from "./CertificateBadge";
import { CertificateIllustration } from "./CertificateIllustration";
import type { StudentCertificate } from "../services/certificates";
import { certificateValidity } from "../validity";
import { CopyCertificateValue, DownloadCertificate, formatCertificateDate } from "./CertificateActions";

export function CertificateCard({ certificate, page }: { certificate: StudentCertificate; page?: number }) {
  const name = certificate.path?.name?.trim();
  const code = certificate.certificate_code?.trim();
  const validity = certificateValidity(certificate.expires_at, Date.now());
  const href = `/dashboard/student/sertifikat/${certificate.id}${page ? "?page=" + page : ""}`;

  return (
    <li className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-white transition-shadow hover:border-navy100 hover:shadow-md">
      <CertificateIllustration name={name} />
      <div className="flex flex-1 flex-col gap-4 p-4 lg:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h2 className="!text-base font-bold leading-6 text-ink [overflow-wrap:anywhere]">{name || "Nama sertifikat belum tersedia"}</h2>
          <CertificateBadge certificate={certificate} />
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Kode sertifikat</div>
          {code ? (
            <div className="flex items-center gap-1">
              <code className="break-all text-[13px] font-medium text-navy800">{code}</code>
              <CopyCertificateValue compact value={code} label="Salin kode" />
            </div>
          ) : <p className="mt-1 !text-sm text-muted-foreground">Belum tersedia</p>}
        </div>
        <dl className="mt-auto grid grid-cols-2 gap-2 border-t border-slate-100 pt-4 text-xs text-muted-foreground">
          <div>
            <dt>Diterbitkan</dt>
            <dd className="mt-1 text-[13px] font-medium text-ink">{formatCertificateDate(certificate.created_at)}</dd>
          </div>
          <div>
            <dt>Berlaku hingga</dt>
            <dd className="mt-1 text-[13px] font-medium text-ink">
              {validity === "unlimited" ? "Tanpa kedaluwarsa" : formatCertificateDate(certificate.expires_at)}
            </dd>
          </div>
        </dl>
        <div className="flex flex-wrap items-center gap-2">
          <DownloadCertificate forList url={certificate.certificate_url} />
          <Link href={href} className="inline-flex h-10 flex-1 items-center justify-center whitespace-nowrap rounded-[10px] border border-slate-300 px-3 text-sm font-medium text-navy800 hover:bg-navy50">
            Lihat Detail
          </Link>
        </div>
      </div>
    </li>
  );
}
