"use client";

import { SidebarMenu } from "@/features/shared/ui";

import { useActiveNav } from "../hooks/use-active-nav";
import type { DashboardRole, NavChildrenState, NavItem } from "../types/nav";
import { NavMenuItem } from "./NavMenuItem";

export interface NavMenuProps {
  items: NavItem[];
  role: DashboardRole;
  navChildren?: Record<string, NavChildrenState>;
}

export function NavMenu({ items, role, navChildren }: NavMenuProps) {
  const isActive = useActiveNav(items);

  return (
    <nav aria-label="Navigasi utama">
      <SidebarMenu>
        {items.map((item) => (
          <NavMenuItem key={item.id} item={item} role={role} navChildren={navChildren} isActive={isActive} />
        ))}
      </SidebarMenu>
    </nav>
  );
}
