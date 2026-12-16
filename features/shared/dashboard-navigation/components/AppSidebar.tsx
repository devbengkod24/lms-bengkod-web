"use client";

import type * as React from "react";
import Image from "next/image";
import Link from "next/link";

import { Separator, Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuItem } from "@/features/shared/ui";

import { getNavigation } from "../config";
import type { DashboardRole, NavChildrenState } from "../types/nav";
import { LogoutButton } from "./LogoutButton";
import { NavMenu } from "./NavMenu";

export interface AppSidebarProps {
  role: DashboardRole;
  navChildren?: Record<string, NavChildrenState>;
  sidebarActions?: React.ReactNode;
}

/**
 * Urutan dipertahankan dari Aside legacy: logo, menu, separator, lalu
 * `sidebarActions` (mis. tombol "Lihat Panduan Lagi" student) dan "Keluar".
 * Tampilan mengikuti Portal Alumni: kotak putih melayang (inset 20px kiri,
 * 16px atas dan bawah), lebar 252px. Warnanya dari token sidebar
 * (`app/globals.css`), lebarnya dari `SIDEBAR_WIDTH`.
 *
 * `z-30` menimpa `z-10` bawaan primitif (`ui/sidebar/sidebar.tsx`) lewat
 * `twMerge` supaya sidebar desktop tetap di atas bar fixed legacy ber-`z-10`
 * (mis. tombol scroll-to-top) sebelum halaman itu dimigrasi ke shell ini.
 */
export function AppSidebar({ role, navChildren, sidebarActions }: AppSidebarProps) {
  const items = getNavigation(role);

  return (
    <Sidebar variant="floating" className="z-30 py-4 pl-5 pr-3">
      <SidebarHeader className="items-center justify-center px-4 pb-3 pt-5">
        <Link href="/">
          <Image src="/logo/bengkelkoding-text.png" alt="Bengkel Koding" width={120} height={120} />
        </Link>
      </SidebarHeader>
      <SidebarContent className="px-3">
        <NavMenu items={items} role={role} navChildren={navChildren} />
      </SidebarContent>
      <SidebarFooter className="p-3">
        <Separator className="mb-2 bg-sidebar-border" />
        <SidebarMenu>
          {sidebarActions && <SidebarMenuItem>{sidebarActions}</SidebarMenuItem>}
          <SidebarMenuItem>
            <LogoutButton role={role} />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
