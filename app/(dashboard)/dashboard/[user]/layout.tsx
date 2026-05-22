"use client";
import Aside from "@/app/component/dashboard/admin/Aside";
import Footer from "@/app/component/dashboard/admin/Footer";
import Nav from "@/app/component/dashboard/admin/Nav";
import PageNotFound from "@/app/component/general/PageNotFound";
import { usePathname } from "next/navigation";
import React, { useState, useEffect } from "react";

interface LayoutProps {
  children: React.ReactNode;
}

interface BreadcrumbItem {
  text: string;
  href?: string;
}

const Layout = ({ children }: LayoutProps) => {
  const url = usePathname();
  const parts = url.split("/");
  const userRole = parts[2];

  const validRoles = ["superadmin", "admin", "dosen", "asisten"];
  const accessed = validRoles.includes(userRole);

  // Initial state: read from localStorage for desktop. If stored = "false" → collapsed, else → open (default)
  const [sidebarIsOpen, setSidebarIsOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  // After hydration, read localStorage and set correct state
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);

      // Mobile: always collapsed. Desktop: use localStorage or default open
      if (mobile) {
        setSidebarIsOpen(false);
      } else {
        const stored = localStorage.getItem("sidebar_open");
        if (stored === "false") {
          setSidebarIsOpen(false);
        } else {
          setSidebarIsOpen(true); // default open
        }
      }
      setIsHydrated(true);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);

    return () => window.removeEventListener("resize", checkMobile);
  }, [url]);

  useEffect(() => {
    // Desktop only: persist sidebar state after hydration
    if (isHydrated && !isMobile) {
      localStorage.setItem("sidebar_open", String(sidebarIsOpen));
    }
  }, [sidebarIsOpen, isMobile, isHydrated]);

  const toggleSidebar = () => {
    setSidebarIsOpen(!sidebarIsOpen);
  };

  const pathParts = url.split("/").filter(Boolean);

  const items: BreadcrumbItem[] = pathParts.map((part, index) => {
    const href = `/${pathParts.slice(0, index + 1).join("/")}`;
    return { text: part.charAt(0).toUpperCase() + part.slice(1), href };
  });

  function convertToTitleCase(input: string): string {
    return input
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }

  function modifyBreadcrumb(data: BreadcrumbItem[]): BreadcrumbItem[] {
    const modifiedData: BreadcrumbItem[] = [];

    for (let i = 0; i < data.length; i++) {
      if (i === 0) {
        const firstData = data[0];
        modifiedData.push({ text: convertToTitleCase(firstData.text) });
      } else {
        if (data[i].text == "Pengguna") {
          modifiedData.push({ text: convertToTitleCase(data[i].text) });
        } else {
          if (data.length - 1 === i) {
            const lastItem = data[data.length - 1];
            modifiedData.push({ text: convertToTitleCase(lastItem.text) });
          } else {
            modifiedData.push({
              text: convertToTitleCase(data[i].text),
              href: data[i].href,
            });
          }
        }
      }
    }

    return modifiedData;
  }

  const modifiedData = modifyBreadcrumb(items);

  return accessed ? (
    <div className="flex min-h-screen [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:none]">
      <Aside user={userRole} open={sidebarIsOpen} setOpen={toggleSidebar} />

      <div className={`flex-1 flex flex-col min-h-screen min-w-0 transition-all duration-300 ease-in-out ${sidebarIsOpen ? "pl-64" : "pl-0"}`}>
        <Nav open={sidebarIsOpen} setOpen={toggleSidebar} breadcrumbItems={modifiedData} />

        <div className="flex-1 px-2 py-4 lg:p-4 pt-[3px]">
          <div className="px-2 py-4 lg:p-4">
            <main className="mt-2 lg:mt-2">{children}</main>
          </div>
        </div>

        <Footer />
      </div>
    </div>
  ) : (
    <PageNotFound />
  );
};

export default Layout;