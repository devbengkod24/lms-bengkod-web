import type { BreadcrumbItem } from "../types/nav";

export interface BreadcrumbVisibility {
  /** Index yang tampil di baris breadcrumb utama saat < `lg` (1024px). */
  visibleIndexes: number[];
  /** Index yang disembunyikan ke dropdown "…" saat < `lg`. */
  collapsedIndexes: number[];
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

  return { visibleIndexes, collapsedIndexes };
}
