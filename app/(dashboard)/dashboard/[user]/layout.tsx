"use client";
import PageNotFound from "@/features/shared/components/PageNotFound";
import { BreadcrumbLabelProvider } from "@/features/admin/context/BreadcrumbLabelContext";
import { useBreadcrumbItems } from "@/features/admin/breadcrumb/use-breadcrumb-items";
import { DashboardShell, TopbarBreadcrumb, type DashboardRole } from "@/features/shared/dashboard-navigation";
import { usePathname } from "next/navigation";
import React, { Suspense } from "react";

interface LayoutProps {
  children: React.ReactNode;
}

const validRoles: readonly DashboardRole[] = ["superadmin", "admin", "dosen", "asisten"];

function isValidUserRole(role: string): role is DashboardRole {
  return (validRoles as readonly string[]).includes(role);
}

const AdminBreadcrumb = () => {
  const breadcrumbItems = useBreadcrumbItems();
  return <TopbarBreadcrumb items={breadcrumbItems} />;
};

const LayoutInner = ({ children }: LayoutProps) => {
  const url = usePathname();
  const parts = url.split("/");
  const userRole = parts[2];

  const accessed = isValidUserRole(userRole);

  return accessed ? (
    <DashboardShell
      role={userRole}
      breadcrumbSlot={
        <Suspense fallback={null}>
          <AdminBreadcrumb />
        </Suspense>
      }
      footerVariant="default"
      contentClassName="flex-1 px-6 py-6"
    >
      {children}
    </DashboardShell>
  ) : (
    <PageNotFound />
  );
};

const Layout = ({ children }: LayoutProps) => (
  <BreadcrumbLabelProvider>
    <Suspense fallback={<div className="min-h-screen bg-canvas" />}>
      <LayoutInner>{children}</LayoutInner>
    </Suspense>
  </BreadcrumbLabelProvider>
);

export default Layout;