"use client";

import { SidebarInset, SidebarProvider, useSidebar } from "@/features/shared/ui";

import { useAsistenClasses } from "../hooks/use-asisten-classes";
import { useSidebarPreference } from "../hooks/use-sidebar-preference";
import type { DashboardShellProps, NavChildrenState } from "../types/nav";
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
function ShellTopbar(props: Pick<TopbarProps, "breadcrumbItems" | "role">) {
  const { toggleSidebar } = useSidebar();
  return <Topbar {...props} onToggleSidebar={toggleSidebar} />;
}

export function DashboardShell({
  role,
  breadcrumbItems,
  navChildren: navChildrenProp,
  footerVariant = "default",
  contentClassName,
  children,
}: DashboardShellProps) {
  const { open, setOpen } = useSidebarPreference();

  const needsAsistenClasses = role === "asisten" && !navChildrenProp?.kelas;
  const asistenKelas = useAsistenClasses(needsAsistenClasses);

  const navChildren: Record<string, NavChildrenState> | undefined = needsAsistenClasses
    ? { ...navChildrenProp, kelas: asistenKelas }
    : navChildrenProp;

  return (
    <SidebarProvider open={open} onOpenChange={setOpen}>
      <AppSidebar role={role} navChildren={navChildren} />
      <SidebarInset>
        <ShellTopbar breadcrumbItems={breadcrumbItems} role={role} />
        <div className={contentClassName}>{children}</div>
        <DashboardFooter variant={footerVariant} />
      </SidebarInset>
    </SidebarProvider>
  );
}
