"use client";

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
}

/**
 * Urutan dipertahankan dari Aside legacy: logo, menu, separator, lalu
 * "Keluar". Latar navy900 dan lebar 264px berasal dari token sidebar
 * default (`app/globals.css`, `SIDEBAR_WIDTH`), tidak perlu kelas tambahan.
 */
export function AppSidebar({ role, navChildren }: AppSidebarProps) {
  const items = getNavigation(role);

  return (
    <Sidebar>
      <SidebarHeader className="items-center justify-center py-6">
        <Link href="/">
          <Image src="/logo/bengkelkoding-text.png" alt="Bengkel Koding" width={120} height={120} />
        </Link>
      </SidebarHeader>
      <SidebarContent className="px-2">
        <NavMenu items={items} role={role} navChildren={navChildren} />
      </SidebarContent>
      <SidebarFooter>
        <Separator className="mb-2 bg-sidebar-border" />
        <SidebarMenu>
          <SidebarMenuItem>
            <LogoutButton role={role} />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
