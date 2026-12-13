"use client";

import { RiRestartLine } from "@remixicon/react";

import { SidebarMenuButton } from "@/features/shared/ui";

/**
 * "Lihat Panduan Lagi" dari legacy `student/components/Aside.tsx:348-375`:
 * memicu event window `restart-student-tour` yang didengar `StudentTour.tsx`
 * (baris 76-89) untuk menampilkan ulang welcome card tur. Teks dan event
 * dipertahankan persis; hanya ikon dan styling yang mengikuti shell V3.
 */
export function RestartTourButton() {
  return (
    <SidebarMenuButton
      type="button"
      onClick={() => window.dispatchEvent(new Event("restart-student-tour"))}
      aria-label="Lihat Panduan Lagi"
    >
      <RiRestartLine aria-hidden="true" />
      <span>Lihat Panduan Lagi</span>
    </SidebarMenuButton>
  );
}
