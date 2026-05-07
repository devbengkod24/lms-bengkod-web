"use client";

interface Section {
  id: string;
  label: string;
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
        {sections.map((section) => (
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
            className={`px-4 py-2 whitespace-nowrap ${
              activeSection === section.id
                ? "border-b-2 border-b-[#1E3A8A] text-[#1E3A8A] font-semibold"
                : "text-gray-500 hover:text-[#1E3A8A]"
            }`}
          >
            {section.label}
          </button>
        ))}
      </div>
    </div>
  );
}