import { LearningStatus } from "@/app/interface/dashboard/student/LearningPath";

type Section = { id: LearningStatus; label: string };

const LearningPathFilter = ({
  sections,
  activeSection,
  setActiveSection,
}: {
  sections: Section[];
  activeSection: LearningStatus;
  setActiveSection: (value: LearningStatus) => void;
}) => {
  return (
    <div className="flex flex-nowrap gap-2 bg-[#DEDFE1]/40 rounded-[8px] w-fit max-w-full overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:none]">
      {sections.map((section) => (
        <button
          key={section.id}
          className={`py-2 px-3 md:px-4 rounded-[8px] text-sm whitespace-nowrap shrink-0
      ${activeSection === section.id && "text-white font-semibold bg-blue1"}
    `}
          onClick={() => setActiveSection(section.id)}
        >
          {section.label}
        </button>
      ))}
    </div>
  );
};
export default LearningPathFilter;
