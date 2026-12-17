"use client";

import { useStudentHeader } from "../dashboard-navigation/hooks/useStudentHeader";
import Avatar from "@/features/shared/components/Avatar";
import Image from "next/image";
import Link from "next/link";
import React from "react";

const StudentHeader = () => {
  const { dropdownVisible, toggleDropdown, dropdownRef, profile, handleLogout } = useStudentHeader();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-line bg-surface">
      <div className="max-w-7xl mx-auto px-2 lg:px-4 py-4 flex items-center justify-between">
        <Link href={"/"}>
          <Image
            src={"/logo/bengkelkoding-text.png"}
            alt={"Bengkel Koding"}
            width={110}
            height={110}
          />
        </Link>
        {/* Avatar Dropdown */}
        <div className="relative" ref={dropdownRef}>
          {/* Avatar (image atau inisial fallback) */}
          <div onClick={toggleDropdown} className="cursor-pointer">
            <Avatar
              src={profile.image}
              name={profile.name}
              alt="Photo Profile"
              size="w-10 h-10"
              textSize="text-sm"
            />
          </div>
          {/* Dropdown Menu */}
          {dropdownVisible && (
            <div
              id="userDropdown"
              className="absolute right-0 mt-2 z-10 bg-white divide-y divide-gray-100 rounded-lg shadow overflow-hidden min-w-48"
            >
              <div className="px-4 py-3 text-sm text-gray-900 flex flex-col gap-1">
                <p className="text-xs md:text-sm font-medium">{profile.name}</p>
                <p className="text-xs md:text-sm">
                  {profile.email}
                </p>
                <p className="text-xs md:text-sm">
                  {profile.identity_code}
                </p>
              </div>
              <ul
                className="py-2 text-sm text-gray-700"
                aria-labelledby="avatarButton"
              >
                <li>
                  <a
                    href="/dashboard/student/profile"
                    className="text-xs md:text-sm block px-4 py-2 hover:bg-gray-100"
                  >
                    Pengaturan
                  </a>
                </li>
              </ul>
              <div className="py-1">
                <a
                  href="#"
                  className="text-xs md:text-sm block px-4 py-2 text-red-700 hover:bg-red-100"
                  onClick={handleLogout}
                >
                  Keluar
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default StudentHeader;
