"use client";

import { RiLogoutBoxRLine } from "@remixicon/react";

import { SidebarMenuButton } from "@/features/shared/ui";

import { logoutAndRedirect } from "../services/session";
import type { DashboardRole } from "../types/nav";

export interface LogoutButtonProps {
  role: DashboardRole;
}

/**
 * `id="tour-keluar"` hanya untuk student (`student/components/Aside.tsx:381`,
 * langkah terakhir `StudentTour`). Teks "Keluar" dipertahankan persis.
 */
export function LogoutButton({ role }: LogoutButtonProps) {
  return (
    <SidebarMenuButton
      id={role === "student" ? "tour-keluar" : undefined}
      onClick={() => {
        void logoutAndRedirect();
      }}
    >
      <RiLogoutBoxRLine aria-hidden="true" />
      <span>Keluar</span>
    </SidebarMenuButton>
  );
}
