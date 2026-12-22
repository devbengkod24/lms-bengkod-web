"use client";

import { SidebarInset, SidebarProvider, useSidebar } from "@/features/shared/ui";

import { useSidebarPreference } from "../hooks/use-sidebar-preference";
import type { DashboardShellProps } from "../types/nav";
import { AppSidebar } from "./AppSidebar";
import { DashboardFooter } from "./DashboardFooter";
import { Topbar } from "./Topbar";
import type { TopbarProps } from "./Topbar";

/**
 * Dirender di dalam `SidebarProvider` supaya bisa membaca `useSidebar()`
 * untuk tombol pembuka sidebar; `Topbar` sendiri tetap agnostik terhadap
 * `SidebarContext` (lihat `Topbar.tsx`) sehingga bisa dipakai berdiri
 * sendiri di halaman tanpa sidebar (B11).
 */
function ShellTopbar(props: Pick<TopbarProps, "breadcrumbItems" | "breadcrumbSlot" | "role">) {
  const { toggleSidebar } = useSidebar();
  return (
    <div className="sticky top-0 z-40 flow-root shrink-0 bg-canvas">
      <Topbar {...props} onToggleSidebar={toggleSidebar} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-full h-4 bg-gradient-to-b from-canvas to-transparent" />
    </div>
  );
}

export function DashboardShell({
  role,
  breadcrumbItems,
  activePathname,
  breadcrumbSlot,
  navChildren,
  footerVariant = "default",
  contentClassName = "flex-1",
  sidebarActions,
  children,
}: DashboardShellProps) {
  const { open, setOpen } = useSidebarPreference();

  return (
    <SidebarProvider open={open} onOpenChange={setOpen}>
      <AppSidebar role={role} activePathname={activePathname} navChildren={navChildren} sidebarActions={sidebarActions} />
      <SidebarInset className="bg-canvas">
        <ShellTopbar breadcrumbItems={breadcrumbItems} breadcrumbSlot={breadcrumbSlot} role={role} />
        <main className={`no-scrollbar ${contentClassName}`}>{children}</main>
        <DashboardFooter variant={footerVariant} />
      </SidebarInset>
    </SidebarProvider>
  );
}
