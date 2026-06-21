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
    <div className="flex flex-wrap justify-between lg:justify-normal gap-2 bg-[#DEDFE1]/40 rounded-[8px] w-fit overflow-x-auto">
      {sections.map((section) => (
        <button
          key={section.id}
          className={`py-2 px-3 md:px-4 rounded-[8px] text-sm whitespace-nowrap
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
