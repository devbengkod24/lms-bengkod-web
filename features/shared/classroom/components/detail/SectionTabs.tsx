"use client";

import { ReactNode } from "react";

interface Section {
  id: string;
  label: string;
  icon?: ReactNode;
  count?: number;
}

interface SectionTabsProps {
  sections: Section[];
  activeSection: string;
  onSectionChange: (id: string) => void;
}

export default function SectionTabs({
  sections,
  activeSection,
  onSectionChange,
}: SectionTabsProps) {
  return (
    <div className="flex gap-2 border-b overflow-x-auto scrollbar-hide">
      <div className="flex flex-nowrap">
        {sections.map((section) => {
          const isActive = activeSection === section.id;
          const hasExtras = section.icon !== undefined || section.count !== undefined;
          return (
            <button
              key={section.id}
              id={`section-${section.id}`}
              onClick={() => {
                onSectionChange(section.id);
                const button = document.getElementById(`section-${section.id}`);
                if (button) {
                  button.scrollIntoView({
                    behavior: "smooth",
                    block: "nearest",
                    inline: "center",
                  });
                }
              }}
              className={`flex items-center gap-2 px-4 py-2 whitespace-nowrap ${
                isActive
                  ? `border-b-2 border-b-[#1E3A8A] text-[#1E3A8A] font-semibold ${hasExtras ? "bg-slate-50 rounded-t-lg" : ""}`
                  : "text-gray-500 hover:text-[#1E3A8A]"
                }`}
            >
              {section.icon}
              {section.label}
              {section.count !== undefined && (
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                    isActive ? "bg-primary1 text-white" : "bg-neutral5 text-neutral2"
                    }`}
                >
                  {section.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
