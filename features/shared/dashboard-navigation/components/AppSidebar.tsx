"use client";

import type * as React from "react";
import Image from "next/image";
import Link from "next/link";

import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuItem } from "@/features/shared/ui";

import { getNavigation } from "../config";
import type { DashboardRole, NavChildrenState } from "../types/nav";
import { LogoutButton } from "./LogoutButton";
import { NavMenu } from "./NavMenu";

export interface AppSidebarProps {
  role: DashboardRole;
  activePathname?: string;
  navChildren?: Record<string, NavChildrenState>;
  sidebarActions?: React.ReactNode;
}

// Tetap di atas tombol fixed halaman lama yang menggunakan z-10.
export function AppSidebar({ role, activePathname, navChildren, sidebarActions }: AppSidebarProps) {
  const items = getNavigation(role);

  return (
    <Sidebar variant="floating" className="z-30 bg-canvas p-3">
      <SidebarHeader className="items-start gap-1 px-4 pb-4 pt-5">
        <Link href="/">
          <Image src="/logo/bengkelkoding-text.png" alt="Bengkel Koding" width={108} height={40} />
        </Link>
        <span className="text-xs font-medium text-navy700">LMS Bengkel Koding</span>
      </SidebarHeader>
      <SidebarContent className="no-scrollbar px-3 pb-2">
        <NavMenu items={items} activePathname={activePathname} navChildren={navChildren} />
      </SidebarContent>
      <SidebarFooter className="px-3 pb-5">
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
