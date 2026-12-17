"use client";

import { useCertificateDetail } from "../hooks/useCertificateDetail";
import Link from "next/link";
import { RiArrowLeftLine, RiAwardLine } from "@remixicon/react";
import { StudentDataState, StudentPageHeader } from "@/features/student/dashboard-ui";
import { CopyCertificateValue, DownloadCertificate, formatCertificateDate } from "./CertificateActions";

export function CertificateDetail({ id, preferredPage }: { id: string; preferredPage: number }) {
  const { certificate, owner, state, setState, setAttempt, verifyPath } = useCertificateDetail(id, preferredPage);

  return (
    <div className="space-y-5">
      <Link href="/dashboard/student/sertifikat" className="inline-flex items-center gap-2 text-sm font-medium text-navy800 hover:underline">
        <RiArrowLeftLine className="size-4" aria-hidden="true" /> Sertifikat Saya
      </Link>
      {state === "loading" ? <StudentDataState state="loading" message="Memuat detail sertifikat…" />
        : state === "error" ? <StudentDataState state="error" message="Detail sertifikat gagal dimuat. Periksa koneksi dan coba lagi." retry={() => {
          setState("loading");
          setAttempt((value) => value + 1);
        }} /> : !certificate ? <StudentDataState state="empty" message="Sertifikat ini tidak ditemukan pada akun Anda." />
          : (
            <>
              <section className="rounded-xl border border-line bg-surface p-5 sm:p-6">
                <RiAwardLine aria-hidden="true" className="mb-3 size-11 rounded-xl bg-navy50 p-2 text-navy800" />
                <StudentPageHeader title={certificate.path?.name ?? "Detail Sertifikat"} description="Sertifikat penyelesaian learning path Bengkel Koding." actions={
                  <div className="flex flex-wrap gap-2">
                    <CopyCertificateValue value={verifyPath} label="Salin Link Verifikasi" isLink />
                    <DownloadCertificate url={certificate.certificate_url} />
                  </div>
                } />
              </section>
              <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)]">
                <div className="rounded-xl border border-line bg-surface p-4">
                  <div className="grid aspect-[1.7] place-content-center justify-items-center gap-3 rounded-lg border border-navy100 bg-navy50 p-4 text-center">
                    <RiAwardLine aria-hidden="true" className="size-12 rounded-xl bg-surface p-2 text-navy800" />
                    <p className="font-semibold text-ink">{certificate.path?.name ?? "Sertifikat"}</p>
                    <p className="break-all font-mono text-xs text-muted-foreground">{certificate.certificate_code}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <section className="space-y-4 rounded-xl border border-line bg-surface p-5">
                <h2 className="text-base font-semibold text-ink">Informasi Sertifikat</h2>
                <dl className="grid gap-4 text-sm sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <dt className="text-muted-foreground">Kode Sertifikat</dt>
                    <dd className="mt-1 flex flex-wrap items-center gap-2">
                      <code className="break-all rounded bg-canvas px-2 py-1 text-navy800">{certificate.certificate_code || "—"}</code>
                      <CopyCertificateValue label="Salin Kode" value={certificate.certificate_code} />
                    </dd>
                  </div>
                  <div><dt className="text-muted-foreground">Pemilik</dt><dd className="font-medium">{owner.name || "—"}</dd></div>
                  <div><dt className="text-muted-foreground">NIM</dt><dd className="font-mono">{owner.identity_code || "—"}</dd></div>
                  <div><dt className="text-muted-foreground">Tanggal Terbit</dt><dd className="font-medium">{formatCertificateDate(certificate.created_at)}</dd></div>
                  <div><dt className="text-muted-foreground">Berlaku Hingga</dt><dd className="font-medium">{certificate.expires_at ? formatCertificateDate(certificate.expires_at) : "Tanpa kedaluwarsa"}</dd></div>
                </dl>
              </section>
              {verifyPath && <aside className="rounded-xl border border-navy100 bg-navy50 p-5 text-sm text-text">
                <h2 className="text-base font-semibold text-ink">Cara Memeriksa Keaslian</h2>
                <p className="mt-1">Buka halaman verifikasi untuk memeriksa status sertifikat dengan kode yang tercantum.</p>
                <Link href={verifyPath} className="mt-2 inline-block font-medium text-navy800 underline">Verifikasi Sertifikat</Link>
              </aside>}
                </div>
              </div>
            </>
          )}
    </div>
  );
}
