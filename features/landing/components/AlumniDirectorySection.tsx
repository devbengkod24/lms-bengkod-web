"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import AlumniDirectorySkeleton from "./AlumniDirectorySkeleton";
import AlumniSectionNotice from "./AlumniSectionNotice";
import { formatJobTitle, getInitials, safeExternalHref } from "@/features/landing/types/alumniLanding";
import type { AlumniSectionState, PublicAlumniItem } from "@/features/landing/types/alumniLanding";

interface AlumniDirectorySectionProps {
  items: PublicAlumniItem[];
  isLoading: boolean;
  state: AlumniSectionState;
  onRetry: () => void;
  retryBlocked: boolean;
  portalUrl: string;
}

const directoryGrid = "mt-8 grid grid-cols-1 border-t border-slate-200 md:grid-cols-2 md:gap-x-12";

export default function AlumniDirectorySection({
  items,
  isLoading,
  state,
  onRetry,
  retryBlocked,
  portalUrl,
}: AlumniDirectorySectionProps) {
  const [failedAvatars, setFailedAvatars] = useState<Record<string, boolean>>({});

  return (
    <section aria-labelledby="alumni-directory" className="border-t border-slate-100 bg-white px-4 py-16 text-slate-900 md:px-16 md:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" aria-hidden="true" />
              <span className="text-sm font-semibold text-[#1E40AF]">Showcase Alumni</span>
            </div>
            <h2 id="alumni-directory" className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
              Direktori Alumni
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-600 md:text-base">
              Kenali alumni asisten lab Bengkel Koding dan perjalanan karier mereka.
            </p>
          </div>
          <Link href="/alumni" className="inline-flex min-h-11 items-center rounded text-sm font-semibold text-primary1 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary1 focus-visible:ring-offset-2">
            Lihat Alumni
          </Link>
        </div>

        {isLoading ? (
          <AlumniDirectorySkeleton className={directoryGrid} />
        ) : state.status === "error" || items.length === 0 ? (
          <AlumniSectionNotice
            state={state.status === "error" ? state : { status: "empty" }}
            onRetry={onRetry}
            retryBlocked={retryBlocked}
            emptyMessage="Belum ada profil alumni di direktori."
          />
        ) : (
          <ul className={directoryGrid}>
            {items.map((alumni) => {
              const avatarHref = safeExternalHref(alumni.foto_url);
              const careerLine = [formatJobTitle(alumni.jabatan_job), alumni.nama_job].filter(Boolean).join(" · ");

              return (
                <li key={alumni.id} className="min-w-0 border-b border-slate-200">
                  <article className="flex items-start gap-4 py-5 md:items-center md:gap-5 md:py-6">
                    {avatarHref && !failedAvatars[avatarHref] ? (
                      <Image
                        src={avatarHref}
                        alt=""
                        width={72}
                        height={72}
                        unoptimized
                        onError={() => setFailedAvatars((prev) => ({ ...prev, [avatarHref]: true }))}
                        className="h-14 w-14 shrink-0 rounded-lg bg-primary5 object-cover md:h-[72px] md:w-[72px]"
                      />
                    ) : (
                      <span aria-hidden="true" className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-primary5 text-lg font-semibold text-primary1 md:h-[72px] md:w-[72px]">
                        {getInitials(alumni.name)}
                      </span>
                    )}
                    <div className="min-w-0">
                      <h3 className="break-words text-lg font-semibold leading-snug tracking-tight md:text-xl">{alumni.name}</h3>
                      {careerLine && <p className="mt-1 break-words text-sm font-medium text-primary1">{careerLine}</p>}
                      {alumni.headline && (
                        <p className="mt-1 line-clamp-1 break-words text-sm leading-relaxed text-slate-600">{alumni.headline}</p>
                      )}
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6">
          <div>
            <p className="text-sm font-semibold">Pernah jadi asisten lab Bengkel Koding?</p>
            <p className="mt-1 text-sm text-slate-600">Klaim akun agar profilmu bisa tampil di direktori.</p>
          </div>
          <a
            href={`${portalUrl}/register`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 px-4 text-sm font-semibold text-primary1 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary1 focus-visible:ring-offset-2"
          >
            Klaim akun alumni <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}
