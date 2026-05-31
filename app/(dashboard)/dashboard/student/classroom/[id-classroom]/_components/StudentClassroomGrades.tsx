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
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue1 border-solid"></div>
      </div>
    );
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div className="flex flex-col lg:flex-row gap-6 p-4 bg-white rounded-lg">
      <div className="w-full">
        <div className="overflow-hidden rounded-lg border border-gray-200">
          <table className="w-full table-fixed">
            <thead>
              <tr className="bg-blue-900 text-white">
                <th className="py-3 px-2 text-left font-medium text-xs sm:text-sm w-1/4"></th>
                <th className="py-3 px-2 text-center font-medium text-xs sm:text-sm w-1/4">
                  Tugas
                </th>
                <th className="py-3 px-2 text-center font-medium text-xs sm:text-sm w-1/4">
                  UTS
                </th>
                <th className="py-3 px-2 text-center font-medium text-xs sm:text-sm w-1/4">
                  UAS
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="py-3 px-2 bg-blue-50 font-medium text-xs sm:text-sm text-blue-900">
                  Kontrak Kuliah
                </td>
                <td className="py-3 px-2 text-center text-xs sm:text-sm">
                  30%
                </td>
                <td className="py-3 px-2 text-center text-xs sm:text-sm">
                  30%
                </td>
                <td className="py-3 px-2 text-center text-xs sm:text-sm">
                  30%
                </td>
              </tr>
              <tr>
                <td className="py-3 px-2 bg-blue-50 font-medium text-xs sm:text-sm text-blue-900">
                  Hasil Belajar
                </td>
                <td className="py-3 px-2 text-center font-medium text-xs sm:text-sm">
                  {gradesData.task_score ?? "-"}
                </td>
                <td className="py-3 px-2 text-center font-medium text-xs sm:text-sm">
                  {gradesData.uts_score ?? "-"}
                </td>
                <td className="py-3 px-2 text-center font-medium text-xs sm:text-sm">
                  {gradesData.uas_score ?? "-"}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="w-full sm:w-40 mx-auto">
        <div className="overflow-hidden rounded-lg border border-gray-200 h-full">
          <div className="bg-blue-900 text-white py-3 px-2 text-center font-medium text-sm">
            Nilai Akhir
          </div>
          <div className="flex flex-col items-center justify-center py-4">
            <div className="text-4xl font-bold text-blue-900 mb-1">
              {gradesData.grade_info.grade ?? "-"}
            </div>
            <div className="text-2xl font-medium text-gray-700">
              {gradesData.final_score ?? "-"}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {gradesData.grade_info.description}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentClassroomGrades;
