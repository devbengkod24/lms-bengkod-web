"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { RiArrowRightSLine } from "@remixicon/react";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/features/shared/ui";

import { resolveActiveIcon } from "../utils/active-icon";
import { matchPath } from "../utils/match-path";
import type { DashboardRole, NavChild, NavChildrenState, NavItem } from "../types/nav";

export interface NavMenuItemProps {
  item: NavItem;
  role: DashboardRole;
  navChildren?: Record<string, NavChildrenState>;
  isActive: (target: NavItem | NavChild) => boolean;
}

export function NavMenuItem({ item, role, navChildren, isActive }: NavMenuItemProps) {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();
  const closeOnMobile = (): void => {
    if (isMobile) setOpenMobile(false);
  };

  const hasChildren = Boolean(item.children) || Boolean(item.dynamicChildren);
  const state = navChildren?.[item.id];
  const children: NavChild[] = item.children ?? state?.items ?? [];
  const childActive = children.some((child) => matchPath(pathname, child.href));
  const active = !childActive && isActive(item);
  const Icon = resolveActiveIcon(item.icon, active);

  if (!hasChildren) {
    return (
      <SidebarMenuItem>
        <SidebarMenuButton asChild isActive={active}>
          <Link href={item.href ?? "#"} id={item.tourId} onClick={closeOnMobile}>
            <Icon aria-hidden="true" />
            <span>{item.title}</span>
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  }

  // "Loading..." dan "Tidak ada kelas aktif" hanya untuk asisten (spec B3).
  // Submenu dinamis student ("kelas", "riwayat-kelas") mengikuti legacy
  // `student/components/Aside.tsx:294-307`: hanya me-render daftar anak apa
  // adanya, tanpa teks kosong/memuat sama sekali (list kosong ya tampil kosong).
  const showAsistenStatusText = Boolean(item.dynamicChildren) && role === "asisten";
  const isLoading = showAsistenStatusText && state?.status === "loading";
  const isEmpty = showAsistenStatusText && !isLoading && children.length === 0;

  return (
    <SidebarMenuItem>
      <Collapsible defaultOpen={childActive || active} className="group/collapsible">
        <CollapsibleTrigger asChild>
          <SidebarMenuButton isActive={active} id={item.tourId}>
            <Icon aria-hidden="true" />
            <span>{item.title}</span>
            <RiArrowRightSLine
              aria-hidden="true"
              className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-90"
            />
          </SidebarMenuButton>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarMenuSub>
            {isLoading && (
              <SidebarMenuSubItem>
                <span className="block px-2 py-1 text-xs text-sidebar-foreground/70">Loading...</span>
              </SidebarMenuSubItem>
            )}
            {isEmpty && (
              <SidebarMenuSubItem>
                <span className="block px-2 py-1 text-xs text-sidebar-foreground/70">Tidak ada kelas aktif</span>
              </SidebarMenuSubItem>
            )}
            {children.map((child, index) => (
              <SidebarMenuSubItem key={`${child.href}-${index}`}>
                <SidebarMenuSubButton asChild isActive={matchPath(pathname, child.href)}>
                  <Link href={child.href} onClick={closeOnMobile}>
                    {child.title}
                  </Link>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </Collapsible>
    </SidebarMenuItem>
  );
}
