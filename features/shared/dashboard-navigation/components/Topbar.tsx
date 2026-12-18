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
  breadcrumbSlot?: React.ReactNode;
  role?: string;
  onToggleSidebar?: () => void;
}

/**
 * Diekspor terpisah dari `DashboardShell` supaya halaman tanpa sidebar
 * (mis. diskusi kursus, B11) bisa memakainya tanpa tombol sidebar: tombol
 * hanya dirender bila `onToggleSidebar` ada, dan komponen ini tidak pernah
 * membaca `SidebarContext` sendiri.
 *
 * ShellTopbar mengatur posisi sticky dan menutup celah di sekeliling panel.
 */
export function Topbar({ breadcrumbItems = [], breadcrumbSlot, role, onToggleSidebar }: TopbarProps) {
  const resolvedRole = role || normalizeRole(Cookies.get("user_role"));

  return (
    <header className="mx-3 mt-3 flex h-14 shrink-0 items-center justify-between gap-2 rounded-2xl border border-line bg-surface px-3 sm:gap-3 sm:px-4 lg:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        {onToggleSidebar && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            data-sidebar="trigger"
            aria-label="Buka atau tutup sidebar"
            onClick={onToggleSidebar}
          >
            <RiSideBarLine aria-hidden="true" />
          </Button>
        )}
        {breadcrumbSlot ?? <TopbarBreadcrumb items={breadcrumbItems} />}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <NotificationSlot />
        <ProfileMenu role={resolvedRole} />
      </div>
    </header>
  );
}
