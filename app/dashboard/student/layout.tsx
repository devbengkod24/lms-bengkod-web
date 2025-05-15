"use client";
import StudentFooter from "@/app/component/dashboard/student/Footer";
import StudentHeader from "@/app/component/dashboard/student/Header";
import Aside from "@/app/component/dashboard/student/Aside";
import React, { Suspense, useState } from "react";
import { usePathname } from "next/navigation";
import Nav from "@/app/component/dashboard/admin/Nav";

interface LayoutProps {
  children: React.ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const url = usePathname();
  const parts = url.split("/");
  const userRole = parts[2];

  const [sidebarIsOpen, setSidebarIsOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarIsOpen(!sidebarIsOpen);
  };

  return (
    <div>
      <StudentHeader />
      <Nav open={sidebarIsOpen} setOpen={toggleSidebar} />
      <Aside user={userRole} open={sidebarIsOpen} setOpen={toggleSidebar} />
      <div className="min-h-screen py-4 sm:ml-64 bg-[#DEDFE1]a">
        <main className="min-h-screen lg:mt-4 max-w-6xl mx-auto px-4 lg:px-2 py-4">
          <Suspense fallback={<div className="text-center">Loading...</div>}>
            {children}
          </Suspense>
        </main>
      </div>
      <StudentFooter />
    </div>
  );
};

export default Layout;
