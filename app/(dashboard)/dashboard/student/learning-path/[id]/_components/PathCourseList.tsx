import { PivotCourseResponse } from "@/app/interface/LearningPath";
import PathCourseItem from "./PathCourseItem";

interface PathCourseListProps {
  courses: PivotCourseResponse[] | null;
  pathId: number;
  isDisabled?: boolean;
}

const PathCourseList = ({
  courses,
  pathId,
  isDisabled = false,
}: PathCourseListProps) => {
  const list = courses ?? [];

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-sm text-gray-900">Kursus yang Dipelajari</h3>
      </div>

      {list.length === 0 ? (
        <p className="text-sm text-gray-400 italic text-center py-4">
          Belum ada kursus dalam path ini.
        </p>
      ) : (
        <ol className="flex flex-col gap-3 list-none p-0 m-0">
          {list.map((pivot, i) => (
            <PathCourseItem
              key={pivot.id}
              course={pivot.course}
              index={i}
              pathId={pathId}
              isDisabled={isDisabled}
            />
          ))}
        </ol>
      )}
    </div>
  );
};

export default PathCourseList;
