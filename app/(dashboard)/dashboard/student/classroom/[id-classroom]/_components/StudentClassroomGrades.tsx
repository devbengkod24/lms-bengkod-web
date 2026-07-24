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
      <div className="w-full sm:w-[130px]">
        <div className="overflow-hidden rounded-lg border border-white/20 bg-white/10 animate-pulse">
          {/* Mobile: bar horizontal */}
          <div className="flex sm:hidden items-center justify-between px-4 py-3">
            <div className="w-20 h-3 bg-white/20 rounded" />
            <div className="flex items-center gap-2">
              <div className="w-8 h-6 bg-white/20 rounded" />
              <div className="w-7 h-[18px] bg-white/20 rounded" />
            </div>
          </div>
          {/* Desktop: kartu vertikal */}
          <div className="hidden sm:block">
            <div className="py-2 h-[28px]" />
            <div className="flex flex-col items-center justify-center py-3">
              <div className="w-8 h-6 bg-white/20 rounded mb-1" />
              <div className="w-7 h-[18px] bg-white/20 rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return <p>{error}</p>;
  }

  const gradeLetter = getGradeLetter(gradesData.score);
  const gradeColor = gradeLetter === "E" ? "text-red-600" : "text-blue-900";

  return (
    <div className="flex flex-col gap-1 w-full sm:w-[130px]">
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        {/* ── Mobile: bar horizontal, label kiri - nilai kanan ── */}
        <div className="flex sm:hidden items-center justify-between px-4 py-2.5">
          <span className="font-medium text-[11px] tracking-wide uppercase text-blue-900">
            Nilai Akhir
          </span>
          <div className="flex items-baseline gap-2">
            <span className={`text-xl font-bold leading-none ${gradeColor}`}>
              {gradeLetter}
            </span>
            <span className="text-base font-semibold text-gray-700 leading-none">
              {gradesData.score ?? "-"}
            </span>
          </div>
        </div>

        {/* ── sm+: kartu vertikal seperti sebelumnya ── */}
        <div className="hidden sm:block">
          <div className="bg-blue-900 text-white py-2 text-center font-medium text-[10px] tracking-wide uppercase">
            Nilai Akhir
          </div>
          <div className="py-3 px-2 text-center">
            <div className={`text-2xl font-bold leading-none mb-1 ${gradeColor}`}>
              {gradeLetter}
            </div>
            <div className="text-lg font-semibold text-gray-700 leading-none">
              {gradesData.score ?? "-"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentClassroomGrades;