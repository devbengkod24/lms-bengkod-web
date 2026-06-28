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

  const pathNavRef = useRef<HTMLDivElement>(null);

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

  const handleMenuClick = (menu: MenuPath) => {
    setSelectedMenu(menu);
    setActiveMenuId(menu.id);
  };

  const handleSelectChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedId = parseInt(event.target.value);
    const selected = menusPath.find((menu) => menu.id === selectedId);
    if (selected) {
      setSelectedMenu(selected);
      setActiveMenuId(selected.id);
    }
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

  return (
    <div className="bg-[#f7f9fa]">
      <Header />

      {/* Tab navigasi */}
      <div className="bg-slate-50 border-b border-slate-200">
        <div className="lg:max-w-7xl md:max-w-5xl mx-auto flex items-center gap-2 px-4 py-2">
          {isMobile ? (
            <select
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:border-blue-400"
              value={activeMenuId || ""}
              onChange={handleSelectChange}
            >
              {menusPath.map((menu) => (
                <option key={menu.id} value={menu.id}>
                  {menu.name}
                </option>
              ))}
            </select>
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