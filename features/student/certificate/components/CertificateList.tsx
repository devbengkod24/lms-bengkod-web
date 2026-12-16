"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { RiAwardLine } from "@remixicon/react";
import Pagination from "@/features/shared/components/PaginationCustom";
import { StudentDataState, StudentPageHeader, StudentSearch } from "@/features/student/dashboard-ui";
import { CopyCertificateValue, DownloadCertificate, formatCertificateDate } from "./CertificateActions";
import { getCertificates } from "../services/certificates";

export function CertificateList() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState(false);
  const [result, setResult] = useState<Awaited<ReturnType<typeof getCertificates>> | null>(null);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      getCertificates(search, page).then((next) => {
        if (active) setResult(next);
      }).catch(() => { if (active) setError(true); });
    }, 300);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, page, attempt]);

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-line bg-surface p-5 sm:p-6">
        <StudentPageHeader title="Sertifikat Saya" description="Lihat sertifikat yang diterbitkan setelah Anda menyelesaikan learning path." actions={
          <StudentSearch value={search} placeholder="Cari nama jalur…" aria-label="Cari sertifikat berdasarkan nama jalur"
            onChange={(event) => {
              setResult(null);
              setError(false);
              setPage(1);
              setSearch(event.target.value);
            }}
          />
        } />
      </section>
      {error ? <StudentDataState state="error" message="Sertifikat gagal dimuat. Periksa koneksi dan coba lagi." retry={() => {
        setError(false);
        setAttempt((value) => value + 1);
      }} /> : !result ? <StudentDataState state="loading" message="Memuat sertifikat…" />
        : result.certificates.length === 0 ? <StudentDataState state="empty" message={search ? "Tidak ada sertifikat yang cocok dengan pencarian." : "Belum ada sertifikat. Selesaikan learning path untuk mendapatkannya."} />
          : (
            <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {result.certificates.map((certificate) => (
                <li key={certificate.id} className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-surface">
                  <div className="flex min-h-24 items-center justify-center bg-navy50">
                    <RiAwardLine aria-hidden="true" className="size-12 rounded-xl bg-surface p-2.5 text-navy800" />
                  </div>
                  <div className="flex flex-1 flex-col gap-3 p-4">
                    <h2 className="text-base font-semibold text-ink">{certificate.path?.name ?? "Sertifikat"}</h2>
                    <div className="flex flex-wrap items-center gap-2">
                      <code className="break-all rounded bg-canvas px-2 py-1 text-xs text-navy800">{certificate.certificate_code}</code>
                      <CopyCertificateValue value={certificate.certificate_code} label="Salin" />
                    </div>
                    <dl className="mb-2 grid grid-cols-2 gap-3 text-xs">
                      <div><dt className="text-muted-foreground">Diterbitkan</dt><dd className="mt-1 font-medium">{formatCertificateDate(certificate.created_at)}</dd></div>
                      <div><dt className="text-muted-foreground">Berlaku hingga</dt><dd className="mt-1 font-medium">{certificate.expires_at ? formatCertificateDate(certificate.expires_at) : "Tanpa kedaluwarsa"}</dd></div>
                    </dl>
                    <div className="mt-auto flex flex-wrap items-center gap-2">
                      <DownloadCertificate forList url={certificate.certificate_url} />
                      <Link href={`/dashboard/student/sertifikat/${certificate.id}${search ? "" : `?page=${page}`}`} className="inline-flex h-9 flex-1 items-center justify-center rounded-lg border border-slate-300 px-3 text-sm font-medium text-navy800 hover:bg-navy50">Lihat Detail</Link>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
      {result && result.lastPage > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">Halaman {page} dari {result.lastPage} · {result.total} sertifikat</p>
          <Pagination currentPage={page} totalPages={result.lastPage} setCurrentPage={(next) => {
            if (next === page) return;
            setResult(null);
            setPage(next);
          }} />
        </div>
      )}
    </div>
  );
}
