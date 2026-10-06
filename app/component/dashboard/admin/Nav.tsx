import { logout } from "@/app/api/auth";
import { getProfile } from "@/app/api/general";
import Avatar from "@/app/component/general/Avatar";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import Cookies from "js-cookie";
import type { BreadcrumbItem } from "./breadcrumb/use-breadcrumb-items";

interface NavProps {
  open: boolean;
  setOpen: (isOpen: boolean) => void;
  breadcrumbItems?: BreadcrumbItem[];
}

const BreadcrumbSkeleton = () => (
  <span aria-hidden="true" className="block h-3.5 w-20 animate-pulse rounded bg-neutral5" />
);

const Nav = ({ open, setOpen, breadcrumbItems = [] }: NavProps) => {
  let user_role = Cookies.get("user_role");
  if (user_role === "lecture") {
    user_role = "dosen";
  } else if (user_role === "assistant") {
    user_role = "asisten";
  }

  const [profileIsOpen, setProfileIsOpen] = useState(false);
  const [profile, setProfile] = useState({
    id: 0,
    identity_code: "",
    name: "",
    email: "",
    role: "",
    image: "",
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const responseProfile = await getProfile();
      setProfile(responseProfile.data);
      setIsLoading(false);
    };
    fetchData();
  }, []);

  const [notificationIsOpen, setNotificationIsOpen] = useState(false);
  const [breadcrumbDropdownOpen, setBreadcrumbDropdownOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const breadcrumbRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setProfileIsOpen(false);
        setNotificationIsOpen(false);
      }
      if (
        breadcrumbRef.current &&
        !breadcrumbRef.current.contains(event.target as Node)
      ) {
        setBreadcrumbDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const toggleProfile = () => {
    setProfileIsOpen(!profileIsOpen);
  };

  const toggleNotification = () => {
    setNotificationIsOpen(!notificationIsOpen);
  };

  const handleLogout = async () => {
    try {
      await logout();
      window.location.href = "/";
    } catch (error) {
      
    }
  };

  // Skeleton component
  const Skeleton = () => (
    <div className="animate-pulse flex items-center gap-2">
      <div className="w-8 h-8 bg-gray-200 rounded-full" />
    </div>
  );

  return (
    <nav className="sticky top-0 z-[60] bg-white border-b border-neutral4 shadow-sm">
      <div className="w-full px-3 py-3 lg:px-5 lg:pl-3">
        <div className="flex items-center justify-between">
          <div className="flex min-w-0 flex-1 items-center justify-start gap-3">
            <button
              data-drawer-target="logo-sidebar"
              data-drawer-toggle="logo-sidebar"
              aria-controls="logo-sidebar"
              type="button"
              className="inline-flex items-center p-2 ml-1 text-sm fill-neutral2 rounded-lg hover:bg-neutral5 focus:outline-none"
              onClick={() => setOpen(!open)}
            >
              <span className="sr-only">Toggle sidebar</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="24px"
                viewBox="0 0 24 24"
                width="24px"
              >
                <path d="M0 0h24v24H0V0z" fill="none" />
                <path d="M20 11H4c-.55 0-1 .45-1 1s.45 1 1 1h16c.55 0 1-.45 1-1s-.45-1-1-1zM4 18h10c.55 0 1-.45 1-1s-.45-1-1-1H4c-.55 0-1 .45-1 1s.45 1 1 1zM20 6H4c-.55 0-1 .45-1 1v.01c0 .55.45 1 1 1h16c.55 0 1-.45 1-1V7c0-.55-.45-1-1-1z" />
              </svg>
            </button>
            <div className="relative flex items-center text-sm text-neutral1 min-w-0 flex-1" ref={breadcrumbRef}>
              {(() => {
                const isMobileVisible = (index: number) => {
                  const isFirst = index === 0;
                  const isLast = index === breadcrumbItems.length - 1;
                  const isSecondLast = index === breadcrumbItems.length - 2;
                  return isFirst || isLast || isSecondLast || breadcrumbItems[index].alwaysShow;
                };

                const hiddenItems = breadcrumbItems.filter((_, index) => !isMobileVisible(index));

                return breadcrumbItems.map((item, index) => {
                  const isFirst = index === 0;
                  const isLast = index === breadcrumbItems.length - 1;
                  const shouldShowOnMobile = isMobileVisible(index);
                  const hideOnMobile = hiddenItems.length > 0 && !shouldShowOnMobile;

                  return (
                    <React.Fragment key={index}>
                      {index > 0 && (
                        <span className={`mx-2 shrink-0 ${hideOnMobile ? "hidden lg:inline" : ""}`}>
                          ›
                        </span>
                      )}
                      {isFirst && hiddenItems.length > 0 && (
                        <span className="relative mr-2 lg:hidden">
                          <button
                            type="button"
                            onClick={() => setBreadcrumbDropdownOpen(!breadcrumbDropdownOpen)}
                            className="text-neutral3 hover:text-primary1 px-1 rounded"
                          >
                            ...
                          </button>
                          {breadcrumbDropdownOpen && (
                            <div className="absolute top-6 left-0 z-50 min-w-[160px] py-1.5 bg-white border border-neutral4/70 rounded-lg shadow-lg">
                              {hiddenItems.map((hidden, hIdx) => (
                                <a
                                  key={hIdx}
                                  href={hidden.href}
                                  title={hidden.loading ? undefined : hidden.text}
                                  onClick={() => setBreadcrumbDropdownOpen(false)}
                                  className="block max-w-[16rem] truncate px-3 py-1.5 text-xs whitespace-nowrap hover:bg-neutral5 hover:text-primary1"
                                >
                                  {hidden.loading ? <BreadcrumbSkeleton /> : hidden.text}
                                </a>
                              ))}
                            </div>
                          )}
                        </span>
                      )}
                      <span
                        className={`min-w-0 whitespace-nowrap ${isFirst ? "hidden lg:inline" : hideOnMobile ? "hidden lg:inline" : ""
                          }`}
                      >
                        {item.loading ? (
                          <BreadcrumbSkeleton />
                        ) : item.href ? (
                          <a
                            href={item.href}
                            title={item.text}
                            className="block max-w-[10rem] truncate hover:text-primary1 lg:max-w-[14rem]"
                          >
                            {item.text}
                          </a>
                        ) : (
                          <span
                            title={item.text}
                            aria-current={isLast ? "page" : undefined}
                            className={`block truncate font-medium ${isLast ? "max-w-[16rem] lg:max-w-[24rem]" : "max-w-[10rem] lg:max-w-[14rem]"}`}
                          >
                            {item.text}
                          </span>
                        )}
                      </span>
                    </React.Fragment>
                  );
                });
              })()}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative flex items-center" ref={dropdownRef}>
              {/* Notification button, skeleton not needed */}
              {notificationIsOpen && (
                <div
                  className="absolute top-8 right-0 z-50 my-4 text-base list-none bg-white divide-y divide-gray-100 rounded shadow"
                  id="dropdown-notification"
                >
                  <div className="px-4 py-3">This is Notification</div>
                </div>
              )}
            </div>
            <div className="relative flex items-center" ref={dropdownRef}>
              <div>
                {isLoading ? (
                  <Skeleton />
                ) : (
                  <button
                    type="button"
                    className="flex text-sm rounded-full focus:ring-4 focus:ring-primary5"
                    aria-expanded="false"
                    data-dropdown-toggle="dropdown-profile"
                    onClick={toggleProfile}
                  >
                    <span className="sr-only">Open user menu</span>
                    <div className="mx-auto">
                      <Avatar
                        src={profile.image}
                        name={profile.name}
                        alt="Image Profile"
                        size="w-8 h-8"
                        textSize="text-xs"
                      />
                    </div>
                  </button>
                )}
              </div>
              {profileIsOpen && !isLoading && (
                <div
                  className="absolute top-2 right-0 z-50 w-64 origin-top-right rounded-xl bg-white border border-neutral4/70 shadow-xl shadow-neutral1/10 overflow-hidden"
                  id="dropdown-profile"
                >
                  <div className="px-4 pt-3.5 pb-3 bg-gradient-to-br from-primary1 via-primary2 to-primary3">
                    <div className="flex items-center gap-2.5">
                      <Avatar
                        src={profile.image}
                        name={profile.name}
                        alt="Image Profile"
                        size="w-9 h-9"
                        textSize="text-xs"
                        className="border-2 border-white shadow-sm shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-white truncate">
                          {profile.name}
                        </p>
                        <p className="text-[11px] text-white/80 truncate">
                          {profile.email}
                        </p>
                      </div>
                    </div>
                  </div>
                  <ul className="py-1.5 text-sm text-neutral1" aria-labelledby="avatarButton">
                    <li>
                      <a
                        href={`/dashboard/${user_role}/profile`}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs md:text-sm hover:bg-primary5 transition-colors group"
                      >
                        <span className="w-7 h-7 rounded-lg bg-primary5 text-primary2 flex items-center justify-center group-hover:bg-primary2 group-hover:text-white transition-colors">
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="3" />
                            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                          </svg>
                        </span>
                        <span>Pengaturan</span>
                      </a>
                    </li>
                  </ul>
                  <div className="border-t border-neutral4/70" />
                  {/* <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs md:text-sm text-red2 hover:bg-red3/40 transition-colors group"
                  >
                    <span className="w-7 h-7 rounded-lg bg-red3/60 text-red1 flex items-center justify-center group-hover:bg-red1 group-hover:text-white transition-colors">
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                        <polyline points="16 17 21 12 16 7" />
                        <line x1="21" y1="12" x2="9" y2="12" />
                      </svg>
                    </span>
                    <span className="font-medium">Keluar</span>
                  </button> */}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Nav;
