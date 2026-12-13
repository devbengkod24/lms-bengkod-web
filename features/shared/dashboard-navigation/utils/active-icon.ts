import {
  RiAccountCircleFill,
  RiAccountCircleLine,
  RiArticleFill,
  RiArticleLine,
  RiAwardFill,
  RiAwardLine,
  RiBookOpenFill,
  RiBookOpenLine,
  RiBriefcaseFill,
  RiBriefcaseLine,
  RiCalendarCheckFill,
  RiCalendarCheckLine,
  RiCoinFill,
  RiCoinLine,
  RiDashboardFill,
  RiDashboardLine,
  RiFileHistoryFill,
  RiFileHistoryLine,
  RiGraduationCapFill,
  RiGraduationCapLine,
  RiGroupFill,
  RiGroupLine,
  RiHistoryFill,
  RiHistoryLine,
  RiImageFill,
  RiImageLine,
  RiNodeTree,
  RiPriceTag3Fill,
  RiPriceTag3Line,
  RiRoadMapFill,
  RiRoadMapLine,
} from "@remixicon/react";
import type { RemixiconComponentType } from "@remixicon/react";

/**
 * Pasangan ikon Line → Fill untuk seluruh ikon yang dipakai
 * `config/<role>.ts` (6 role). Daftar eksplisit (bukan iterasi seluruh
 * ekspor `@remixicon/react`) supaya bundler bisa tree-shake ikon yang
 * tidak dipakai — lihat temuan review Task 5 #1 (import `* as` menyeret
 * seluruh paket ikon ke bundle klien).
 *
 * `RiNodeTree` (admin/superadmin "Kategori Kelas") tidak memiliki pasangan
 * Fill di `@remixicon/react`; dipetakan ke dirinya sendiri supaya tetap
 * "punya entri" dan tertangkap test bila suatu saat icon baru lupa
 * didaftarkan di sini.
 */
export const ACTIVE_ICON_MAP = new Map<RemixiconComponentType, RemixiconComponentType>([
  [RiAccountCircleLine, RiAccountCircleFill],
  [RiArticleLine, RiArticleFill],
  [RiAwardLine, RiAwardFill],
  [RiBookOpenLine, RiBookOpenFill],
  [RiBriefcaseLine, RiBriefcaseFill],
  [RiCalendarCheckLine, RiCalendarCheckFill],
  [RiCoinLine, RiCoinFill],
  [RiDashboardLine, RiDashboardFill],
  [RiFileHistoryLine, RiFileHistoryFill],
  [RiGraduationCapLine, RiGraduationCapFill],
  [RiGroupLine, RiGroupFill],
  [RiHistoryLine, RiHistoryFill],
  [RiImageLine, RiImageFill],
  [RiNodeTree, RiNodeTree],
  [RiPriceTag3Line, RiPriceTag3Fill],
  [RiRoadMapLine, RiRoadMapFill],
]);

/** Item aktif memakai versi Fill ikon Remix bila pasangannya terdaftar. */
export function resolveActiveIcon(icon: RemixiconComponentType, active: boolean): RemixiconComponentType {
  if (!active) return icon;
  return ACTIVE_ICON_MAP.get(icon) ?? icon;
}
