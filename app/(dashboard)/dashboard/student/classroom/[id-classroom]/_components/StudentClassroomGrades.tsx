import { getGradesByClassroom3 } from "@/app/api/student/course";
import { useEffect, useState } from "react";

const getGradeLetter = (score) => {
  if (score == null) return "-";
  if (score >= 85) return "A";
  if (score >= 80) return "AB";
  if (score >= 70) return "B";
  if (score >= 65) return "BC";
  if (score >= 55) return "C";
  if (score >= 45) return "D";
  return "E";
};

const StudentClassroomGrades = ({ classroomId }) => {
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const [gradesData, setGradesData] = useState({
    score: null,
    summary: {
      course_score: null,
      assignment_score: null,
      final_score: null,
    },
  });

  useEffect(() => {
    const fetchGrades = async () => {
      try {
        const responseClassroomGrades = await getGradesByClassroom3(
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

  const gradeLetter = getGradeLetter(gradesData.score);

  return (
    <div className="flex flex-col gap-1 min-w-[130px]">
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        <div className="bg-blue-900 text-white py-1.5 text-center font-medium text-[10px] tracking-wide uppercase">
          Nilai Akhir
        </div>
        <div className="py-2.5 px-2 text-center">
          <div
            className={`text-2xl font-bold leading-none mb-1 ${
              gradeLetter === "E" ? "text-red-600" : "text-blue-900"
            }`}
          >
            {gradeLetter}
          </div>
          <div className="text-lg font-semibold text-gray-700 leading-none">
            {gradesData.score ?? "-"}
          </div>
        </div>
      </div>

      <div className="bg-white/10 backdrop-blur-sm rounded-lg px-2 py-1.5 text-[10px] text-white/80 flex flex-col gap-0.5">
        <div className="flex justify-between">
          <span>Tugas:</span>
          <span className="font-medium text-white">
            {gradesData.summary.assignment_score ?? "-"}
          </span>
        </div>
        <div className="flex justify-between">
          <span>Kursus:</span>
          <span className="font-medium text-white">
            {gradesData.summary.course_score ?? "-"}
          </span>
        </div>
      </div>
    </div>
  );
};

export default StudentClassroomGrades;
