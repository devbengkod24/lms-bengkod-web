import { LearningPathResponse } from "@/app/interface/dashboard/student/LearningPath";
import LearningPathCard from "./LearningPathCard";

interface LearningPathListProps {
  allPathData: LearningPathResponse[];
}

const LearningPathList = ({ allPathData }: LearningPathListProps) => {
  if (!allPathData || allPathData.length === 0) {
    return (
      <div className="text-center text-neutral3 py-8">
        Tidak ada learning path yang tersedia.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {allPathData.map((path, i) => (
        <LearningPathCard key={path.id} path={path} index={i} />
      ))}
    </div>
  );
};

export default LearningPathList;
