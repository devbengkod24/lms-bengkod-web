"use client";

import Link from "next/link";
import AlumniSectionNotice from "./AlumniSectionNotice";
import { useState } from "react";
import {
  formatJobTitle,
  getInitials,
  PublicAlumniItem,
  safeExternalHref,
  AlumniSectionState,
} from "@/features/landing/types/alumniLanding";

interface AlumniDirectorySectionProps {
  items: PublicAlumniItem[];
  totalAlumni: number;
  totalKarya: number;
  metricsAvailable: boolean;
  isLoading: boolean;
  state: AlumniSectionState;
  onRetry: () => void;
  portalUrl: string;
}

const CARD_THEMES = [
  {
    topBg: "bg-[#1E3A8A]",
    navBg: "bg-[#172E6E]",
    text: "text-white",
    muted: "text-[#DBEAFE]",
    badge: "bg-[#38BDF8] text-[#0F172A]",
    chip: "border-white/20 bg-white/10 text-white",
  },
  {
    topBg: "bg-white",
    navBg: "border-b border-[#E2E8F0] bg-[#F8FAFC]",
    text: "text-[#0F172A]",
    muted: "text-[#475569]",
    badge: "bg-[#1E3A8A] text-white",
    chip: "border-[#CBD5E1] bg-[#F8FAFC] text-[#1E3A8A]",
  },
  {
    topBg: "bg-[#0F172A]",
    navBg: "bg-[#0B1120]",
    text: "text-white",
    muted: "text-[#CBD5E1]",
    badge: "bg-[#2DD4BF] text-[#0F172A]",
    chip: "border-white/15 bg-white/10 text-white",
  },
];

export default function AlumniDirectorySection({
  items,
  totalAlumni,
  totalKarya,
  metricsAvailable,
  isLoading,
  state,
  onRetry,
  portalUrl,
}: AlumniDirectorySectionProps) {
  const [failedAvatars, setFailedAvatars] = useState<Record<string, boolean>>({});

  return (
    <section className="border-t border-[#F1F5F9] bg-white px-4 py-20 text-[#0F172A] md:px-14 md:py-24">
      <div className="mx-auto max-w-[1220px]">
        {/* Header 2 Kolom */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" aria-hidden="true" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#2563EB]">
                Direktori Alumni
              </span>
            </div>
            <h2 className="mt-2.5 text-3xl font-semibold leading-[1.15] tracking-[-0.025em] text-[#0F172A] md:text-[40px]">
              Jejaring Alumni
              <br />
              Bengkel Koding.
            </h2>
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <p className="text-[15px] leading-[1.6] text-[#475569]">
              Lulusan asisten lab yang telah berkarya dan berkontribusi di industri teknologi.
            </p>
            {metricsAvailable && !isLoading && <div className="mt-4 flex flex-wrap gap-2.5">
              <div className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-[13px]">
                <span className="font-semibold text-[#1E3A8A]">{totalAlumni}</span>
                <span className="text-[#475569]">Alumni Terdaftar</span>
              </div>
              <div className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-[13px]">
                <span className="font-semibold text-[#1E3A8A]">{totalKarya}</span>
                <span className="text-[#475569]">Karya Live</span>
              </div>
            </div>}
          </div>
        </div>

        {/* Grid 3 Kolom Kartu Alumni */}
        {isLoading ? (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3" aria-busy="true">
            <span className="sr-only">Memuat daftar direktori alumni...</span>
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-[400px] animate-pulse rounded-[18px] border border-[#E2E8F0] bg-[#F8FAFC]"
              />
            ))}
          </div>
        ) : state.status === "error" || items.length === 0 ? (
          <AlumniSectionNotice state={state} onRetry={onRetry} emptyMessage="Belum ada profil alumni yang dapat ditampilkan secara publik. Alumni dapat mengaktifkan izin berbagi profil di Portal Alumni." />
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {items.slice(0, 6).map((alumni, index) => {
              const avatarHref = safeExternalHref(alumni.foto_url);
              const roleLabel = formatJobTitle(alumni.jabatan_job);
              const careerLine = alumni.nama_job
                ? `${roleLabel ? `${roleLabel} · ` : ""}${alumni.nama_job}`
                : alumni.status_karir_label;
              const theme = CARD_THEMES[index % CARD_THEMES.length];

              return (
                <article
                  key={alumni.id}
                  className="flex flex-col rounded-[18px] border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#BFDBFE] hover:shadow-[0_10px_24px_rgba(15,23,42,0.06)]"
                >
                  {/* Preview Frame Dalam Kartu */}
                  <div className="flex flex-1 flex-col overflow-hidden rounded-[12px] border border-[#E2E8F0] bg-white">
                    <div
                      className={`flex items-center justify-between px-4 py-2.5 text-[11px] ${theme.navBg} ${theme.text}`}
                    >
                      <span className="font-medium">Lulus {alumni.tahun_lulus}</span>
                      <span className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${theme.badge}`}>
                        {alumni.status_karir_label}
                      </span>
                    </div>

                    <div className={`flex flex-1 flex-col justify-between p-5 ${theme.topBg} ${theme.text}`}>
                      <div>
                        {alumni.domisili && (
                          <p className={`text-[11px] font-medium uppercase tracking-[0.06em] ${theme.muted}`}>
                            {alumni.domisili}
                          </p>
                        )}
                        <h3 className="mt-1.5 text-xl font-semibold leading-snug tracking-[-0.015em]">
                          {alumni.name}
                        </h3>
                        <p className={`mt-2 text-[13px] font-medium ${theme.text}`}>
                          {careerLine}
                        </p>
                        <p className={`mt-1.5 line-clamp-2 text-xs leading-relaxed ${theme.muted}`}>
                          {alumni.headline || "Alumni Asisten Lab Bengkel Koding"}
                        </p>
                      </div>

                      {alumni.keahlian.length > 0 && (
                        <div className="mt-5 flex flex-wrap gap-1.5">
                          {alumni.keahlian.slice(0, 3).map((skill) => (
                            <span
                              key={skill}
                              className={`rounded-md border px-2.5 py-0.5 text-[11px] font-medium ${theme.chip}`}
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Footer Kartu */}
                  <div className="flex items-center justify-between gap-3 px-2 pb-1.5 pt-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      {avatarHref && !failedAvatars[avatarHref] ? (
                        <img
                          src={avatarHref}
                          alt={alumni.name}
                          onError={() =>
                            setFailedAvatars((prev) => ({ ...prev, [avatarHref]: true }))
                          }
                          width={48}
                          height={48}
                          loading="lazy"
                          className="h-12 w-12 shrink-0 rounded-full border border-[#E2E8F0] object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#DBEAFE] text-[11px] font-semibold text-[#1E3A8A]">
                          {getInitials(alumni.name)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-[#0F172A]">
                          {alumni.name}
                        </p>
                        <p className="truncate text-[12px] text-[#475569]">
                          Lulus {alumni.tahun_lulus}
                          {alumni.domisili ? ` · ${alumni.domisili}` : ""}
                        </p>
                      </div>
                    </div>

                    <div
                      className="flex shrink-0 items-center gap-1.5 rounded-md bg-white px-2 py-1 text-[12px] font-medium text-[#334155] ring-1 ring-inset ring-[#E2E8F0]"
                      title={`${alumni.keahlian.length} keahlian`}
                    >
                      <svg
                        className="h-3.5 w-3.5 text-[#2563EB]"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        aria-hidden="true"
                      >
                        <rect x="2.5" y="2.5" width="11" height="11" rx="2" />
                        <path d="M5.5 6h5M5.5 9.5h3" />
                      </svg>
                      <span>{alumni.keahlian.length}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <Link href="/alumni" className="mt-6 inline-flex min-h-11 items-center rounded text-sm font-semibold text-primary1 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary1 focus-visible:ring-offset-2">
          Lihat Jejaring Alumni
        </Link>

        {/* CTA Bawah */}
        <div className="mt-10 flex flex-col justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] px-6 py-5 sm:flex-row sm:items-center">
          <p className="text-sm text-[#475569]">
            Purna-tugas asisten lab Bengkel Koding? Klaim akun untuk tampil di direktori.
          </p>
          <a
            href={`${portalUrl}/register`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-fit shrink-0 rounded-[10px] bg-[#1E3A8A] px-6 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
          >
            Klaim Akun di Portal Alumni
          </a>
        </div>
      </div>
    </section>
  );
}
