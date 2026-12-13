"use client";

import { useEffect, useState } from "react";

import { useIsMobile } from "@/features/shared/hooks/use-mobile";

import { readSidebarOpen } from "../utils/sidebar-preference";

const STORAGE_KEY = "sidebar_open";

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage tidak tersedia (mode privat/dinonaktifkan): abaikan, state tetap jalan di memori.
  }
}

/**
 * `useIsMobile()` selalu `false` saat SSR dan pada render client pertama,
 * baru berubah lewat efeknya sendiri setelah hydration. Efek di bawah
 * bergantung pada `isMobile` supaya ikut dihitung ulang begitu nilai itu
 * mantap, alih-alih mengunci keputusan buka/tutup dari nilai awal yang keliru.
 */
export function useSidebarPreference(): { open: boolean; setOpen: (value: boolean) => void; isMobile: boolean } {
  const isMobile = useIsMobile();
  const [open, setOpenState] = useState(true);

  useEffect(() => {
    setOpenState(readSidebarOpen(safeGet(STORAGE_KEY), isMobile));
  }, [isMobile]);

  const setOpen = (value: boolean): void => {
    setOpenState(value);
    if (!isMobile) {
      safeSet(STORAGE_KEY, String(value));
    }
  };

  return { open, setOpen, isMobile };
}
