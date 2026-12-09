"use client";

import { getProfile, getRole } from "@/app/api/general";
import Avatar from "@/features/shared/components/Avatar";
import { loggedIn } from "@/app/api/checkAccessToken";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, {
  useEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { logout } from "@/app/api/auth";
import { getRolePath } from "@/app/lib/getRolePath";

const Header = () => {
  const url = usePathname();
  const activePath = url.split("/")[1];

  const navigations = [
    { link: "", text: "Home" },
    { link: "learning-path", text: "Learning Path" },
    { link: "alumni", text: "Alumni" },
    { link: "karya", text: "Karya" },
    { link: "about", text: "Tentang Kami" },
    { link: "event", text: "Event" },
  ];

  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Dropdown profile
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const menuButton = menuButtonRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusable = () => Array.from(drawerRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? []);
    const focusFrame = requestAnimationFrame(() => focusable()[0]?.focus({ preventScroll: true }));
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
      if (event.key !== "Tab") return;
      const elements = focusable();
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (!drawerRef.current?.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    const breakpoint = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => { if (breakpoint.matches) setMobileMenuOpen(false); };
    breakpoint.addEventListener("change", closeOnDesktop);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      breakpoint.removeEventListener("change", closeOnDesktop);
      menuButton?.focus();
    };
  }, [isMobileMenuOpen]);

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!isMobileMenuOpen);
  };

  const [user, setUser] = useState({
  role: "",
  name: "",
  email: "",
  image: "",
  });
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const login = isMounted && loggedIn();

  useEffect(() => {
    if (login) {
      const fetchData = async () => {
        try {
          const responseRole = await getRole();
          const responseProfile = await getProfile();

          setUser({
            role: responseRole.data.role || "",
            name: responseProfile.data.name || "",
            email: responseProfile.data.email || "",
            image: responseProfile.data.image || "",
          });
        } catch (error) {
          console.error(
            "Gagal mengambil data user:",
            error
          );
        }
      };

      fetchData();
    }
  }, [login]);

  // Tutup dropdown jika klik di luar dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(
          event.target as Node
        )
      ) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  const handleLogout = async () => {
    if (login) {
      try {
        await logout();
        window.location.href = "/";
      } catch (error) {
        console.error("Gagal logout:", error);
      }
    }
  };

  return (
    <header className="bg-[#f7f9fa] bg-opacity-90 backdrop-blur-md w-full sticky top-0 z-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-3.5 flex items-center justify-between">

        {/* ================= LOGO ================= */}
        <Link href="/">
          <Image
            src="/logo/bengkelkoding-text.png"
            alt="Bengkel Koding"
            width={110}
            height={110}
          />
        </Link>

        {/* ================= DESKTOP NAV ================= */}
        <nav aria-label="Navigasi utama" className="hidden lg:flex gap-5 xl:gap-8">
          {navigations.map((nav, index) => {
            const isActive =
              nav.link === activePath;

            return (
              <Link
                key={index}
                href={`/${nav.link}`}
                aria-current={isActive ? "page" : undefined}
                className={`relative flex min-h-11 items-center rounded font-semibold text-sm pb-1 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary1 focus-visible:ring-offset-2 ${
                  isActive
                    ? "text-primary1"
                    : "text-neutral1 hover:text-primary1"
                }`}
              >
                {nav.text}

                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-primary1" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* ================= DESKTOP USER ================= */}
        <div className="hidden lg:block">
          {login ? (
            <div
              className="relative"
              ref={profileRef}
            >
              {/* ================= PROFILE BUTTON ================= */}
              <button
                type="button"
                onClick={() =>
                  setIsProfileOpen(
                    (prev) => !prev
                  )
                }
                className="flex items-center gap-3 bg-primary1 hover:bg-primary2 text-white px-4 py-2 rounded-full transition-all duration-200 shadow-sm"
              >
                {/* Avatar */}
                <Avatar
                  src={user.image}
                  name={user.name}
                  alt="Image Profile"
                  size="w-8 h-8"
                  textSize="text-xs"
                  className="border-2 border-white shadow-sm"
                />

                {/* Nama user */}
                <span className="text-sm font-semibold max-w-[140px] truncate">
                  {user.name || "Memuat..."}
                </span>

                {/* Arrow */}
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`transition-transform duration-200 ${
                    isProfileOpen
                      ? "rotate-180"
                      : ""
                  }`}
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {/* ================= PROFILE DROPDOWN ================= */}
              {isProfileOpen && (
                <div className="absolute right-0 top-[calc(100%+12px)] w-[270px] bg-white rounded-2xl border border-slate-200 shadow-xl shadow-slate-900/10 overflow-hidden">

                  {/* Profile Header */}
                  <div className="px-5 pt-5 pb-4">
                    <div className="flex flex-col items-center">

                      {/* Avatar Besar */}
                      <Avatar
                        src={user.image}
                        name={user.name}
                        alt="Image Profile"
                        size="w-16 h-16"
                        textSize="text-xl"
                        className="shadow-sm"
                      />

                      <p className="mt-3 text-base font-semibold text-neutral1 text-center max-w-[220px] truncate">
                        {user.name || "Memuat..."}
                      </p>

                    </div>
                  </div>

                  <div className="border-t border-slate-200" />

                  {/* ================= MENU ================= */}
                  <div className="p-2">

                    {/* MY DASHBOARD */}
                    <Link
                      href={`/dashboard/${getRolePath(user.role)}`}
                      onClick={() => setIsProfileOpen(false)}
                      className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm text-neutral2 hover:bg-primary5 hover:text-primary1 transition-colors"
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect x="3" y="3" width="7" height="7" />
                        <rect x="14" y="3" width="7" height="7" />
                        <rect x="14" y="14" width="7" height="7" />
                        <rect x="3" y="14" width="7" height="7" />
                      </svg>

                      <span>My Dashboard</span>
                    </Link>

                    {/* MY PROFILE */}
                    <Link
                      href={`/dashboard/${getRolePath(user.role)}/profile`}
                      onClick={() => setIsProfileOpen(false)}
                      className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm text-neutral2 hover:bg-primary5 hover:text-primary1 transition-colors"
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="8" r="4" />
                        <path d="M4 21c0-4 3.5-7 8-7s8 3 8 7" />
                      </svg>

                      <span>My Profile</span>
                    </Link>

                    {/* GANTI PASSWORD */}
                    <Link
                      href={`/dashboard/${getRolePath(user.role)}/profile`}
                      onClick={() => setIsProfileOpen(false)}
                      className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm text-neutral2 hover:bg-primary5 hover:text-primary1 transition-colors"
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect
                          x="3"
                          y="10"
                          width="18"
                          height="11"
                          rx="2"
                        />
                        <path d="M7 10V7a5 5 0 0 1 10 0v3" />
                      </svg>

                      <span>Ganti Password</span>
                    </Link>
                  </div>

                  {/* ================= LOGOUT ================= */}
                  <div className="border-t border-slate-200 p-2">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                        <polyline points="16 17 21 12 16 7" />
                        <line
                          x1="21"
                          y1="12"
                          x2="9"
                          y2="12"
                        />
                      </svg>

                      <span>
                        Logout
                      </span>
                    </button>
                  </div>

                </div>
              )}
            </div>
          ) : (
            <Link
              href="/masuk"
              className="bg-primary1 text-white hover:bg-primary2 px-5 py-2.5 font-semibold text-sm rounded-xl transition-all duration-200 shadow-sm hover:shadow-md"
            >
              Masuk
            </Link>
          )}
        </div>

        {/* ================= MOBILE HAMBURGER ================= */}
        <button
          ref={menuButtonRef}
          type="button"
          className="lg:hidden flex h-11 w-11 items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary1"
          onClick={toggleMobileMenu}
          aria-label="Menu"
          aria-expanded={isMobileMenuOpen}
          aria-controls="public-navigation-menu"
        >
          <svg
            height="24px"
            viewBox="0 -960 960 960"
            width="24px"
            className="fill-neutral1"
          >
            <path d="M160-240q-17 0-28.5-11.5T120-280q0-17 11.5-28.5T160-320h640q17 0 28.5 11.5T840-280q0 17-11.5 28.5T800-240H160Zm0-200q-17 0-28.5-11.5T120-480q0-17 11.5-28.5T160-520h640q17 0 28.5 11.5T840-480q0 17-11.5 28.5T800-440H160Zm0-200q-17 0-28.5-11.5T120-680q0-17 11.5-28.5T160-720h640q17 0 28.5 11.5T840-680q0 17-11.5 28.5T800-640H160Z" />
          </svg>
        </button>

        {/* ================= MOBILE DRAWER ================= */}
        {isMounted &&
          createPortal(
            <div
              className={`fixed inset-0 lg:hidden ${
                isMobileMenuOpen
                  ? "visible z-[999]"
                  : "invisible z-[-1]"
              }`}
            >
              {/* Backdrop */}
              <div
                className={`fixed inset-0 bg-black transition-opacity duration-300 motion-reduce:transition-none ${
                  isMobileMenuOpen
                    ? "opacity-50"
                    : "opacity-0"
                }`}
                onClick={toggleMobileMenu}
              />

              {/* Drawer */}
              <div
                id="public-navigation-menu"
                ref={drawerRef}
                role="dialog"
                aria-modal="true"
                aria-label="Navigasi utama"
                className={`fixed right-0 top-0 h-dvh overflow-y-auto w-4/5 max-w-[300px] bg-white shadow-2xl flex flex-col transition-transform duration-300 motion-reduce:transition-none ${
                  isMobileMenuOpen
                    ? "translate-x-0"
                    : "translate-x-full"
                }`}
              >
                {/* Header */}
                <div className="flex items-center justify-end px-5 py-4 border-b border-slate-200">
                  <button
                    type="button"
                    aria-label="Tutup menu"
                    onClick={toggleMobileMenu}
                    className="flex h-11 w-11 items-center justify-center rounded-lg hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary1"
                  >
                    <svg
                      height="20px"
                      viewBox="0 -960 960 960"
                      width="20px"
                      className="fill-neutral1"
                    >
                      <path d="M480-424 284-228q-11 11-28 11t-28-11q-11-11-11-28t11-28l196-196-196-196q-11-11-11-28t11-28q11-11 28-11t28 11l196 196 196-196q11-11 28-11t28 11q11 11 11 28t-11 28L536-480l196 196q11 11 11 28t-11 28q-11 11-28 11t-28-11L480-424Z" />
                    </svg>
                  </button>
                </div>

                {/* Nav links */}
                <nav aria-label="Navigasi utama" className="flex flex-col px-4 py-4 gap-1 flex-1">
                  {navigations.map(
                    (nav, index) => {
                      const isActive =
                        nav.link ===
                        activePath;

                      return (
                        <Link
                          key={index}
                          href={`/${nav.link}`}
                          aria-current={isActive ? "page" : undefined}
                          onClick={
                            toggleMobileMenu
                          }
                          className={`flex items-center gap-3 px-3 py-3 rounded-xl min-h-11 font-semibold text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary1 ${
                            isActive
                              ? "bg-blue-50 text-primary1"
                              : "text-neutral1 hover:bg-slate-100 hover:text-primary1"
                          }`}
                        >
                          {isActive && (
                            <span className="w-1.5 h-1.5 rounded-full bg-primary1 flex-shrink-0" />
                          )}

                          {nav.text}
                        </Link>
                      );
                    }
                  )}
                </nav>

                {/* Bottom CTA */}
                <div className="px-4 py-5 border-t border-slate-200">
                  {login ? (
                    <div className="flex flex-col gap-3">

                      {/* Dashboard Mobile */}
                      <Link
                        href={`/dashboard/${getRolePath(
                          user.role
                        )}`}
                        onClick={
                          toggleMobileMenu
                        }
                        className="flex items-center gap-2 font-semibold text-sm text-neutral1 hover:text-primary1 transition-colors px-3 py-2.5 rounded-xl hover:bg-slate-100"
                      >
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <rect
                            x="3"
                            y="3"
                            width="7"
                            height="7"
                          />
                          <rect
                            x="14"
                            y="3"
                            width="7"
                            height="7"
                          />
                          <rect
                            x="14"
                            y="14"
                            width="7"
                            height="7"
                          />
                          <rect
                            x="3"
                            y="14"
                            width="7"
                            height="7"
                          />
                        </svg>

                        Dashboard
                      </Link>

                      {/* Logout Mobile */}
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 font-semibold text-sm text-red-500 px-3 py-2.5 rounded-xl hover:bg-red-50 transition-colors"
                      >
                        <svg
                          enableBackground="new 0 0 24 24"
                          height="16px"
                          viewBox="0 0 24 24"
                          width="16px"
                          className="fill-current"
                        >
                          <g>
                            <path
                              d="M0,0h24v24H0V0z"
                              fill="none"
                            />
                          </g>

                          <g>
                            <g>
                              <path d="M5,5h6c0.55,0,1-0.45,1-1v0c0-0.55-0.45-1-1-1H5C3.9,3,3,3.9,3,5v14c0,1.1,0.9,2,2,2h6c0.55,0,1-.45,1-1v0c0-.55-.45-1-1-1H5V5z" />

                              <path d="M20.65,11.65l-2.79-2.79C17.54,8.54,17,8.76,17,9.21V11h-7c-0.55,0-1,.45-1,1v0c0,0.55,0,1,1,1h7v1.79c0,.45.54.67.85.35l2.79-2.79C20.84,12.16,20.84,11.84,20.65,11.65z" />
                            </g>
                          </g>
                        </svg>

                        Keluar
                      </button>

                    </div>
                  ) : (
                    <Link
                      href="/masuk"
                      onClick={
                        toggleMobileMenu
                      }
                      className="block w-full text-center bg-primary1 text-white font-semibold text-sm px-5 py-3 rounded-xl hover:bg-primary2 transition-all duration-200"
                    >
                      Masuk
                    </Link>
                  )}
                </div>
              </div>
            </div>,
            document.body
          )}
      </div>
    </header>
  );
};

export default Header;
