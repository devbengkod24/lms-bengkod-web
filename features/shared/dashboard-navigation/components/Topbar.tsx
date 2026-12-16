"use client";

import Cookies from "js-cookie";
import { RiSideBarLine } from "@remixicon/react";

import { Button } from "@/features/shared/ui";

import { normalizeRole } from "../utils/normalize-role";
import type { BreadcrumbItem } from "../types/nav";
import { NotificationSlot } from "./NotificationSlot";
import { ProfileMenu } from "./ProfileMenu";
import { TopbarBreadcrumb } from "./TopbarBreadcrumb";

export interface TopbarProps {
  breadcrumbItems?: BreadcrumbItem[];
  role?: string;
  onToggleSidebar?: () => void;
}

/**
 * Diekspor terpisah dari `DashboardShell` supaya halaman tanpa sidebar
 * (mis. diskusi kursus, B11) bisa memakainya tanpa tombol sidebar: tombol
 * hanya dirender bila `onToggleSidebar` ada, dan komponen ini tidak pernah
 * membaca `SidebarContext` sendiri.
 *
 * `sticky top-0` mempertahankan perilaku legacy (`Nav.tsx:195`,
 * `sticky top-0 z-[60]`). `z-40` dipakai (bukan `z-[60]`) supaya topbar
 * tetap di atas konten biasa tapi di bawah Sheet/overlay sidebar mobile
 * (`features/shared/ui/sheet.tsx`, `z-50`) — sheet tidak boleh tertutup
 * topbar saat sidebar mobile terbuka.
 */
export function Topbar({ breadcrumbItems = [], role, onToggleSidebar }: TopbarProps) {
  const resolvedRole = role || normalizeRole(Cookies.get("user_role"));

  return (
    <header className="sticky top-0 z-40 flex h-[76px] shrink-0 items-center justify-between gap-3 bg-portal-canvas px-4 lg:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {onToggleSidebar && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-11 w-11 shrink-0 rounded-full border border-portal-line bg-white text-portal-muted shadow-portal-sm hover:bg-portal-subtle"
            data-sidebar="trigger"
            aria-label="Buka atau tutup sidebar"
            onClick={onToggleSidebar}
          >
            <RiSideBarLine aria-hidden="true" />
          </Button>
        )}
        <TopbarBreadcrumb items={breadcrumbItems} />
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <NotificationSlot />
        <ProfileMenu role={resolvedRole} />
      </div>
    </header>
  );
}
