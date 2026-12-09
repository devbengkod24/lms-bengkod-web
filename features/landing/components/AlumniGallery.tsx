"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import Header from "@/features/shared/components/Header";
import Footer from "@/features/shared/components/Footer";
import { useAlumniLanding } from "@/features/landing/hooks/useAlumniLanding";
import {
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
  const role = formatJobTitle(item.jabatan_job);
  return (
    <article className="flex h-full min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex items-start justify-between gap-4">
        <GalleryMedia src={item.foto_url} name={item.name} avatar />
        <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">{item.status_karir_label}</span>
      </div>
      <h2 className="mt-5 break-words text-xl font-semibold text-slate-900">{item.name}</h2>
      <p className="mt-1 text-sm font-medium text-primary1">
        {[role, item.nama_job].filter(Boolean).join(" · ") || item.status_karir_label}
      </p>
      {item.headline && <p className="mt-3 text-sm leading-6 text-slate-600">{item.headline}</p>}
      {item.keahlian.length > 0 && (
        <ul aria-label="Keahlian" className="mt-5 flex flex-wrap gap-2">
          {item.keahlian.slice(0, 3).map(skill => <li key={skill} className="rounded-md border border-slate-200 px-2.5 py-1 text-xs text-slate-700">{skill}</li>)}
        </ul>
      )}
      <div className="mt-auto pt-6">
        <p className="border-t border-slate-100 pt-4 text-xs leading-5 text-slate-600">
          Lulus {item.tahun_lulus}{item.domisili ? ` · ${item.domisili}` : ""}
        </p>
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
  const { data, isLoading, retry } = useAlumniLanding();
  const isAlumni = kind === "alumni";
  const state = isAlumni ? data.sections.alumni : data.sections.spotlight;
  const count = isAlumni ? data.alumni.length : data.spotlight.length;
  const portalUrl = getAlumniPortalUrl();
  const title = isAlumni ? "Jejaring Alumni Bengkel Koding" : "Karya Spotlight Alumni Bengkel Koding";
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header />
      <main id="main-content" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
        <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-3 text-sm text-slate-600">
          <Link href="/" className="rounded hover:text-primary1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary1">Home</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{isAlumni ? "Alumni" : "Karya"}</span>
        </nav>
        <div className="border-b border-slate-200 pb-8 lg:pb-10">
          <h1 className="max-w-4xl text-balance text-3xl font-semibold leading-tight tracking-tight text-primary1 sm:text-4xl lg:text-5xl">{title}</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
            {isAlumni ? "Kenali alumni asisten lab, keahlian, dan perjalanan mereka di dunia teknologi." : "Pilihan karya alumni asisten lab yang sedang disorot Bengkel Koding. Kenali pembuatnya dan jelajahi proyeknya."}
          </p>
          {isAlumni && !isLoading && state.status !== "error" && (
            <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-sm">
              <div className="flex gap-2"><dt>Alumni Terdaftar</dt><dd className="order-first font-semibold text-primary1">{data.total_alumni_terdaftar}</dd></div>
              <div className="flex gap-2"><dt>Karya Live</dt><dd className="order-first font-semibold text-primary1">{data.total_karya_live}</dd></div>
            </dl>
          )}
        </div>
        {isLoading ? (
          <div aria-busy="true" role="status" className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <span className="sr-only">Memuat {isAlumni ? "jejaring alumni" : "karya spotlight"}...</span>
            {Array.from({ length: isAlumni ? 6 : 3 }, (_, index) => <div key={index} className="h-80 motion-safe:animate-pulse rounded-2xl border border-slate-200 bg-slate-100" />)}
          </div>
        ) : state.status === "error" || count === 0 ? (
          <AlumniSectionNotice state={state} onRetry={retry} emptyMessage={isAlumni ? "Belum ada profil alumni yang dapat ditampilkan secara publik. Alumni dapat mengaktifkan izin berbagi profil di Portal Alumni." : "Belum ada karya yang sedang disorot. Lihat karya alumni lainnya di Portal Alumni."} />
        ) : (
          <div className="mt-8 grid auto-rows-fr gap-6 md:grid-cols-2 lg:grid-cols-3">
            {isAlumni ? data.alumni.slice(0, 6).map(item => <AlumniCard key={item.id} item={item} />) : data.spotlight.slice(0, 3).map(item => <KaryaCard key={item.post_id} item={item} />)}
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
