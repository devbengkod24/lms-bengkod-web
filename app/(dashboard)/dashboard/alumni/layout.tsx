"use client";

import { DashboardShell } from "@/features/shared/dashboard-navigation";
import React, { Suspense } from "react";
import { usePathname } from "next/navigation";

interface LayoutProps {
  children: React.ReactNode;
}

interface BreadcrumbItem {
  text: string;
  href?: string;
  alwaysShow?: boolean;
}

const ALWAYS_SHOW_MOBILE = ["Alumni", "Student", "Admin", "Superadmin", "Dosen", "Asisten"];

const AlumniLayout = ({ children }: LayoutProps) => {
  const url = usePathname();

  // Breadcrumb helper
  const pathParts = url.split("/").filter(Boolean);
  const items = pathParts.map((part, index) => {
    const href = `/${pathParts.slice(0, index + 1).join("/")}`;
    return { text: part.charAt(0).toUpperCase() + part.slice(1), href };
  });

  function convertToTitleCase(input: string): string {
    return input.split("-").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
  }

  function modifyBreadcrumb(data: typeof items): BreadcrumbItem[] {
    const modifiedData: BreadcrumbItem[] = [];
    for (let i = 0; i < data.length; i++) {
      const text = convertToTitleCase(data[i].text);
      const alwaysShow = ALWAYS_SHOW_MOBILE.includes(text);
      if (i === 0) {
        modifiedData.push({ text, alwaysShow });
      } else {
        if (data.length - 1 === i) {
          modifiedData.push({ text, alwaysShow });
        } else {
          modifiedData.push({ text, href: data[i].href, alwaysShow });
        }
      }
    }
    return modifiedData;
  }

  const breadcrumbItems = modifyBreadcrumb(items);

  return (
    <DashboardShell
      role="alumni"
      breadcrumbItems={breadcrumbItems}
      footerVariant="with-links"
      contentClassName="flex-1 px-6 lg:px-10 py-6"
    >
      <Suspense fallback={<div className="text-center py-10 text-gray-500">Memuat...</div>}>
        {children}
      </Suspense>
    </DashboardShell>
  );
};

export default AlumniLayout;
