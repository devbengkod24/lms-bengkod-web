"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  formatJobTitle,
  getInitials,
  PublicAlumniItem,
  safeExternalHref,
} from "@/features/landing/types/alumniLanding";

interface AlumniDirectorySectionProps {
  items: PublicAlumniItem[];
  totalAlumni: number;
  totalKarya: number;
  isLoading: boolean;
  portalUrl: string;
}

export default function AlumniDirectorySection({
  items,
  totalAlumni,
  totalKarya,
  isLoading,
  portalUrl,
}: AlumniDirectorySectionProps) {
  const [failedAvatars, setFailedAvatars] = useState<Record<string, boolean>>({});

  if (!isLoading && items.length === 0) {
    return null;
  }

  return (
    <section className="bg-white px-4 py-16 md:px-16 md:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" aria-hidden="true" />
              <span className="text-sm font-semibold text-[#1E40AF]">Direktori Alumni</span>
            </div>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A] md:text-4xl">
              Jejaring Alumni Bengkel Koding
            </h2>
            <p className="mt-2 text-sm text-[#475569] md:text-base">
              Lulusan asisten lab yang telah berkarya dan berkontribusi di industri teknologi.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="min-w-[156px] rounded-[14px] border border-[#DBEAFE] bg-[#F5F7FF] px-5 py-3">
              <p className="text-2xl font-bold text-[#1E3A8A]">{totalAlumni}</p>
              <p className="text-xs font-medium text-[#475569]">Alumni Terdaftar</p>
            </div>
            <div className="min-w-[156px] rounded-[14px] border border-[#DBEAFE] bg-[#F5F7FF] px-5 py-3">
              <p className="text-2xl font-bold text-[#1E3A8A]">{totalKarya}</p>
              <p className="text-xs font-medium text-[#475569]">Karya Live</p>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            <span className="sr-only">Memuat daftar direktori alumni...</span>
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-56 animate-pulse rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]"
              />
            ))}
          </div>
        ) : (
          <motion.div
            className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={{
              hidden: { opacity: 0 },
              visible: { opacity: 1, transition: { staggerChildren: 0.07 } },
            }}
          >
            {items.slice(0, 6).map((alumni) => {
              const avatarHref = safeExternalHref(alumni.foto_url);
              const roleLabel = formatJobTitle(alumni.jabatan_job);
              const careerLine = alumni.nama_job
                ? `${roleLabel ? `${roleLabel} · ` : ""}${alumni.nama_job}`
                : alumni.status_karir_label;

              return (
                <motion.article
                  key={alumni.id}
                  variants={{
                    hidden: { opacity: 0, y: 16 },
                    visible: {
                      opacity: 1,
                      y: 0,
                      transition: { type: "spring", stiffness: 130, damping: 20 },
                    },
                  }}
                  whileHover={{ y: -3 }}
                  className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6 transition-colors hover:border-[#BFDBFE]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        {avatarHref && !failedAvatars[avatarHref] ? (
                          <img
                            src={avatarHref}
                            alt={alumni.name}
                            onError={() => setFailedAvatars((prev) => ({ ...prev, [avatarHref]: true }))}
                            className="h-11 w-11 shrink-0 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#DBEAFE] text-sm font-semibold text-[#1E40AF]">
                            {getInitials(alumni.name)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <h3 className="truncate text-base font-semibold text-[#0F172A]">
                            {alumni.name}
                          </h3>
                          <p className="truncate text-xs text-[#475569]">
                            Lulus {alumni.tahun_lulus}
                            {alumni.domisili ? ` · ${alumni.domisili}` : ""}
                          </p>
                        </div>
                      </div>

                      <span className="shrink-0 rounded-full border border-[#DBEAFE] bg-[#EFF6FF] px-2.5 py-1 text-[11px] font-medium text-[#1E40AF]">
                        {alumni.status_karir_label}
                      </span>
                    </div>

                    <div className="my-4 h-px bg-[#F1F5F9]" />

                    <p className="truncate text-sm font-medium text-[#0F172A]">{careerLine}</p>
                    <p className="mt-1 truncate text-xs text-[#475569]">
                      {alumni.headline || "Alumni Asisten Lab Bengkel Koding"}
                    </p>
                  </div>

                  {alumni.keahlian.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {alumni.keahlian.slice(0, 3).map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full bg-[#F1F5F9] px-3 py-1 text-xs font-medium text-[#334155]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </motion.article>
              );
            })}
          </motion.div>
        )}

        <div className="mt-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <p className="text-sm text-[#475569]">
            Purna-tugas asisten lab Bengkel Koding? Klaim akun untuk tampil di direktori.
          </p>
          <a
            href={`${portalUrl}/register`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-fit shrink-0 rounded-[10px] bg-[#1E3A8A] px-6 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
          >
            Klaim Akun di Portal Alumni
          </a>
        </div>
      </div>
    </section>
  );
}
