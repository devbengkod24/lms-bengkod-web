import Link from "next/link";

interface StudentClassroomAssignmentProps {
  assignments?: any[];
  classroomId: any;
}

const StudentClassroomAssignment = ({
  assignments = [],
  classroomId,
}: StudentClassroomAssignmentProps) => {
  if (assignments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-center">
        <svg
          width="40"
          height="40"
          fill="none"
          stroke="#D1D5DB"
          strokeWidth="1.5"
          viewBox="0 0 24 24"
          className="mb-3"
        >
          <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
          <rect x="9" y="3" width="6" height="4" rx="1" />
          <line x1="9" y1="12" x2="15" y2="12" />
          <line x1="9" y1="16" x2="12" y2="16" />
        </svg>
        <p className="text-sm text-gray-400">Belum ada tugas</p>
      </div>
    );
  }

  return (
    <section className="flex flex-col gap-2">
      {assignments.map((assignment: any, index: number) => {
        const deadlineRaw =
          assignment.end_time || assignment.deadline || "";

        const deadlineDate = deadlineRaw
          ? new Date(deadlineRaw)
          : null;

        const isSubmitted =
          assignment.is_uploaded ||
          assignment.tasks?.is_submitted ||
          assignment.submission_id ||
          assignment.status === "SUBMITTED" ||
          assignment.status === "GRADED" ||
          assignment.status === "PENDING_GRADING" ||
          false;

        const isConfirmed =
          assignment.tasks?.is_submitted ||
          assignment.status === "GRADED" ||
          false;

        return (
          <Link
            key={assignment.id ?? index}
            href={`/dashboard/student/classroom/${classroomId}/assignment/${assignment.id}`}
            className="w-full flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-4 p-5 sm:p-6 border border-gray-200 rounded-lg hover:border-[#BFCFFD] transition-colors duration-200 no-underline"
          >
            {/* Icon + Content */}
            <div className="flex items-start gap-4 w-full sm:flex-1 sm:min-w-0">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-[#EEF3FF] rounded-lg flex items-center justify-center shrink-0">
                <svg
                  width="18"
                  height="18"
                  fill="none"
                  stroke="#4A7CF7"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
                  <rect x="9" y="3" width="6" height="4" rx="1" />
                  <line x1="9" y1="12" x2="15" y2="12" />
                  <line x1="9" y1="16" x2="12" y2="16" />
                </svg>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[13.5px] font-semibold text-gray-800">
                    {assignment.title}
                  </span>

                  {assignment.type && (
                    <span
                      className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                        assignment.type === "uts"
                          ? "bg-purple-100 text-purple-700"
                          : assignment.type === "uas"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      {assignment.type.toUpperCase()}
                    </span>
                  )}
                </div>

                {assignment.start_time && (
                  <p className="text-[11.5px] text-gray-400 mt-1">
                    Diberikan:{" "}
                    {new Date(
                      assignment.start_time
                    ).toLocaleDateString("id-ID", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                      timeZone: "Asia/Jakarta",
                    })}{" "}
                    ·{" "}
                    {new Date(
                      assignment.start_time
                    ).toLocaleTimeString("id-ID", {
                      hour: "2-digit",
                      minute: "2-digit",
                      timeZone: "Asia/Jakarta",
                    })}
                  </p>
                )}

                {deadlineDate && (
                  <div className="inline-flex items-center gap-1 bg-[#FFFBEB] text-[#78350F] text-[11.5px] font-medium px-2 py-1 rounded-full mt-2">
                    <svg
                      width="11"
                      height="11"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12,6 12,12 16,14" />
                    </svg>

                    Deadline:{" "}
                    {deadlineDate.toLocaleDateString("id-ID", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                      timeZone: "Asia/Jakarta",
                    })}{" "}
                    |{" "}
                    {deadlineDate.toLocaleTimeString("id-ID", {
                      hour: "2-digit",
                      minute: "2-digit",
                      timeZone: "Asia/Jakarta",
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Status Pill */}
            <div className="shrink-0 self-end sm:self-auto pl-[52px] sm:pl-0">
              {isConfirmed ? (
                <span className="text-[11.5px] font-medium px-3 py-1.5 rounded-full bg-[#ECFDF5] text-[#065F46] whitespace-nowrap">
                  Sudah Dikonfirmasi
                </span>
              ) : isSubmitted ? (
                <span className="text-[11.5px] font-medium px-3 py-1.5 rounded-full bg-[#ECFDF5] text-[#065F46] whitespace-nowrap">
                  Sudah Dikumpulkan
                </span>
              ) : (
                <span className="text-[11.5px] font-medium px-3 py-1.5 rounded-full bg-[#FEF2F2] text-[#991B1B] whitespace-nowrap">
                  Belum Dikerjakan
                </span>
              )}
            </div>
          </Link>
        );
      })}
    </section>
  );
};

export default StudentClassroomAssignment;