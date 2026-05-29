"use client";
import { useState, useEffect } from "react";

const SIDEBAR_WIDTH = 260;

export default function SidebarToggle() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem("sidebarCollapsed");
    if (stored === "true") setIsSidebarCollapsed(true);
  }, []);

  const toggleSidebar = () => {
    setIsSidebarCollapsed((prev) => {
      const newValue = !prev;
      localStorage.setItem("sidebarCollapsed", String(newValue));
      return newValue;
    });
  };

  const sidebarCollapsed = mounted ? isSidebarCollapsed : false;

  return (
    <button
      onClick={toggleSidebar}
      className="hidden lg:block absolute top-1/2 -translate-y-1/2 z-10 w-6 h-12 flex items-center justify-center transition-all duration-[0.22s] ease-in-out bg-[#185FA5] border-t border-r border-b border-[#185FA5] rounded-r-md"
      style={{ left: sidebarCollapsed ? 0 : SIDEBAR_WIDTH }}
    >
      <span className="text-white" style={{ fontSize: "16px", fontWeight: 600 }}>
        {sidebarCollapsed ? "››" : "‹‹"}
      </span>
    </button>
  );
}