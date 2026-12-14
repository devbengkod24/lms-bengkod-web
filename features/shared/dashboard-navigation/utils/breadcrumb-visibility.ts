import type { BreadcrumbItem } from "../types/nav";

export interface BreadcrumbVisibility {
  /** Index yang tampil di baris breadcrumb utama saat < `lg` (1024px). */
  visibleIndexes: number[];
  /** Index yang disembunyikan ke dropdown "…" saat < `lg`. */
  collapsedIndexes: number[];
  /**
   * Index yang separator (pemisah) di depannya boleh tampil di mobile.
   * Legacy (dan versi pertama fix round 1) selalu menampilkan separator
   * bawaan tiap crumb tampil tanpa cek apakah ada sesuatu SEBELUMNYA yang
   * juga tampil di mobile — saat tidak ada dropdown "…" dan index 0
   * disembunyikan, crumb tampil pertama jadi punya separator "nyasar" tanpa
   * crumb sebelumnya (temuan review fix round 2 #2). Separator sebuah index
   * hanya boleh tampil di mobile bila ada crumb tampil LAIN atau trigger
   * "…" yang mendahuluinya.
   */
  mobileSeparatorIndexes: number[];
}

/**
 * Mirror persis `features/admin/components/Nav.tsx:229-241` (fungsi
 * `isMobileVisible`) dan `:299` (span item pertama selalu `hidden lg:inline`
 * apa pun hasil `isMobileVisible`-nya). Breakpoint `lg` (1024px) dipakai
 * supaya sama dengan breakpoint mobile shell (`useIsMobile`), menggantikan
 * breakpoint `md` di brief awal (ruling: spec B8 "perilaku mobile
 * dipertahankan" mengalahkan brief).
 *
 * Item pertama (index 0) di legacy selalu lolos `isMobileVisible` (karena
 * `isFirst`) sehingga TIDAK PERNAH masuk `hiddenItems`/dropdown — tapi
 * render span-nya sendiri memaksa `hidden lg:inline` tanpa syarat. Artinya
 * item pertama cukup "hilang" di mobile, bukan dipindah ke dropdown.
 * Perilaku itu dipertahankan di sini: `visibleIndexes` selalu membuang
 * index 0, dan `collapsedIndexes` tidak pernah memuatnya.
 *
 * Perbaikan fix round 2 (bukan di legacy, murni perbaikan kita sendiri):
 * `mobileSeparatorIndexes` memastikan tidak ada separator yang tampil tanpa
 * crumb/trigger "…" sebelumnya di mobile — crumb tampil pertama hanya
 * mendapat separator di mobile bila dropdown "…" dirender (ada sesuatu
 * sebelumnya); crumb tampil berikutnya selalu mendapat separator karena
 * crumb tampil sebelumnya pasti ada. Desktop (`lg:flex`) tidak terpengaruh:
 * separator tetap tampil di depan semua item kecuali index 0.
 */
export function computeBreadcrumbMobileVisibility(items: BreadcrumbItem[]): BreadcrumbVisibility {
  const lastIndex = items.length - 1;

  const isMobileVisible = (index: number): boolean => {
    const isFirst = index === 0;
    const isLast = index === lastIndex;
    const isSecondLast = index === lastIndex - 1;
    return isFirst || isLast || isSecondLast || Boolean(items[index]?.alwaysShow);
  };

  const visibleIndexes: number[] = [];
  const collapsedIndexes: number[] = [];

  items.forEach((_, index) => {
    if (isMobileVisible(index)) {
      if (index !== 0) visibleIndexes.push(index);
    } else {
      collapsedIndexes.push(index);
    }
  });

  const hasPrecedingMobileNode = collapsedIndexes.length > 0;
  const mobileSeparatorIndexes = visibleIndexes.filter(
    (_, position) => position > 0 || hasPrecedingMobileNode,
  );

  return { visibleIndexes, collapsedIndexes, mobileSeparatorIndexes };
}
