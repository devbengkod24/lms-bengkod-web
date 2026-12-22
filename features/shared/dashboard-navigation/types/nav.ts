import type * as React from "react";
import type { RemixiconComponentType } from "@remixicon/react";

export type DashboardRole = "superadmin" | "admin" | "dosen" | "asisten" | "student";

export interface NavChild { title: string; href: string }

export interface NavItem {
  id: string;                 // stabil, mis. "kelas", "riwayat-kelas"
  title: string;
  href?: string;              // tidak ada jika item hanya induk submenu
  icon: RemixiconComponentType;
  exact?: boolean;            // true untuk root dashboard
  tourId?: string;            // mis. "tour-kelas" (student)
  children?: NavChild[];      // submenu statis
  dynamicChildren?: boolean;  // submenu diisi saat runtime (lihat navChildren)
}

export interface NavChildrenState { status: "loading" | "ready"; items: NavChild[] }

export interface BreadcrumbItem { text: string; href?: string; alwaysShow?: boolean; loading?: boolean }

export interface DashboardShellProps {
  role: DashboardRole;
  breadcrumbItems?: BreadcrumbItem[];
  activePathname?: string;
  breadcrumbSlot?: React.ReactNode;
  navChildren?: Record<string, NavChildrenState>; // key = NavItem.id
  footerVariant?: "default" | "with-links";
  contentClassName?: string;                       // padding konten lama per layout
  sidebarActions?: React.ReactNode;                 // slot di footer sidebar, di atas tombol Keluar (mis. "Lihat Panduan Lagi" student)
  children: React.ReactNode;
}
