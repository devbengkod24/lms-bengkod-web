import type { GradingContext, ModuleStudent } from "../../types/moduleGrading";
import { gradingHref, submissionTime } from "../../utils/moduleGrading";

interface Props {
  student: ModuleStudent;
  index: number;
  context: GradingContext;
  hasManualGrading: boolean;
}

export function ModuleStudentRow({ student, index, context, hasManualGrading }: Props) {
  const href = gradingHref(context, student);
  return (
    <tr className="border-b hover:bg-gray-50">
      <td className="px-4 py-3 w-[5%]">{index + 1}</td>
      <td className="px-6 py-3 w-[25%]">
        <div className="flex items-center gap-2">
          <span>{student.student_name}</span>
          {student.is_cross_classroom && (
            <span
              className="px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700 whitespace-nowrap"
              title={`Submission ini dari kelas "${student.classroom_name ?? "lain"}"`}
            >
              📝 Pernah di-submit di kelas lain
            </span>
          )}
        </div>
      </td>
      <td className="px-6 py-3 w-[15%]">
        {student.status === "SUBMITTED" || student.status === "GRADED" || student.status === "PENDING_GRADING" ? (
          <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700 flex items-center gap-1 w-fit">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 11l3 3L22 4"/>
              <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
            </svg>
            Submitted
          </span>
        ) : (
          <span className="text-gray-400">-</span>
        )}
      </td>
      {hasManualGrading && (
        <td className="px-6 py-3 w-[15%]">
          {student.status === "PENDING_GRADING" ? (
            <span className="px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700 flex items-center gap-1 w-fit">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12 6 12 12 16 14"/>
              </svg>
              Perlu Dinilai
            </span>
          ) : student.status === "GRADED" ? (
            <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 flex items-center gap-1 w-fit">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
                <polyline points="22 4 12 14.01 9 11.01"/>
              </svg>
              Selesai
            </span>
          ) : (
            <span className="text-gray-400">-</span>
          )}
        </td>
      )}
      <td className="px-6 py-3 w-[15%]">
        {student.total_score != null ? (
          <span className={`font-medium ${student.total_score >= 75 ? "text-green-700" : student.total_score >= 50 ? "text-amber-600" : "text-red-700"}`}>
            {student.total_score}/100
          </span>
        ) : (
          <span className="text-gray-400">-</span>
        )}
      </td>
      <td className="px-6 py-3 w-[15%]">{submissionTime(context.type, student)}</td>
      <td className="px-6 py-3 w-[10%]">
        {href ? (
          <button
            onClick={() => { window.location.href = href; }}
            className="text-blue-600 hover:underline text-sm"
          >
            Detail
          </button>
        ) : (
          <span className="text-gray-400">-</span>
        )}
      </td>
    </tr>
  );
}
