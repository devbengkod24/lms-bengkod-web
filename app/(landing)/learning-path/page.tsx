"use client";
import React, { useEffect, useRef, useState } from "react";
import Header from "../../component/general/Header";
import Footer from "../../component/general/Footer";
import { MenuPath } from "../../interface/LearningPath";
import { getMenuLearningPath } from "../../api/learning-path/getMenu-learningpaths";
import LearningPathContent from "./_components/LearningPathContent";

export default function LearningPathPage() {
  const [menusPath, setMenusPath] = useState<MenuPath[]>([]);
  const [selectedMenu, setSelectedMenu] = useState<MenuPath | null>(null);
  const [activeMenuId, setActiveMenuId] = useState<number | null>(1);
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [isDropdownOpen, setDropdownOpen] = useState(false);

  const pathNavRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const fetchMenuPathList = async () => {
    const response = await getMenuLearningPath();
    setMenusPath(response);
  };

  useEffect(() => {
    fetchMenuPathList();

    const handleResize = () => {
      setIsMobile(window.innerWidth <= 650);
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (menusPath.length > 0 && !selectedMenu) {
      const defaultMenu = menusPath.find((menu) => menu.id === 1);
      setSelectedMenu(defaultMenu || null);
    }
  }, [menusPath, selectedMenu]);

  // Klik di luar dropdown custom → nutup otomatis
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMenuClick = (menu: MenuPath) => {
    setSelectedMenu(menu);
    setActiveMenuId(menu.id);
    setDropdownOpen(false);
  };

  const pathNavScrollLeft = () => {
    if (pathNavRef.current) {
      pathNavRef.current.scrollBy({ left: -180, behavior: "smooth" });
    }
  };

  const pathNavScrollRight = () => {
    if (pathNavRef.current) {
      pathNavRef.current.scrollBy({ left: 180, behavior: "smooth" });
    }
  };

  const activeMenuName = menusPath.find((menu) => menu.id === activeMenuId)?.name;

  return (
    <div className="bg-[#f7f9fa]">
      <Header />

      {/* Tab navigasi */}
      <div className="bg-slate-50 border-b border-slate-200">
        <div className="lg:max-w-7xl md:max-w-5xl mx-auto flex items-center gap-2 px-4 py-2">
          {isMobile ? (
            /* Custom dropdown — full control styling, bukan native <select> */
            <div ref={dropdownRef} className="relative w-full">
              <button
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="w-full flex items-center justify-between px-4 py-2.5 text-sm font-medium border border-slate-200 rounded-xl bg-white text-slate-700 focus:outline-none focus:border-blue-400 transition-colors"
              >
                <span className="truncate">{activeMenuName || "Pilih Learning Path"}</span>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`flex-shrink-0 ml-2 transition-transform duration-200 ${isDropdownOpen ? "rotate-180" : ""}`}
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {isDropdownOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden z-30 max-h-72 overflow-y-auto">
                  {menusPath.map((menu) => {
                    const isActive = activeMenuId === menu.id;
                    return (
                      <button
                        key={menu.id}
                        onClick={() => handleMenuClick(menu)}
                        className={`w-full text-left px-4 py-3 text-sm font-medium transition-colors ${
                          isActive
                            ? "bg-gradient-to-r from-blue-700 to-cyan-600 text-white"
                            : "text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {menu.name}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <>
              {menusPath.length >= 7 && (
                <button
                  onClick={pathNavScrollLeft}
                  className="flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-full hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                </button>
              )}

              <nav
                ref={pathNavRef}
                className={`flex-1 overflow-x-auto no-scrollbar flex gap-1 ${
                  menusPath.length < 7 ? "justify-center" : ""
                }`}
              >
                {menusPath.map((menu) => (
                  <button
                    key={menu.id}
                    onClick={() => handleMenuClick(menu)}
                    className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                      activeMenuId === menu.id
                        ? "bg-gradient-to-r from-blue-700 to-cyan-600 text-white shadow-md shadow-blue-600/30"
                        : "text-slate-500 hover:bg-slate-200 hover:text-slate-800"
                    }`}
                  >
                    {menu.name}
                  </button>
                ))}
              </nav>

              {menusPath.length >= 7 && (
                <button
                  onClick={pathNavScrollRight}
                  className="flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-full hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
              )}
            </>
          )}
        </div>
      </div>

      <main className="w-full mx-auto px-2 lg:px-4 py-4 min-h-screen mt-2">
        {selectedMenu && (
          <div
            className="flex justify-center items-center flex-col content-section"
            data-section-id={selectedMenu.id}
          >
            <LearningPathContent selectedMenu={selectedMenu.id} />
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}