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
  }, []);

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
    <div className="flex flex-row gap-2">
      <table>
        <tr className="text-md text-white font-semibold text-center h-10">
          <td></td>
          <td className="rounded-tl-[8px] bg-[#1E3A8A] text-sm py-2 w-[60px] border-r text-center">
            Tugas
          </td>
          <td className="bg-[#1E3A8A] py-2 w-[60px] border-r text-sm">UTS</td>
          <td className="rounded-tr-[8px] bg-[#1E3A8A] py-2 w-[60px] text-sm">
            UAS
          </td>
        </tr>
        <tr className="text-center border-b h-10">
          <td className="text-sm rounded-tl-[8px] bg-[#1E3A8A] text-white font-semibold py-2 px-4">
            Kontrak Kuliah
          </td>
          <td className="border-r text-md">30%</td>
          <td className="border-r text-md">30%</td>
          <td className="border-r text-md">30%</td>
        </tr>
        <tr className="text-center border-b h-10">
          <td className="text-sm rounded-bl-[8px] bg-[#1E3A8A] text-white font-semibold py-2 px-4">
            Hasil Belajar
          </td>
          <td className="border-r text-md">{gradesData.task_score ?? "-"}</td>
          <td className="border-r text-md">{gradesData.uts_score ?? "-"}</td>
          <td className="border-r text-md">{gradesData.uas_score ?? "-"}</td>
        </tr>
      </table>
      <table>
        <tr className="text-md text-white font-semibold text-center h-10">
          <td className="rounded-t-[8px] bg-[#1E3A8A] text-sm py-2 w-[60px] border-r text-center">
            Nilai
          </td>
        </tr>
        <tr className="h-10">
          <td className="border text-3xl text-center font-semibold">
            {gradesData.grade_info.grade ?? "-"}
          </td>
        </tr>
        <tr className="h-10">
          <td className="border text-xl text-center py-2">
            {gradesData.final_score ?? "-"}
          </td>
        </tr>
      </table>
    </div>
  );
};

export default StudentClassroomGrades;
