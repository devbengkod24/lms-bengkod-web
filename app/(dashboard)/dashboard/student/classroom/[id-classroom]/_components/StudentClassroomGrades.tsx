import { getGradesByClassroom2 } from "@/app/api/student/course";
import { useEffect, useState } from "react";

const StudentClassroomGrades = ({ classroomId }) => {
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const [gradesData, setGradesData] = useState({
    task_score: null,
    uts_score: null,
    uas_score: null,
    final_score: null,
    grade_info: {
      grade: "E",
      description: "Sangat Kurang",
    },
  });

  useEffect(() => {
    const fetchGrades = async () => {
      try {
        const responseClassroomGrades = await getGradesByClassroom2(
          Number(classroomId)
        );
        setGradesData(responseClassroomGrades.data);
      } catch (error) {
        setError(error.message);
      }
      setIsLoading(false);
    };
    fetchGrades();
  }, [classroomId]);

  if (isLoading) {
    return (
      <div className="w-[110px]">
        <div className="overflow-hidden rounded-lg border border-white/20 bg-white/10 animate-pulse">
          <div className="py-2 h-[28px]" />
          <div className="flex flex-col items-center justify-center py-3 gap-2">
            <div className="w-8 h-8 bg-white/20 rounded" />
            <div className="w-6 h-5 bg-white/20 rounded" />
            <div className="w-16 h-4 bg-white/20 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div className="flex flex-col lg:flex-row">
      <div className="w-[110px]">
        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
          <div className="bg-blue-900 text-white py-2 text-center font-medium text-xs">
            Nilai Akhir
          </div>

          <div className="flex flex-col items-center justify-center py-3">
            <div className="text-3xl font-bold text-blue-900 leading-none">
              {gradesData.grade_info.grade ?? "-"}
            </div>

            <div className="text-lg font-medium text-gray-700 mt-1">
              {gradesData.final_score ?? "-"}
            </div>

            <div className="text-[14px] text-blue-700 mt-1 text-center px-1">
              {gradesData.grade_info.description}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentClassroomGrades;
