"use client";
import Aside from "@/app/component/dashboard/admin/Aside";
import Footer from "@/app/component/dashboard/admin/Footer";
import Nav from "@/app/component/dashboard/admin/Nav";
import PageNotFound from "@/app/component/general/PageNotFound";
import { BreadcrumbLabelProvider } from "@/app/component/dashboard/admin/BreadcrumbLabelContext";
import { useBreadcrumbItems } from "@/app/component/dashboard/admin/breadcrumb/use-breadcrumb-items";
import { usePathname } from "next/navigation";
import React, { useState, useEffect } from "react";
import NotificationPopup from "@/app/component/general/NotificationPopup";

interface LayoutProps {
  children: React.ReactNode;
}

const LayoutInner = ({ children }: LayoutProps) => {
  const url = usePathname();
  const parts = url.split("/");
  const userRole = parts[2];
  const breadcrumbItems = useBreadcrumbItems();

  const validRoles = ["superadmin", "admin", "dosen", "asisten"];
  const accessed = validRoles.includes(userRole);

  const [sidebarIsOpen, setSidebarIsOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);

      if (mobile) {
        setSidebarIsOpen(false);
      } else {
        const stored = localStorage.getItem("sidebar_open");
        if (stored === "false") {
          setSidebarIsOpen(false);
        } else {
          setSidebarIsOpen(true);
        }
      }
      setIsHydrated(true);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);

    return () => window.removeEventListener("resize", checkMobile);
  }, [url]);

  useEffect(() => {
    if (isHydrated && !isMobile) {
      localStorage.setItem("sidebar_open", String(sidebarIsOpen));
    }
  }, [sidebarIsOpen, isMobile, isHydrated]);

  const toggleSidebar = () => {
    setSidebarIsOpen(!sidebarIsOpen);
  };

  const closeSidebar = () => {
    setSidebarIsOpen(false);
  };

  return accessed ? (
    <div className="flex min-h-screen [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:none]">
      <Aside
        user={userRole}
        open={sidebarIsOpen}
        setOpen={toggleSidebar}
        isMobile={isMobile}
      />

      {isMobile && sidebarIsOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-[65] transition-opacity duration-300 ease-in-out"
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}

      <div
        className={`flex-1 flex flex-col min-h-screen min-w-0 transition-all duration-300 ease-in-out ${!isMobile && sidebarIsOpen ? "pl-64" : "pl-0"
          }`}
      >
        <Nav
          open={sidebarIsOpen}
          setOpen={toggleSidebar}
          breadcrumbItems={breadcrumbItems}
        />

        <div className="flex-1 px-6 py-6">
          <main>{children}</main>
        </div>

        <Footer />
      </div>
    </div>
  ) : (
    <PageNotFound />
  );
};

const Layout = ({ children }: LayoutProps) => (
  <BreadcrumbLabelProvider>
    <LayoutInner>{children}</LayoutInner>
  </BreadcrumbLabelProvider>
);

export default Layout;