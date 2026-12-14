import type { NavChild, NavItem } from "../types/nav";

export interface MenuSnapshotItem {
  title: string;
  href?: string;
  tourId?: string;
  children?: NavChild[];
}

/**
 * Proyeksi `NavItem[]` murni-data untuk dibandingkan dengan fixture menu legacy.
 * Item dengan `dynamicChildren: true` tidak menyertakan `children`, karena
 * submenu-nya diisi saat runtime (useAsistenClasses / useClassroom), bukan dari config.
 */
export function toMenuSnapshot(items: NavItem[]): MenuSnapshotItem[] {
  return items.map((item) => {
    const snapshot: MenuSnapshotItem = { title: item.title };
    if (item.href !== undefined) snapshot.href = item.href;
    if (item.tourId !== undefined) snapshot.tourId = item.tourId;
    if (!item.dynamicChildren && item.children !== undefined) {
      snapshot.children = item.children;
    }
    return snapshot;
  });
}
