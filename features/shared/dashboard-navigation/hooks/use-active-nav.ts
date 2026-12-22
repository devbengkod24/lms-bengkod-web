"use client";

import { usePathname } from "next/navigation";

import type { NavChild, NavItem } from "../types/nav";
import { matchPath } from "../utils/match-path";

function isNavItem(item: NavItem | NavChild): item is NavItem {
  return "id" in item;
}

/**
 * `items` memberi akses ke daftar lengkap top-level nav supaya item induk
 * (mis. "Kelas") tetap ditandai aktif lewat anak statisnya meski objek yang
 * diperiksa tidak membawa `children`-nya sendiri (dicari ulang lewat `id`).
 */
export function useActiveNav(items: NavItem[], activePathname?: string): (item: NavItem | NavChild) => boolean {
  const currentPathname = usePathname();
  const pathname = activePathname ?? currentPathname;

  return (item: NavItem | NavChild): boolean => {
    const exact = isNavItem(item) ? item.exact : undefined;
    if (matchPath(pathname, item.href ?? "", exact)) return true;

    if (!isNavItem(item)) return false;

    const children = item.children ?? items.find((candidate) => candidate.id === item.id)?.children ?? [];
    return children.some((child) => matchPath(pathname, child.href));
  };
}
