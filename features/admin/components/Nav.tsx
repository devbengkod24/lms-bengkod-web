import { logout } from "@/app/api/auth";
import { getProfile } from "@/app/api/general";
import Avatar from "@/features/shared/components/Avatar";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import Cookies from "js-cookie";
import type { BreadcrumbItem } from "../breadcrumb/use-breadcrumb-items";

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

  // =========================
  // NOTIFICATION
  // =========================

  const [notificationIsOpen, setNotificationIsOpen] = useState(false);

const [notifications, setNotifications] = useState([
  {
    id: 1,
    title: "Tugas baru dibuka",
    body: "Tugas 3 Linked List telah dibuka untuk dikerjakan.",
    time: "5 menit yang lalu",
    read: false,
    href: "/dashboard/student/kelas/1",
  },
  {
    id: 2,
    title: "Deadline tugas besok",
    body: "Tugas Algoritma & Struktur Data akan berakhir besok.",
    time: "1 jam yang lalu",
    read: false,
    href: "/dashboard/student/kelas/2",
  },
  {
    id: 3,
    title: "Pengumpulan berhasil",
    body: "Tugas Pemrograman Web berhasil dikumpulkan.",
    time: "Kemarin",
    read: true,
    href: "/dashboard/student/kelas/3",
  },
]);

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  const notificationRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const breadcrumbRef = useRef<HTMLDivElement>(null);

  const [breadcrumbDropdownOpen, setBreadcrumbDropdownOpen] =
    useState(false);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      if (
        notificationRef.current &&
        !notificationRef.current.contains(target)
      ) {
        setNotificationIsOpen(false);
      }

      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(target)
      ) {
        setProfileIsOpen(false);
      }

      if (
        breadcrumbRef.current &&
        !breadcrumbRef.current.contains(target)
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
    setProfileIsOpen((prev) => !prev);
    setNotificationIsOpen(false);
  };

  const toggleNotification = () => {
    setNotificationIsOpen((prev) => !prev);
    setProfileIsOpen(false);
  };

const handleNotificationClick = (id: number) => {
  const notification = notifications.find(
    (item) => item.id === id
  );

  setNotifications((prev) =>
    prev.map((item) =>
      item.id === id
        ? {
            ...item,
            read: true,
          }
        : item
    )
  );

  if (notification?.href) {
    window.location.href = notification.href;
  }
};

  const handleDeleteNotification = (
    event: React.MouseEvent,
    id: number
  ) => {
    event.stopPropagation();

    setNotifications((prev) =>
      prev.filter((notification) => notification.id !== id)
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications((prev) =>
      prev.map((notification) => ({
        ...notification,
        read: true,
      }))
    );
  };

  const handleLogout = async () => {
    try {
      await logout();
      window.location.href = "/";
    } catch (error) {
      console.error(error);
    }
  };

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
              className="inline-flex items-center p-2 ml-1 text-sm fill-neutral2 rounded-lg hover:bg-neutral5 focus:outline-none shrink-0"
              onClick={() => setOpen(!open)}
            >
              <span className="sr-only">
                Toggle sidebar
              </span>

              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="24px"
                viewBox="0 0 24 24"
                width="24px"
                fill="currentColor"
              >
                <path d="M0 0h24v24H0z" fill="none" />
                <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z" />
              </svg>
            </button>

            {/* BREADCRUMB */}
            <div
              className="relative flex items-center text-sm text-neutral1 min-w-0 flex-1"
              ref={breadcrumbRef}
            >
              {(() => {
                const isMobileVisible = (index: number) => {
                  const isFirst = index === 0;
                  const isLast =
                    index === breadcrumbItems.length - 1;
                  const isSecondLast =
                    index === breadcrumbItems.length - 2;

                  return (
                    isFirst ||
                    isLast ||
                    isSecondLast ||
                    breadcrumbItems[index].alwaysShow
                  );
                };

                const hiddenItems = breadcrumbItems.filter(
                  (_, index) => !isMobileVisible(index)
                );

                return breadcrumbItems.map((item, index) => {
                  const isFirst = index === 0;
                  const isLast =
                    index === breadcrumbItems.length - 1;
                  const shouldShowOnMobile =
                    isMobileVisible(index);

                  const hideOnMobile =
                    hiddenItems.length > 0 &&
                    !shouldShowOnMobile;

                  return (
                    <React.Fragment key={index}>
                      {index > 0 && (
                        <span
                          className={`mx-2 shrink-0 ${
                            hideOnMobile
                              ? "hidden lg:inline"
                              : ""
                          }`}
                        >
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

          {/* RIGHT SIDE */}
          <div className="flex items-center gap-3 shrink-0">

            {/* ========================= */}
            {/* NOTIFICATION */}
            {/* ========================= */}

            <div
              className="relative flex items-center"
              ref={notificationRef}
            >
              <button
                type="button"
                onClick={toggleNotification}
                className="relative flex items-center justify-center w-9 h-9 rounded-full text-neutral2 hover:bg-neutral5 hover:text-primary2 transition-colors focus:outline-none focus:ring-2 focus:ring-primary5"
                aria-label="Notifikasi"
                aria-expanded={notificationIsOpen}
              >
                {/* BELL ICON */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>

                {/* UNREAD BADGE */}
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-red1 text-white text-[9px] font-semibold flex items-center justify-center border-2 border-white">
                    {unreadCount > 9
                      ? "9+"
                      : unreadCount}
                  </span>
                )}
              </button>

              {/* NOTIFICATION DROPDOWN */}
              {notificationIsOpen && (
                <div className="absolute top-11 right-0 z-[70] w-[350px] max-w-[calc(100vw-24px)] rounded-xl bg-white border border-neutral4/70 shadow-xl shadow-neutral1/10 overflow-hidden">

                  {/* HEADER */}
                  <div className="px-4 py-3 border-b border-neutral4/70">
                    <div className="flex items-center justify-between gap-3">

                      <div>
                        <h3 className="text-sm font-semibold text-neutral1">
                          Notifikasi
                        </h3>

                        <p className="text-[11px] text-neutral3 mt-0.5">
                          {unreadCount > 0
                            ? `${unreadCount} notifikasi belum dibaca`
                            : "Semua sudah dibaca"}
                        </p>
                      </div>

                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={handleMarkAllAsRead}
                          className="text-[11px] font-medium text-primary2 hover:text-primary1 whitespace-nowrap"
                        >
                          Tandai semua
                        </button>
                      )}
                    </div>
                  </div>

                  {/* LIST */}
                  <div className="max-h-[360px] overflow-y-auto">

                    {notifications.length === 0 ? (
                      /* EMPTY STATE */
                      <div className="px-5 py-10 text-center">

                        <div className="mx-auto mb-2 w-10 h-10 rounded-full bg-neutral5 flex items-center justify-center text-neutral3">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                          </svg>
                        </div>

                        <p className="text-xs font-medium text-neutral2">
                          Tidak ada notifikasi
                        </p>

                        <p className="text-[11px] text-neutral3 mt-1">
                          Notifikasi baru akan muncul di sini.
                        </p>
                      </div>
                    ) : (
                      /* NOTIFICATION ITEMS */
                      notifications.map((notification) => (
                        <div
                          key={notification.id}
                          onClick={() =>
                            handleNotificationClick(
                              notification.id
                            )
                          }
                          className={`group flex gap-3 px-4 py-3 border-b border-neutral4/50 cursor-pointer transition-colors hover:bg-primary5/40 ${
                            !notification.read
                              ? "bg-blue-50/60"
                              : "bg-white"
                          }`}
                        >

                          {/* ICON */}
                          <div
                            className={`mt-0.5 shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${
                              !notification.read
                                ? "bg-primary5 text-primary2"
                                : "bg-neutral5 text-neutral3"
                            }`}
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="15"
                              height="15"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M12 3v18" />
                              <path d="M5 8h14" />
                              <path d="M5 16h14" />
                            </svg>
                          </div>

                          {/* CONTENT */}
                          <div className="min-w-0 flex-1">

                            <div className="flex items-start justify-between gap-2">
                              <p
                                className={`text-xs ${
                                  !notification.read
                                    ? "font-semibold text-neutral1"
                                    : "font-medium text-neutral2"
                                }`}
                              >
                                {notification.title}
                              </p>

                              {!notification.read && (
                                <span className="mt-1.5 shrink-0 w-1.5 h-1.5 rounded-full bg-primary2" />
                              )}
                            </div>

                            <p className="text-[11px] text-neutral3 leading-relaxed mt-1">
                              {notification.body}
                            </p>

                            <p className="text-[10px] text-neutral3 mt-1.5">
                              {notification.time}
                            </p>
                          </div>

                          {/* DELETE */}
                          <button
                            type="button"
                            onClick={(event) =>
                              handleDeleteNotification(
                                event,
                                notification.id
                              )
                            }
                            className="self-start shrink-0 opacity-0 group-hover:opacity-100 text-neutral3 hover:text-red1 transition-opacity p-1 rounded hover:bg-red3/40"
                            aria-label="Hapus notifikasi"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M3 6h18" />
                              <path d="M8 6V4h8v2" />
                              <path d="M19 6l-1 14H6L5 6" />
                              <path d="M10 11v5M14 11v5" />
                            </svg>
                          </button>

                        </div>
                      ))
                    )}
                  </div>
                  {/* VIEW ALL */}
                  <div className="border-t border-neutral4/70 bg-white">
                    <Link
                      href={`/dashboard/${user_role}/notification`}
                      onClick={() => setNotificationIsOpen(false)}
                      className="flex items-center justify-center px-4 py-3 text-xs font-medium text-primary2 hover:bg-primary5 transition-colors"
                    >
                      View all notification
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* ========================= */}
            {/* PROFILE */}
            {/* ========================= */}

            <div
              className="relative flex items-center"
              ref={dropdownRef}
            >
              <div>
                {isLoading ? (
                  <Skeleton />
                ) : (
                  <button
                    type="button"
                    className="flex text-sm rounded-full focus:ring-4 focus:ring-primary5"
                    aria-expanded={profileIsOpen}
                    onClick={toggleProfile}
                  >
                    <span className="sr-only">
                      Open user menu
                    </span>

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

              {/* PROFILE DROPDOWN */}
              {profileIsOpen && !isLoading && (
                <div
                  className="absolute top-10 right-0 z-[70] w-64 origin-top-right rounded-xl bg-white border border-neutral4/70 shadow-xl shadow-neutral1/10 overflow-hidden"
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

                  <ul
                    className="py-1.5 text-sm text-neutral1"
                    aria-labelledby="avatarButton"
                  >
                    <li>
                      <a
                        href={`/dashboard/${user_role}/profile`}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs md:text-sm hover:bg-primary5 transition-colors group"
                      >
                        <span className="w-7 h-7 rounded-lg bg-primary5 text-primary2 flex items-center justify-center group-hover:bg-primary2 group-hover:text-white transition-colors">

                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <circle
                              cx="12"
                              cy="12"
                              r="3"
                            />

                            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 1 .33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                          </svg>
                        </span>

                        <span>Pengaturan</span>
                      </a>
                    </li>
                  </ul>

                  <div className="border-t border-neutral4/70" />

                  <ul className="py-1.5">
                    <li>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex items-center gap-2.5 w-full px-4 py-2 text-xs md:text-sm text-red-600 hover:bg-red-50 transition-colors group"
                      >
                        <span className="w-7 h-7 rounded-lg bg-red-50 text-red-500 flex items-center justify-center group-hover:bg-red-500 group-hover:text-white transition-colors">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                            <polyline points="16 17 21 12 16 7" />
                            <line x1="21" y1="12" x2="9" y2="12" />
                          </svg>
                        </span>
                        <span>Keluar</span>
                      </button>
                    </li>
                  </ul>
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