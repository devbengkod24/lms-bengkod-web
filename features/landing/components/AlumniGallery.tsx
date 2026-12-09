"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import Header from "@/features/shared/components/Header";
import Footer from "@/features/shared/components/Footer";
import { useAlumniLanding } from "@/features/landing/hooks/useAlumniLanding";
import {
  ALUMNI_SPOTLIGHT_EMPTY_MESSAGE,
  formatJobTitle,
  getAlumniPortalUrl,
  getInitials,
  safeExternalHref,
  type PublicAlumniItem,
  type PublicShowcaseItem,
} from "@/features/landing/types/alumniLanding";
import AlumniSectionNotice from "./AlumniSectionNotice";

function GalleryMedia({ src, name, avatar = false }: { src: string | null; name: string; avatar?: boolean }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const href = safeExternalHref(src);
  const className = avatar ? "h-16 w-16 shrink-0 rounded-full object-cover" : "aspect-video w-full object-cover";
  if (!href || failedSrc === href) {
    return (
      <div role="img" aria-label={avatar ? `Inisial ${name}` : `Pratinjau ${name} belum tersedia`}
        className={`${className} flex items-center justify-center bg-primary5 px-4 text-center font-semibold text-primary1`}>
        {avatar ? getInitials(name) : name}
      </div>
    );
  }
  return (
    <Image src={href} alt={avatar ? `Foto ${name}` : `Banner ${name}`} unoptimized
      width={avatar ? 64 : 640} height={avatar ? 64 : 360}
      className={className} onError={() => setFailedSrc(href)} />
  );
}

function AlumniCard({ item }: { item: PublicAlumniItem }) {
  const careerLine = [formatJobTitle(item.jabatan_job), item.nama_job].filter(Boolean).join(" · ");
  return (
    <article className="flex h-full min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="px-2 pb-5 pt-2 text-center">
        <div className="inline-flex rounded-full bg-primary5/50 p-1.5 ring-1 ring-primary5">
          <GalleryMedia src={item.foto_url} name={item.name} avatar />
        </div>
        <h2 className="mt-3 break-words text-lg font-semibold leading-snug text-slate-900">{item.name}</h2>
        {careerLine && <p className="mt-1 break-words text-sm font-medium text-primary1">{careerLine}</p>}
        {item.headline && <p className="mt-2 break-words text-sm leading-6 text-slate-600">{item.headline}</p>}
      </div>

      <div className="mt-auto space-y-2">
        {item.keahlian.length > 0 && (
          <div className="rounded-xl bg-slate-50 px-3 py-3">
            <p className="text-xs font-medium text-slate-600">Keahlian</p>
            <ul aria-label="Keahlian" className="mt-2 flex flex-wrap gap-1.5">
              {item.keahlian.slice(0, 3).map(skill => (
                <li key={skill} className="max-w-full break-words rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700">
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        )}
        <dl className="space-y-2 rounded-xl bg-primary5/45 px-3 py-3 text-xs leading-5">
          <div className="flex items-baseline justify-between gap-4">
            <dt className="shrink-0 text-slate-600">Tahun lulus</dt>
            <dd className="min-w-0 text-right font-semibold text-primary1">{item.tahun_lulus}</dd>
          </div>
          {item.domisili && (
            <div className="flex items-baseline justify-between gap-4">
              <dt className="shrink-0 text-slate-600">Domisili</dt>
              <dd className="min-w-0 break-words text-right font-semibold text-primary1">{item.domisili}</dd>
            </div>
          )}
        </dl>
      </div>
    </article>
  );
}

function KaryaCard({ item }: { item: PublicShowcaseItem }) {
  const href = safeExternalHref(item.link);
  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <GalleryMedia src={item.banner_url} name={item.nama} />
      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs font-medium text-primary1">{item.kategori_industri_label}</p>
        <h2 className="mt-2 break-words text-xl font-semibold text-slate-900">{item.nama}</h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">{item.tagline}</p>
        {item.stack.length > 0 && (
          <ul aria-label="Teknologi" className="mt-5 flex flex-wrap gap-2">
            {item.stack.slice(0, 4).map(tech => <li key={tech} className="rounded-md bg-slate-100 px-2.5 py-1 text-xs text-slate-700">{tech}</li>)}
          </ul>
        )}
        <div className="mt-auto pt-6">
          <p className="border-t border-slate-100 pt-4 text-sm font-medium text-slate-900">{item.author_name}</p>
          {item.author_tahun_lulus && <p className="mt-1 text-xs text-slate-600">Lulus {item.author_tahun_lulus}</p>}
          {href && <a href={href} target="_blank" rel="noopener noreferrer"
            aria-label={`Kunjungi proyek ${item.nama} (tab baru)`}
            className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-primary1 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary1 focus-visible:ring-offset-2">
            Kunjungi Proyek
          </a>}
        </div>
      </div>
    </article>
  );
}

export default function AlumniGallery({ kind }: { kind: "alumni" | "karya" }) {
  const { data, loading, retry, retryBlocked } = useAlumniLanding();
  const isAlumni = kind === "alumni";
  const isLoading = isAlumni ? loading.alumni : loading.spotlight;
  const state = isAlumni ? data.sections.alumni : data.sections.spotlight;
  const count = isAlumni ? data.alumni.length : data.spotlight.length;
  const portalUrl = getAlumniPortalUrl();
  const title = isAlumni ? "Jejaring Alumni Bengkel Koding" : "Karya Spotlight Alumni Bengkel Koding";
  const columns = isAlumni ? "gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6" : "gap-6 md:grid-cols-2 lg:grid-cols-3";
  return (
    <div className="min-h-screen bg-slate-50 bg-[radial-gradient(ellipse_at_top,var(--tw-gradient-stops))] from-primary5/80 via-slate-50/80 to-slate-50 bg-[length:100%_36rem] bg-no-repeat text-slate-900">
      <Header />
      <main id="main-content" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
        <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-3 text-sm text-slate-600">
          <Link href="/" className="rounded hover:text-primary1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary1">Home</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{isAlumni ? "Alumni" : "Karya"}</span>
        </nav>
        <div className={isAlumni ? "" : "border-b border-slate-200 pb-8 lg:pb-10"}>
          <h1 className={`text-balance text-2xl font-bold leading-tight text-primary1 sm:text-3xl md:text-4xl ${isAlumni ? "max-w-4xl lg:text-5xl" : "lg:text-[clamp(2.5rem,4vw,3rem)]"}`}>
            {title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
            {isAlumni ? "Kenali alumni asisten lab, keahlian, dan perjalanan mereka di dunia teknologi." : "Pilihan karya alumni asisten lab yang sedang disorot Bengkel Koding. Kenali pembuatnya dan jelajahi proyeknya."}
          </p>
        </div>
        {isLoading ? (
          <div aria-busy="true" role="status" className={`mt-8 grid ${columns}`}>
            <span className="sr-only">Memuat {isAlumni ? "jejaring alumni" : "karya spotlight"}...</span>
            {Array.from({ length: isAlumni ? 6 : 3 }, (_, index) => (
              <div key={index} className={`motion-safe:animate-pulse rounded-2xl border border-slate-200 ${isAlumni ? "flex h-80 flex-col items-center bg-white p-4" : "h-80 bg-slate-100"}`}>
                {isAlumni && (
                  <>
                    <div className="mt-2 h-16 w-16 rounded-full bg-primary5/50" />
                    <div className="mt-4 h-4 w-32 rounded bg-slate-100" />
                    <div className="mt-3 h-3 w-40 rounded bg-slate-100" />
                    <div className="mt-auto h-24 w-full rounded-xl bg-slate-50" />
                  </>
                )}
              </div>
            ))}
          </div>
        ) : state.status === "error" || count === 0 ? (
          <AlumniSectionNotice state={state} onRetry={retry} retryBlocked={retryBlocked} emptyMessage={isAlumni ? ALUMNI_SPOTLIGHT_EMPTY_MESSAGE : "Belum ada karya yang sedang disorot. Lihat karya alumni lainnya di Portal Alumni."} />
        ) : (
          <div className={`mt-8 grid auto-rows-fr ${columns}`}>
            {isAlumni ? data.alumni.map(item => <AlumniCard key={item.id} item={item} />) : data.spotlight.slice(0, 3).map(item => <KaryaCard key={item.post_id} item={item} />)}
          </div>
        )}
        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-slate-200 pt-8 sm:flex-row sm:items-center">
          <p className="max-w-xl text-sm leading-6 text-slate-600">{isAlumni ? "Purna-tugas asisten lab Bengkel Koding? Klaim akun untuk bergabung di jejaring alumni." : "Temukan cerita dan karya lainnya dari komunitas di Portal Alumni."}</p>
          <a href={`${portalUrl}/${isAlumni ? "register" : "login"}`} target="_blank" rel="noopener noreferrer"
            className="inline-flex min-h-11 shrink-0 items-center rounded-lg border border-primary1 px-4 py-2 text-sm font-semibold text-primary1 transition-colors hover:bg-primary5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary1 focus-visible:ring-offset-2">
            {isAlumni ? "Klaim Akun di Portal Alumni" : "Buka Portal Alumni"}<span className="sr-only"> (tab baru)</span>
          </a>
        </div>
      </main>
      <Footer />
    </div>
  );
}
