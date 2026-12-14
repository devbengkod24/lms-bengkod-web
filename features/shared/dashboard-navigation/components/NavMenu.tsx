"use client";

import { SidebarMenu } from "@/features/shared/ui";

import { groupNavigation } from "../config";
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
    <nav aria-label="Navigasi utama" className="space-y-5">
      {groupNavigation(items).map((group) => (
        <div key={group.title}>
          <div className="mb-2 px-2 text-xs font-semibold">{group.title}</div>
          <SidebarMenu aria-label={group.title}>
            {group.items.map((item) => (
              <NavMenuItem key={item.id} item={item} role={role} navChildren={navChildren} isActive={isActive} />
            ))}
          </SidebarMenu>
        </div>
      ))}
    </nav>
  );
}
