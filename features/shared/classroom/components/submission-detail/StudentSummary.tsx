import type { ModuleType } from "../../types/classroomDetail";
import type { StudentSubmission } from "../../types/submissionDetail";
import { submissionDate } from "../../utils/submissionGrading";

export function StudentSummary({ type, submission }: { type: ModuleType; submission: StudentSubmission }) {
  const studentName = submission.student_name || submission.student?.name || "Mahasiswa";
  const initials = studentName.split(" ").map(name => name[0]).join("").toUpperCase().slice(0, 2);
  const totalScoreDisplay = Number(submission.total_score ?? 0);
  const totalMaxDisplay = 100;
  const quizTone = totalScoreDisplay > 70 ? "text-green-600" : totalScoreDisplay >= 55 ? "text-gray-900" : "text-red-600";

  return (
    <div className="bg-white rounded-xl border border-neutral4 p-4 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-sm font-bold text-blue-600 shrink-0">
          {initials}
        </div>
        <div className="min-w-0">
          <div className="text-base font-semibold text-neutral1 truncate">{studentName}</div>
          <div className="flex items-center gap-1.5 text-xs text-neutral3">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            {submissionDate(type, submission)}
          </div>
        </div>
      </div>
      {type === "QUIZ" ? (
        <div className="text-right flex-shrink-0">
          <div className="flex items-baseline justify-end gap-0.5">
            <span className={`text-4xl font-bold ${quizTone}`}>{totalScoreDisplay}</span>
            <span className="text-xl text-neutral3">/ {totalMaxDisplay}</span>
          </div>
          <p className="text-xs text-neutral3 mt-0.5">Sudah Dinilai</p>
        </div>
      ) : (
        <div className="flex items-baseline gap-1 shrink-0">
          <span className="text-4xl font-bold text-green-600">{totalScoreDisplay}</span>
          <span className="text-sm text-neutral3">/ {totalMaxDisplay}</span>
        </div>
      )}
    </div>
  );
}
