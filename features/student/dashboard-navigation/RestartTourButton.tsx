"use client";

import { RiRestartLine } from "@remixicon/react";

import { SidebarMenuButton, useSidebar } from "@/features/shared/ui";

/**
 * "Lihat Panduan Lagi" dari legacy `student/components/Aside.tsx:348-375`:
 * memicu event window `restart-student-tour` yang didengar `StudentTour.tsx`
 * (baris 76-89) untuk menampilkan ulang welcome card tur. Teks dan event
 * dipertahankan persis; hanya ikon dan styling yang mengikuti shell V3.
 *
 * Di mobile (<1024px) tombol ini berada di dalam Sheet drawer Radix, yang
 * mengunci `pointer-events` pada `body` selama drawer terbuka. Drawer harus
 * ditutup dulu sebelum event tur ditembakkan, jika tidak welcome overlay
 * tur (fixed, z-9999) ikut terkunci tak bisa diklik. Radix baru melepas
 * `pointer-events:none` pada body setelah animasi keluar Sheet selesai
 * (`sheetVariants`: `data-[state=closed]:duration-300`), jadi event tur
 * ditunda dengan `setTimeout` melewati durasi itu (350ms, beri buffer)
 * alih-alih menembakkannya di tick yang sama.
 */
export function RestartTourButton() {
  const { isMobile, setOpenMobile } = useSidebar();

  const handleClick = (): void => {
    if (isMobile) {
      setOpenMobile(false);
      window.setTimeout(() => {
        window.dispatchEvent(new Event("restart-student-tour"));
      }, 350);
      return;
    }
    window.dispatchEvent(new Event("restart-student-tour"));
  };

  return (
    <SidebarMenuButton type="button" onClick={handleClick}>
      <RiRestartLine aria-hidden="true" />
      <span>Lihat Panduan Lagi</span>
    </SidebarMenuButton>
  );
}
