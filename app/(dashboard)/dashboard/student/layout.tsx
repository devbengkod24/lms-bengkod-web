"use client";
import StudentFooter from "@/app/component/dashboard/student/Footer";
import Aside from "@/app/component/dashboard/student/Aside";
import { ClassroomProvider } from "@/app/component/dashboard/student/ClassroomContext";
import React, { Suspense, useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Nav from "@/app/component/dashboard/admin/Nav";

interface LayoutProps {
  children: React.ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const url = usePathname();
  const parts = url.split("/");
  const userRole = parts[2];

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

  const pathParts = url.split("/").filter(Boolean);

  const items = pathParts.map((part, index) => {
    const href = `/${pathParts.slice(0, index + 1).join("/")}`;
    return { text: part.charAt(0).toUpperCase() + part.slice(1), href };
  });

  function convertToTitleCase(input: string): string {
    return input.split("-").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
  }

  function modifyBreadcrumb(data: typeof items): { text: string; href?: string }[] {
    const modifiedData: { text: string; href?: string }[] = [];
    for (let i = 0; i < data.length; i++) {
      if (i === 0) {
        modifiedData.push({ text: convertToTitleCase(data[i].text) });
      } else {
        if (data[i].text == "Pengguna") {
          modifiedData.push({ text: convertToTitleCase(data[i].text) });
        } else {
          if (data.length - 1 === i) {
            modifiedData.push({ text: convertToTitleCase(data[data.length - 1].text) });
          } else {
            modifiedData.push({ text: convertToTitleCase(data[i].text), href: data[i].href });
          }
        }
      }
    }
    return modifiedData;
  }

  const modifiedData = modifyBreadcrumb(items);

  return (
    <ClassroomProvider>
      <div className="flex min-h-screen [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:none]">
        <Aside user={userRole} open={sidebarIsOpen} setOpen={toggleSidebar} />
        <div className={`flex-1 flex flex-col min-h-screen min-w-0 transition-all duration-300 ease-in-out ${sidebarIsOpen ? "pl-64" : "pl-0"}`}>
          <Nav open={sidebarIsOpen} setOpen={toggleSidebar} breadcrumbItems={modifiedData} />
          <div className="flex-1 px-2 py-4 lg:p-4 pt-[3px]">
            <div className="px-2 py-4 lg:p-4">
              <main className="mt-2 lg:mt-2 max-w-6xl mx-auto">
                <Suspense fallback={<div className="text-center">Loading...</div>}>
                  {children}
                </Suspense>
              </main>
            </div>
          </div>
          <StudentFooter />
        </div>
      </div>
    </ClassroomProvider>
  );
};

export default Layout;
