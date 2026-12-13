"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import * as RemixIcons from "@remixicon/react";
import { RiArrowRightSLine } from "@remixicon/react";
import type { RemixiconComponentType } from "@remixicon/react";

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

import { matchPath } from "../utils/match-path";
import type { NavChild, NavChildrenState, NavItem } from "../types/nav";

const ICONS = RemixIcons as unknown as Record<string, RemixiconComponentType>;
const FILL_ICONS = new Map<RemixiconComponentType, RemixiconComponentType>();
for (const [name, component] of Object.entries(ICONS)) {
  if (!name.endsWith("Line")) continue;
  const fill = ICONS[`${name.slice(0, -4)}Fill`];
  if (fill) FILL_ICONS.set(component, fill);
}

/** Item aktif memakai versi Fill ikon Remix bila pasangannya tersedia. */
function resolveIcon(icon: RemixiconComponentType, active: boolean): RemixiconComponentType {
  if (!active) return icon;
  return FILL_ICONS.get(icon) ?? icon;
}

export interface NavMenuItemProps {
  item: NavItem;
  navChildren?: Record<string, NavChildrenState>;
  isActive: (target: NavItem | NavChild) => boolean;
}

export function NavMenuItem({ item, navChildren, isActive }: NavMenuItemProps) {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();
  const closeOnMobile = (): void => {
    if (isMobile) setOpenMobile(false);
  };

  const hasChildren = Boolean(item.children) || Boolean(item.dynamicChildren);
  const state = navChildren?.[item.id];
  const children: NavChild[] = item.children ?? state?.items ?? [];
  const childActive = children.some((child) => matchPath(pathname, child.href));
  const active = isActive(item) || childActive;
  const Icon = resolveIcon(item.icon, active);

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

  const isLoading = Boolean(item.dynamicChildren) && state?.status === "loading";
  const isEmpty = Boolean(item.dynamicChildren) && !isLoading && children.length === 0;

  return (
    <SidebarMenuItem>
      <Collapsible defaultOpen={active} className="group/collapsible">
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
            {children.map((child) => (
              <SidebarMenuSubItem key={child.href}>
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
