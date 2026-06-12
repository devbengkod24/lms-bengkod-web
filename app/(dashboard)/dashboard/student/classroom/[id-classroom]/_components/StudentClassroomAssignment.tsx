import Link from "next/link";

const StudentClassroomAssignment = ({ classroomData, classroomId }) => {
  const today = new Date();

  return (
    <section className="flex flex-col gap-2">
      {classroomData.assignments?.map((assignment, index) => (
        <div
          key={index}
          className="w-full flex items-start gap-4 p-5 sm:p-6 border border-gray-200 rounded-lg hover:border-[#BFCFFD] transition-colors duration-200"
        >
          {/* Icon */}
          <div className="w-9 h-9 sm:w-10 sm:h-10 bg-[#EEF3FF] rounded-lg flex items-center justify-center shrink-0">
            <svg width="18" height="18" fill="none" stroke="#4A7CF7" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>
              <rect x="9" y="3" width="6" height="4" rx="1"/>
              <line x1="9" y1="12" x2="15" y2="12"/>
              <line x1="9" y1="16" x2="12" y2="16"/>
            </svg>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[13.5px] font-semibold text-gray-800">
                {assignment.title}
              </span>
              <span className="text-[11.5px] text-gray-400">
                {assignment.start_time}
              </span>
            </div>

            {/* Deadline Pill */}
            <div className="inline-flex items-center gap-1 bg-[#FFFBEB] text-[#78350F] text-[11.5px] font-medium px-2 py-1 rounded-full mt-2">
              <svg width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12,6 12,12 16,14"/>
              </svg>
              Deadline: {new Date(assignment.deadline).toLocaleDateString("id-ID", { day: "2-digit", month: "2-digit", year: "numeric" })} | {new Date(assignment.deadline).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
            </div>
          </div>

          {/* Status Pill */}
          <div className="shrink-0">
            {assignment.is_uploaded ? (
              assignment.tasks?.is_submitted ? (
                <span className="text-[11.5px] font-medium px-3 py-1.5 rounded-full bg-[#ECFDF5] text-[#065F46]">
                  Sudah Dikonfirmasi
                </span>
              ) : (
                <span className="text-[11.5px] font-medium px-3 py-1.5 rounded-full bg-[#ECFDF5] text-[#065F46]">
                  Sudah Dikumpulkan
                </span>
              )
            ) : (
              <span className="text-[11.5px] font-medium px-3 py-1.5 rounded-full bg-[#FEF2F2] text-[#991B1B]">
                Belum Dikerjakan
              </span>
            )}
          </div>
        </div>
      ))}
    </section>
  );
};

export default StudentClassroomAssignment;
