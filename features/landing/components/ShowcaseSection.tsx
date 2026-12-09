"use client";

import Link from "next/link";
import AlumniSectionNotice from "./AlumniSectionNotice";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  getInitials,
  PublicShowcaseItem,
  safeExternalHref,
  AlumniSectionState,
} from "@/features/landing/types/alumniLanding";

interface ShowcaseSectionProps {
  items: PublicShowcaseItem[];
  isLoading: boolean;
  state: AlumniSectionState;
  onRetry: () => void;
  portalUrl: string;
}

const CARD_GRADIENTS = [
  "linear-gradient(135deg, #2563EB 0%, #1E3A8A 100%)",
  "linear-gradient(135deg, #0D9488 0%, #115E59 100%)",
  "linear-gradient(135deg, #4F46E5 0%, #3730A3 100%)",
];

const SWAP_SPRING = { type: "spring" as const, stiffness: 260, damping: 28 };

function BrowserPreview({
  title,
  tagline,
  gradient,
  featured = false,
  demoUrl,
  banner,
}: {
  title: string;
  tagline?: string;
  gradient: string;
  featured?: boolean;
  demoUrl?: string | null;
  banner?: { src: string; onError: () => void };
}) {
  return (
    <div
      className={`flex w-full flex-col overflow-hidden rounded-xl ${featured ? "absolute inset-0" : "aspect-[16/7]"}`}
      style={{ background: gradient }}
    >
      <div className="flex items-center gap-1.5 bg-[#F8FAFC] px-3 py-2">
        <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#FF5A5F]" />
        <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#FFC93C]" />
        <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#22C55E]" />
        {demoUrl && (
          <span title={demoUrl} className="ml-3 min-w-0 truncate text-xs leading-3 text-[#475569]">
            {demoUrl}
          </span>
        )}
      </div>
      {banner ? (
        <img src={banner.src} alt={title} onError={banner.onError} className="min-h-0 w-full flex-1 object-cover" />
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center px-5 text-center text-white">
          <p className={featured ? "text-xl font-bold md:text-2xl" : "text-lg font-bold"}>
            {title}
          </p>
          {featured && tagline && (
            <p className="mt-1.5 line-clamp-2 max-w-md text-xs text-white/90 md:text-sm">
              {tagline}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default function ShowcaseSection({
  items,
  isLoading,
  state,
  onRetry,
  portalUrl,
}: ShowcaseSectionProps) {
  const visibleCount = Math.min(items.length, 3);
  const [order, setOrder] = useState<number[]>([]);
  const [failedBanners, setFailedBanners] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setOrder(Array.from({ length: visibleCount }, (_, i) => i));
    setFailedBanners({});
  }, [visibleCount, items]);

  const swapWithFeatured = (slotPosition: number) => {
    setOrder((prev) => {
      if (slotPosition <= 0 || slotPosition >= prev.length) return prev;
      const next = [...prev];
      [next[0], next[slotPosition]] = [next[slotPosition], next[0]];
      return next;
    });
  };

  const featuredIdx = order[0] ?? 0;
  const featured = items[featuredIdx];
  const secondarySlots = order.slice(1, 3).map((itemIdx, idx) => ({
    slotPosition: idx + 1,
    itemIdx,
    item: items[itemIdx],
  }));

  const featuredHref = featured ? safeExternalHref(featured.link) : null;
  const featuredBanner = featured ? safeExternalHref(featured.banner_url) : null;
  const showFeaturedBanner = featuredBanner !== null && !failedBanners[featuredBanner];

  return (
    <section className="px-4 py-16 md:px-16 md:py-24" style={{ background: "#F5F7FF" }}>
      <motion.div
        className="mx-auto max-w-7xl"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ type: "spring", stiffness: 120, damping: 20 }}
      >
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" aria-hidden="true" />
          <span className="text-sm font-semibold text-[#1E40AF]">Showcase Alumni</span>
        </div>

        <div className="mt-2 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] md:text-4xl">
              Karya Spotlight Alumni Bengkel Koding
            </h2>
            <p className="mt-2 text-sm text-[#475569] md:text-base">
              Produk nyata dari alumni asisten lab yang sedang disorot Bengkel Koding.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href="/karya" className="inline-flex min-h-11 items-center rounded text-sm font-semibold text-primary1 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary1 focus-visible:ring-offset-2">
            Lihat Karya Spotlight
          </Link>
          <a
            href={`${portalUrl}/login`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-fit rounded text-sm font-semibold text-[#1E40AF] transition-colors hover:text-[#1E3A8A] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
          >
            Lihat di Portal Alumni →
          </a>
          </div>
        </div>

        {isLoading ? (
          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12" aria-busy="true">
            <span className="sr-only">Memuat karya spotlight alumni...</span>
            <div className="h-[440px] animate-pulse rounded-2xl border border-[#E2E8F0] bg-white lg:col-span-7" />
            <div className="flex flex-col gap-5 lg:col-span-5">
              <div className="h-[210px] animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
              <div className="h-[210px] animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
            </div>
          </div>
        ) : state.status === "error" || visibleCount === 0 ? (
          <AlumniSectionNotice state={state} onRetry={onRetry} emptyMessage="Belum ada karya yang sedang disorot. Lihat karya alumni lainnya di Portal Alumni." />
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {featured && (
              <motion.article
                key={featured.post_id}
                layout
                layoutId={`showcase-card-${featured.post_id}`}
                transition={SWAP_SPRING}
                className={`flex min-w-0 flex-col rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_8px_24px_rgba(15,23,42,0.06)] md:p-8 ${
                  secondarySlots.length > 0 ? "lg:col-span-7" : "lg:col-span-12"
                }`}
              >
                <div className="flex flex-1 flex-col">
                  <div className="relative flex-1">
                    <div className="aspect-[16/9]" aria-hidden="true" />
                    <BrowserPreview
                      title={featured.nama}
                      tagline={featured.tagline}
                      gradient={CARD_GRADIENTS[featuredIdx % CARD_GRADIENTS.length]}
                      featured
                      demoUrl={featuredHref}
                      banner={showFeaturedBanner ? {
                        src: featuredBanner,
                        onError: () => setFailedBanners((prev) => ({ ...prev, [featuredBanner]: true })),
                      } : undefined}
                    />
                  </div>

                  <h3 className="mt-6 text-xl font-bold text-[#0F172A] md:text-2xl">
                    {featured.nama}
                  </h3>

                  <p className="mt-2 line-clamp-2 text-sm text-[#475569] md:text-base">
                    {featured.tagline}
                  </p>

                  {featured.stack.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {featured.stack.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full bg-[#F1F5F9] px-3 py-1 text-xs font-medium text-[#334155]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#F1F5F9] pt-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#DBEAFE] text-sm font-semibold text-[#1E40AF]">
                      {getInitials(featured.author_name)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#0F172A]">
                        {featured.author_name}
                      </p>
                      <p className="text-xs text-[#475569]">
                        {featured.kategori_industri_label}
                        {featured.author_tahun_lulus
                          ? ` · Lulus ${featured.author_tahun_lulus}`
                          : ""}
                      </p>
                    </div>
                  </div>

                  {featuredHref && (
                    <motion.a
                      href={featuredHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.98 }}
                      className="rounded-[10px] bg-[#1E3A8A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
                    >
                      Kunjungi Project
                    </motion.a>
                  )}
                </div>
              </motion.article>
            )}

            {secondarySlots.length > 0 && (
              <div className="flex flex-col gap-5 lg:col-span-5">
                {secondarySlots.map(({ slotPosition, itemIdx, item }) => {
                  if (!item) return null;
                  const banner = safeExternalHref(item.banner_url);
                  const gradient = CARD_GRADIENTS[itemIdx % CARD_GRADIENTS.length];
                  return (
                    <motion.button
                      key={item.post_id}
                      type="button"
                      layout
                      layoutId={`showcase-card-${item.post_id}`}
                      transition={SWAP_SPRING}
                      whileHover={{ y: -3 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => swapWithFeatured(slotPosition)}
                      aria-label={`Tampilkan ${item.nama} sebagai sorotan utama`}
                      className="group flex flex-1 cursor-pointer flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 text-left transition-colors hover:border-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
                    >
                      <div className="w-full">
                        {banner && !failedBanners[banner] ? (
                          <img
                            src={banner}
                            alt={item.nama}
                            onError={() => setFailedBanners((prev) => ({ ...prev, [banner]: true }))}
                            className="aspect-[16/7] w-full rounded-xl object-cover"
                          />
                        ) : (
                          <BrowserPreview title={item.nama} gradient={gradient} />
                        )}

                        <div className="mt-4 flex items-center justify-between gap-2">
                          <h3 className="text-lg font-semibold text-[#0F172A] transition-colors group-hover:text-[#1E40AF]">
                            {item.nama}
                          </h3>
                          <span className="shrink-0 text-xs font-medium text-[#1E40AF] opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                            Sorot
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#475569]">
                          {item.author_name} · {item.kategori_industri_label}
                          {item.author_tahun_lulus ? ` · Lulus ${item.author_tahun_lulus}` : ""}
                        </p>
                      </div>

                      {item.stack.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {item.stack.slice(0, 3).map((tech) => (
                            <span
                              key={tech}
                              className="rounded-full bg-[#F1F5F9] px-2.5 py-1 text-[11px] font-medium text-[#334155]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </motion.div>
    </section>
  );
}
