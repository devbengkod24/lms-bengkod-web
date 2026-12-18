"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { RiAwardLine } from "@remixicon/react";
import Pagination from "@/features/shared/components/PaginationCustom";
import { StudentDataState, StudentPageHeader, StudentSearch } from "@/features/student/dashboard-ui";
import { CertificateCard } from "./CertificateCard";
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
      <StudentPageHeader title="Sertifikat Saya" description="Kelola dan unduh sertifikat pencapaian Anda." actions={
        <StudentSearch value={search} placeholder="Cari sertifikat…" aria-label="Cari sertifikat berdasarkan nama Learning Path"
          onChange={(event) => {
            setResult(null);
            setError(false);
            setPage(1);
            setSearch(event.target.value);
          }}
        />
      } />
      {error ? <StudentDataState state="error" message="Sertifikat gagal dimuat. Periksa koneksi dan coba lagi." retry={() => {
        setError(false);
        setAttempt((value) => value + 1);
      }} /> : !result ? <StudentDataState state="loading" message="Memuat sertifikat…" />
        : result.certificates.length === 0 ? (
          <div role="status" className="rounded-2xl border border-line bg-white px-5 py-12 text-center">
            <RiAwardLine aria-hidden="true" className="mx-auto mb-4 size-14 rounded-2xl bg-navy50 p-3 text-navy800" />
            <h2 className="!text-lg font-semibold text-ink">{search ? "Sertifikat tidak ditemukan" : "Belum ada sertifikat"}</h2>
            <p className="mx-auto mt-2 max-w-sm !text-sm text-muted-foreground">
              {search ? "Coba cari dengan nama Learning Path lain." : "Selesaikan Learning Path dan penuhi persyaratan kelulusan untuk mendapatkan sertifikat."}
            </p>
            {!search && (
              <Link href="/dashboard/student/learning-path" className="mt-5 inline-flex h-10 items-center rounded-lg bg-navy800 px-4 text-sm font-medium text-white hover:bg-navy700">
                Jelajahi Learning Path
              </Link>
            )}
          </div>
        ) : (
          <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {result.certificates.map(certificate => (
              <CertificateCard key={certificate.id} certificate={certificate} page={search ? undefined : page} />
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
