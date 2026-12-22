"use client";

import { SidebarMenu } from "@/features/shared/ui";

import { groupNavigation } from "../config";
import { useActiveNav } from "../hooks/use-active-nav";
import type { NavChildrenState, NavItem } from "../types/nav";
import { NavMenuItem } from "./NavMenuItem";

export interface NavMenuProps {
  items: NavItem[];
  activePathname?: string;
  navChildren?: Record<string, NavChildrenState>;
}

export function NavMenu({ items, activePathname, navChildren }: NavMenuProps) {
  const isActive = useActiveNav(items, activePathname);

  return (
    <nav aria-label="Navigasi utama" className="space-y-5">
      {groupNavigation(items).map((group) => (
        <div key={group.title}>
          <div className="mb-2 px-2 text-xs font-semibold">{group.title}</div>
          <SidebarMenu aria-label={group.title}>
            {group.items.map((item) => (
              <NavMenuItem key={item.id} item={item} navChildren={navChildren} isActive={isActive} />
            ))}
          </SidebarMenu>
        </div>
      ))}
    </nav>
  );
}
