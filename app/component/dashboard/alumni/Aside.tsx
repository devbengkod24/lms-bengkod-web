"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";
import { logout as apiLogout } from "@/app/api/auth";
import { toast } from "react-toastify";
import { getApiErrorMessage } from "@/app/lib/apiErrors";

interface AsideProps {
  user: string;
  open: boolean;
  setOpen: (isOpen: boolean) => void;
  isMobile: boolean;
}

const navigations = [
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M9.30457 1.21117L1.50457 6.48603C1.18802 6.7001 1 7.04665 1 7.41605V17.2882C1 18.2336 1.80589 19 2.8 19H17.2C18.1941 19 19 18.2336 19 17.2882V7.41605C19 7.04665 18.812 6.70011 18.4954 6.48603L10.6954 1.21117C10.2791 0.92961 9.72092 0.929609 9.30457 1.21117Z"
          fill="#1E3A8A"
          stroke="white"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path d="M7 19V12.1528C7 11.5226 7.53726 11.0116 8.2 11.0116H11.8C12.4627 11.0116 13 11.5226 13 12.1528V19" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
    title: "Dashboard",
    link: "/dashboard/alumni",
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z"
          fill="#1E3A8A"
          stroke="white"
          strokeWidth="1.5"
        />
        <path
          d="M20 21C20 18.8783 19.1571 16.8434 17.6569 15.3431C16.1566 13.8429 14.1217 13 12 13C9.87827 13 7.84344 13.8429 6.34315 15.3431C4.84285 16.8434 4 18.8783 4 21"
          stroke="#1E3A8A"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    ),
    title: "Profil Saya",
    link: "/dashboard/alumni/profil",
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="2" y="7" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="1.75" />
        <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2" stroke="currentColor" strokeWidth="1.75" />
        <circle cx="12" cy="13" r="1" fill="currentColor" />
      </svg>
    ),
    title: "Lowongan Kerja",
    link: "/dashboard/alumni/lowongan",
  },
];

const AlumniAside = ({ user, open, setOpen, isMobile }: AsideProps) => {
  const pathname = usePathname();

  const handleLogout = async () => {
    try {
      await apiLogout();
      window.location.href = "/";
    } catch (error: any) {
      toast.error(getApiErrorMessage(error) || "Gagal keluar, coba lagi.");
    }
  };

  return (
    <aside
      id="alumni-sidebar"
      className={`fixed top-0 left-0 bottom-0 w-64 bg-white border-r border-gray-200
        transition-transform duration-300 ease-in-out overflow-hidden
        ${isMobile ? "z-[70] shadow-2xl" : "z-30"}
        ${open ? "translate-x-0" : "-translate-x-full"}`}
      aria-label="Sidebar Alumni"
    >
      <div className="h-full px-3 pb-4 overflow-y-auto bg-white [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:none]">
        {/* Logo */}
        <div className="flex items-center justify-center py-6 pr-3">
          <Link href="/">
            <Image
              src={"/logo/bengkelkoding-text.png"}
              alt="Bengkel Koding"
              width={120}
              height={120}
            />
          </Link>
        </div>

        {/* Badge role */}
        <div className="px-2 mb-4">
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-[#1E3A8A] border border-blue-200 w-full justify-center">
            Alumni Bengkel Koding
          </span>
        </div>

        {/* Navigasi */}
        <ul className="space-y-1 font-medium">
          {navigations.map((nav, index) => (
            <li key={index}>
              <Link
                href={nav.link}
                className={`flex items-center gap-3 p-2.5 rounded-lg transition-all ease-in-out duration-200 text-sm
                  ${nav.link === pathname
                    ? "bg-[#1E3A8A] text-white fill-white"
                    : "text-gray-700 hover:bg-blue-50 hover:text-[#1E3A8A]"
                  }`}
              >
                {nav.icon}
                <span className="ms-1">{nav.title}</span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="w-full h-0.5 my-4 bg-gray-100" />

        {/* Logout */}
        <ul className="space-y-2 font-medium">
          <li>
            <button
              id="btn-logout-alumni"
              onClick={handleLogout}
              className="flex items-center w-full p-2.5 text-gray-500 rounded-lg hover:bg-red-50 hover:text-red-600 transition-all ease-in-out duration-200"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 22 22" fill="none">
                <path
                  d="M12.0337 16.9999L6.20039 10.9999M6.20039 10.9999L12.0337 4.9999M6.20039 10.9999H20.6004M1.40039 1.3999V20.5999"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="ms-3 text-sm">Keluar</span>
            </button>
          </li>
        </ul>
      </div>
    </aside>
  );
};

export default AlumniAside;
