"use client";

import { SidebarMenu } from "@/features/shared/ui";

import { useActiveNav } from "../hooks/use-active-nav";
import type { NavChildrenState, NavItem } from "../types/nav";
import { NavMenuItem } from "./NavMenuItem";

export interface NavMenuProps {
  items: NavItem[];
  navChildren?: Record<string, NavChildrenState>;
}

export function NavMenu({ items, navChildren }: NavMenuProps) {
  const isActive = useActiveNav(items);

  return (
    <SidebarMenu>
      {items.map((item) => (
        <NavMenuItem key={item.id} item={item} navChildren={navChildren} isActive={isActive} />
      ))}
    </SidebarMenu>
  );
}
