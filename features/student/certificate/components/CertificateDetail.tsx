"use client";

import Link from "next/link";
import { RiArrowLeftLine, RiShieldCheckLine } from "@remixicon/react";
import { StudentDataState } from "@/features/student/dashboard-ui";
import { useCertificateDetail } from "../hooks/useCertificateDetail";
import { CopyCertificateValue, DownloadCertificate, formatCertificateDate } from "./CertificateActions";
import { CertificateBadge } from "./CertificateBadge";
import { CertificatePreview } from "./CertificatePreview";

export function CertificateDetail({ id, preferredPage }: { id: string; preferredPage: number }) {
  const { certificate, owner, state, setState, setAttempt, verifyPath } = useCertificateDetail(id, preferredPage);
  const name = certificate?.path?.name?.trim();
  const code = certificate?.certificate_code?.trim();

  return (
    <div className="space-y-5">
      <Link href="/dashboard/student/sertifikat" className="inline-flex items-center gap-2 text-sm font-medium text-navy800 hover:underline">
        <RiArrowLeftLine className="size-4" aria-hidden="true" /> Kembali ke Sertifikat Saya
      </Link>
      {state === "loading" ? <StudentDataState state="loading" message="Memuat detail sertifikat…" />
        : state === "error" ? <StudentDataState state="error" message="Detail sertifikat gagal dimuat. Periksa koneksi dan coba lagi." retry={() => {
          setState("loading");
          setAttempt(value => value + 1);
        }} /> : !certificate ? <StudentDataState state="empty" message="Sertifikat ini tidak ditemukan pada akun Anda." />
          : (
            <div className="grid min-w-0 grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.85fr)_minmax(330px,1fr)]">
              <header className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="!text-2xl font-bold leading-8 text-ink [overflow-wrap:anywhere]">{name || "Detail Sertifikat"}</h1>
                  <CertificateBadge certificate={certificate} />
                </div>
                <p className="mt-1 !text-sm text-muted-foreground">
                  {name ? "Sertifikat penyelesaian Learning Path Bengkel Koding." : "Nama Learning Path belum tersedia."}
                </p>
              </header>
              <CertificatePreview key={certificate.id} name={name} url={certificate.certificate_url} />
              <div className="grid gap-2 sm:grid-cols-2 xl:col-start-2 xl:row-start-1 xl:self-center">
                <DownloadCertificate url={certificate.certificate_url} />
                {verifyPath && code && <CopyCertificateValue value={verifyPath} label="Salin Tautan" isLink />}
              </div>
              <section className="min-w-0 rounded-2xl border border-line bg-white p-5 shadow-sm">
                <h2 className="border-b border-line pb-4 !text-base font-bold text-ink">Informasi Sertifikat</h2>
                <dl className="grid gap-4 pt-4 text-xs text-muted-foreground sm:grid-cols-2 xl:grid-cols-1 [&_dd]:mt-1 [&_dd]:text-sm [&_dd]:font-medium [&_dd]:text-ink [&_dd]:[overflow-wrap:anywhere]">
                  <div><dt>Nama pemilik</dt><dd>{owner.name || "—"}</dd></div>
                  <div><dt>NIM</dt><dd className="font-mono">{owner.identity_code || "—"}</dd></div>
                  <div className="sm:col-span-2 xl:col-span-1">
                    <dt>Kode sertifikat</dt>
                    <dd className="flex items-center gap-1">
                      {code ? (
                        <>
                          <code className="break-all text-[13px] text-navy800">{code}</code>
                          <CopyCertificateValue label="Salin kode" value={code} compact />
                        </>
                      ) : "Belum tersedia"}
                    </dd>
                  </div>
                  <div><dt>Tanggal terbit</dt><dd>{formatCertificateDate(certificate.created_at)}</dd></div>
                  <div><dt>Berlaku hingga</dt><dd>{certificate.expires_at === null ? "Tanpa kedaluwarsa" : formatCertificateDate(certificate.expires_at)}</dd></div>
                </dl>
                {verifyPath && code && (
                  <div className="mt-5 border-t border-line pt-4">
                    <Link href={verifyPath} className="flex min-h-10 items-center justify-center gap-2 rounded-lg border border-navy100 bg-navy50 px-3 text-sm font-semibold text-navy800 hover:bg-navy100">
                      <RiShieldCheckLine className="size-4" aria-hidden="true" />Verifikasi Sertifikat
                    </Link>
                  </div>
                )}
              </section>
            </div>
          )}
    </div>
  );
}
