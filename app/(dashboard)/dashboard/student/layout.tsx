"use client";
import { ClassroomProvider } from "@/features/student/context/ClassroomContext";
import React, { Suspense } from "react";
import StudentTour from "@/features/student/components/StudentTour";
import { usePathname } from "next/navigation";
import NotificationPopup from "@/features/shared/components/NotificationPopup";
import { StudentDashboardShell } from "@/features/student/dashboard-navigation";

interface LayoutProps {
  children: React.ReactNode;
}

interface BreadcrumbItem {
  text: string;
  href?: string;
  alwaysShow?: boolean;
}

const ALWAYS_SHOW_MOBILE = ["Student", "Admin", "Superadmin", "Dosen", "Asisten"];

const Layout = ({ children }: LayoutProps) => {
  const url = usePathname();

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
        if (data[i].text == "Pengguna") {
          modifiedData.push({ text, alwaysShow });
        } else {
          if (data.length - 1 === i) {
            modifiedData.push({ text, alwaysShow });
          } else {
            modifiedData.push({ text, href: data[i].href, alwaysShow });
          }
        }
      }
    }
    return modifiedData;
  }

  const modifiedData = modifyBreadcrumb(items);

  return (
    <ClassroomProvider>
      <StudentTour />

      <StudentDashboardShell
        breadcrumbItems={modifiedData}
        footerVariant="with-links"
        contentClassName="flex-1 px-6 py-6"
      >
        {/* Popup notifikasi mahasiswa */}
        <NotificationPopup />

        <Suspense fallback={<div className="text-center">Loading...</div>}>
          {children}
        </Suspense>
      </StudentDashboardShell>
    </ClassroomProvider>
  );
};

export default Layout;