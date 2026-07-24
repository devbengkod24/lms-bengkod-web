import Link from "next/link";

interface AssignmentItem {
  id: number;
  source: "classroom" | "course";
  title: string;
  type: string;
  start_time: string | null;
  end_time: string | null;
  is_open: boolean;
  is_closed: boolean;
  classroom: { id: number; name: string } | null;
  course: { id: number; title: string } | null;
  submissionable: { type: string; id: number };
}

interface AssignmentsProps {
  classroomAssignments: AssignmentItem[];
  courseAssignments: AssignmentItem[];
}

const TYPE_LABEL: Record<string, string> = {
  task: "Tugas",
  uts: "UTS",
  uas: "UAS",
  ASSIGNMENT: "Tugas Kursus",
  QUIZ: "Kuis Kursus",
  REGULAR: "Konten",
};

const TYPE_BADGE_COLOR: Record<string, string> = {
  task: "bg-orange-100 text-orange-700",
  uts: "bg-purple-100 text-purple-700",
  uas: "bg-red-100 text-red-700",
  ASSIGNMENT: "bg-blue-100 text-blue-700",
  QUIZ: "bg-indigo-100 text-indigo-700",
  REGULAR: "bg-gray-100 text-gray-700",
};

const Assignments = ({ classroomAssignments, courseAssignments }: AssignmentsProps) => {
  const flat: Array<AssignmentItem & { _sortTime: number }> = [
    ...classroomAssignments.map((a) => ({ ...a, _sortTime: a.end_time ? new Date(a.end_time).getTime() : Number.MAX_SAFE_INTEGER })),
    ...courseAssignments.map((a) => ({ ...a, _sortTime: a.end_time ? new Date(a.end_time).getTime() : Number.MAX_SAFE_INTEGER })),
  ].sort((a, b) => a._sortTime - b._sortTime);

  return (
    <div className="w-full">
      <h3 className="inline-flex gap-2 bg-blue1 text-white items-center py-1 px-6 text-base rounded-t-[8px] w-fit">
        <svg
          width="18"
          height="18"
          viewBox="0 0 18 18"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M6.96484 16.9641H2.96484C1.86026 16.9641 0.964837 16.0686 0.964844 14.9641L0.964921 2.9641C0.964928 1.85954 1.86036 0.964111 2.96492 0.964111H11.9651C13.0697 0.964111 13.9651 1.85954 13.9651 2.96411V6.96411M4.46516 4.96411H10.4652M4.46516 7.96411H10.4652M4.46516 10.9641H7.46516M9.96501 14.2066L14.2076 9.96399L17.0361 12.7924L12.7934 17.0351H9.96501V14.2066Z"
            stroke="white"
            strokeWidth="1.66667"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Tugas
      </h3>
      <div className="p-2 border rounded-b-[12px] rounded-tr-[12px]">
        {flat.length ? (
          flat.map((assignment, index) => {
            const isClassroom = assignment.source === "classroom" && assignment.classroom;
            const href = isClassroom && assignment.classroom
              ? `/dashboard/student/classroom/${assignment.classroom.id}/assignment/${assignment.submissionable.id}`
              : null;
            const contextLabel = isClassroom && assignment.classroom
              ? assignment.classroom.name
              : assignment.course
              ? assignment.course.title
              : "";
            const typeLabel = TYPE_LABEL[assignment.type] || assignment.type;
            const typeColor = TYPE_BADGE_COLOR[assignment.type] || "bg-gray-100 text-gray-700";

            const cardBody = (
              <div className="relative">
                <div className="flex flex-wrap gap-2 justify-end mb-2 lg:mb-0 lg:absolute lg:top-0 lg:right-0">
                  <span className={`text-xs px-2 py-1 rounded-md font-medium ${typeColor}`}>
                    {typeLabel}
                  </span>
                  {contextLabel && (
                    <span className="text-xs text-blue1 font-medium px-2 py-1 bg-blue-50 rounded-md whitespace-nowrap">
                      {contextLabel}
                    </span>
                  )}
                </div>
                <div className="flex flex-row gap-4 w-full">
                  <div className="bg-[#F0F5FE] p-4 aspect-square flex justify-center items-center transition-transform duration-300 hover:rotate-3 hover:scale-105 min-w-[80px]">
                    <svg
                      width="36"
                      height="46"
                      viewBox="0 0 36 46"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="transition-transform duration-300 hover:scale-110"
                    >
                      <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M13.773 0.633546H22.2274C25.0407 0.633504 27.3083 0.633462 29.0916 0.877425C30.9432 1.13072 32.5023 1.67259 33.7405 2.93242C34.9788 4.19225 35.5112 5.77849 35.7603 7.66244C36 9.47703 36 11.7842 36 14.6466V31.6205C36 34.483 36 36.7901 35.7603 38.6048C35.5112 40.4887 34.9788 42.0748 33.7405 43.3348C32.5023 44.5946 30.9432 45.1365 29.0916 45.3897C27.3083 45.6335 25.0405 45.6335 22.2274 45.6335H13.7731C10.9598 45.6335 8.69215 45.6335 6.90871 45.3897C5.05708 45.1365 3.49803 44.5946 2.25983 43.3348C1.0216 42.0748 0.489036 40.4887 0.240084 38.6048C0.160473 38.0022 0.107297 37.3456 0.0717908 36.6323C-0.0086014 36.374 -0.024256 36.0919 0.0389799 35.8106C0.000326574 34.5717 0.000347216 33.1782 0.000388358 31.6205V14.6466C0.000347216 11.7842 0.000305936 9.47703 0.240084 7.66244C0.489036 5.77849 1.0216 4.19225 2.25983 2.93242C3.49803 1.67259 5.05708 1.13072 6.90869 0.877425C8.69215 0.633462 10.9598 0.633504 13.773 0.633546ZM3.1411 36.2131C3.17236 36.9536 3.22139 37.6047 3.29824 38.1864C3.50119 39.7222 3.87238 40.5354 4.44173 41.1147C5.01106 41.6941 5.81039 42.0716 7.31987 42.2782C8.87371 42.4907 10.9331 42.494 13.886 42.494H22.1144C25.0672 42.494 27.1266 42.4907 28.6806 42.2782C30.1899 42.0716 30.9893 41.6941 31.5587 41.1147C32.1279 40.5354 32.4992 39.7222 32.702 38.1864C32.8726 36.8964 32.9061 35.2643 32.9127 33.0754H21.6002V38.8959C21.6002 38.9141 21.6002 38.9327 21.6002 38.9522C21.6006 39.1852 21.601 39.5169 21.5572 39.802C21.5037 40.1502 21.3276 40.8225 20.6434 41.2315C19.9843 41.6252 19.3396 41.4789 19.0333 41.382C18.7663 41.2974 18.4733 41.1555 18.2549 41.0498C18.2376 41.0415 18.2207 41.0333 18.2045 41.0253L15.9431 39.9324L13.6816 41.0253C13.6653 41.0333 13.6485 41.0412 13.6312 41.0498C13.4128 41.1555 13.1199 41.2974 12.8528 41.382C12.5464 41.4789 11.9018 41.6252 11.2428 41.2315C10.5584 40.8225 10.3824 40.1502 10.3289 39.802C10.2851 39.5169 10.2856 39.1852 10.2859 38.9522C10.2859 38.9327 10.286 38.9141 10.286 38.8959V33.0754H9.56141C7.54903 33.0754 6.84547 33.0888 6.30634 33.2359C4.82662 33.6393 3.64698 34.7584 3.1411 36.2131ZM13.3717 33.0754V37.6993L14.9131 36.9544C14.9168 36.9525 14.923 36.9494 14.9312 36.9452C15.032 36.8927 15.4568 36.6716 15.9431 36.6716C16.4292 36.6716 16.854 36.8927 16.955 36.9452C16.9632 36.9494 16.9692 36.9525 16.9731 36.9544L18.5145 37.6993V33.0754H13.3717ZM9.56141 29.9359C9.48083 29.9359 9.40144 29.9359 9.32321 29.9359C7.64055 29.9352 6.49237 29.9348 5.50771 30.2034C4.6273 30.4434 3.81065 30.8355 3.08607 31.3505V14.7615C3.08607 11.7571 3.08934 9.66174 3.29824 8.08077C3.50119 6.54498 3.87238 5.73167 4.44173 5.1524C5.01106 4.57314 5.81039 4.19545 7.31987 3.98898C8.87371 3.77641 10.9331 3.77308 13.886 3.77308H22.1144C25.0672 3.77308 27.1266 3.77641 28.6806 3.98898C30.1899 4.19545 30.9893 4.57314 31.5587 5.1524C32.1279 5.73167 32.4992 6.54498 32.702 8.08077C32.911 9.66174 32.9143 11.7571 32.9143 14.7615V29.9359H9.56141ZM8.22887 12.6684C8.22887 11.8015 8.91961 11.0987 9.77171 11.0987H26.2287C27.0807 11.0987 27.7715 11.8015 27.7715 12.6684C27.7715 13.5354 27.0807 14.2382 26.2287 14.2382H9.77171C8.91961 14.2382 8.22887 13.5354 8.22887 12.6684ZM8.22887 19.994C8.22887 19.1271 8.91961 18.4242 9.77171 18.4242H20.0573C20.9094 18.4242 21.6002 19.1271 21.6002 19.994C21.6002 20.8609 20.9094 21.5638 20.0573 21.5638H9.77171C8.91961 21.5638 8.22887 20.8609 8.22887 19.994Z"
                        fill="#1E3A8A"
                      />
                    </svg>
                  </div>
                  <div className="flex flex-col gap-2 flex-1 min-w-0 lg:pr-32">
                    <p className="transition-colors duration-300 hover:text-[#1E3A8A] text-sm font-medium">
                      {assignment.title}
                    </p>
                    <div className="flex flex-col lg:flex-row gap-1 items-start bg-[#FFC150]/25 py-1 px-4 rounded-[6px] text-sm text-[#1E3A8A] w-fit group transition duration-300 hover:bg-[#FFC150]/40">
                      <div className="flex flex-row gap-2 items-center">
                        <svg
                          width="15"
                          height="15"
                          viewBox="0 0 10 10"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          className="transition-transform duration-300 group-hover:rotate-12"
                        >
                          <path
                            d="M8.66343 5.29584C8.66343 5.06573 8.47688 4.87918 8.24676 4.87918C8.01664 4.87918 7.8301 5.06573 7.8301 5.29584H8.66343ZM4.68393 2.1831C4.91405 2.1831 5.1006 1.99655 5.1006 1.76643C5.1006 1.53631 4.91405 1.34977 4.68393 1.34977V2.1831ZM6.88201 5.29584C6.88201 5.06573 6.69546 4.87918 6.46535 4.87918C6.23523 4.87918 6.04868 5.06573 6.04868 5.29584H6.88201ZM4.68393 3.94781C4.91405 3.94781 5.1006 3.76126 5.1006 3.53114C5.1006 3.30102 4.91405 3.11447 4.68393 3.11447V3.94781ZM6.55173 3.96093C6.71521 3.79898 6.71646 3.53516 6.55451 3.37168C6.39256 3.20819 6.12874 3.20695 5.96526 3.3689L6.55173 3.96093ZM4.39069 4.92869C4.22721 5.09064 4.22597 5.35446 4.38792 5.51794C4.54987 5.68143 4.81368 5.68267 4.97716 5.52072L4.39069 4.92869ZM8.62109 2.57309L8.91433 2.8691C9.02677 2.75772 9.0664 2.59224 9.0166 2.442C8.96681 2.29177 8.83619 2.18271 8.67948 2.16054L8.62109 2.57309ZM7.20399 3.97691L7.07334 4.37256C7.22213 4.42169 7.3859 4.38319 7.49722 4.27292L7.20399 3.97691ZM5.94433 2.72907L5.6511 2.43306C5.53817 2.54493 5.49873 2.7113 5.54942 2.86195L5.94433 2.72907ZM7.36144 1.32526L7.77384 1.26578C7.75138 1.11003 7.64308 0.980212 7.49387 0.930195C7.34466 0.880178 7.18001 0.918493 7.06821 1.02924L7.36144 1.32526ZM6.25925 3.66495L5.86434 3.79783C5.90616 3.92213 6.00407 4.01948 6.1286 4.0606L6.25925 3.66495ZM7.5189 2.41711L7.1065 2.47658C7.13293 2.65987 7.27716 2.80372 7.46051 2.82967L7.5189 2.41711ZM7.8301 5.29584C7.8301 7.01127 6.42522 8.40859 4.68393 8.40859V9.24192C6.87804 9.24192 8.66343 7.4789 8.66343 5.29584H7.8301ZM4.68393 8.40859C2.94264 8.40859 1.53776 7.01127 1.53776 5.29584H0.704427C0.704427 7.4789 2.48982 9.24192 4.68393 9.24192V8.40859ZM1.53776 5.29584C1.53776 3.58042 2.94264 2.1831 4.68393 2.1831V1.34977C2.48982 1.34977 0.704427 3.11279 0.704427 5.29584H1.53776ZM6.04868 5.29584C6.04868 6.03665 5.44137 6.64388 4.68393 6.64388V7.47722C5.89419 7.47722 6.88201 6.50428 6.88201 5.29584H6.04868ZM4.68393 6.64388C3.92649 6.64388 3.31918 6.03665 3.31918 5.29584H2.48584C2.48584 6.50428 3.47367 7.47722 4.68393 7.47722V6.64388ZM3.31918 5.29584C3.31918 4.55504 3.92649 3.94781 4.68393 3.94781V3.11447C3.47367 3.11447 2.48584 4.08741 2.48584 5.29584H3.31918ZM5.96526 3.3689L4.39069 4.92869L4.97716 5.52072L6.55173 3.96093L5.96526 3.3689ZM8.32786 2.27708L6.91075 3.68089L7.49722 4.27292L8.91433 2.8691L8.32786 2.27708ZM6.23757 3.02508L7.65468 1.62127L7.06821 1.02924L5.6511 2.43306L6.23757 3.02508ZM7.33463 3.58125L6.38989 3.26929L6.1286 4.0606L7.07334 4.37256L7.33463 3.58125ZM6.65416 3.53206L6.33924 2.59619L5.54942 2.86195L5.86434 3.79783L6.65416 3.53206ZM6.94904 1.38473L7.1065 2.47658L7.9313 2.35764L7.77384 1.26578L6.94904 1.38473ZM7.46051 2.82967L8.56271 2.98565L8.67948 2.16054L7.57728 2.00456L7.46051 2.82967Z"
                            fill="#1E3A8A"
                          />
                        </svg>
                        <span className="text-xs">
                          {assignment.is_closed ? "Ditutup:" : "Deadline:"}
                        </span>
                      </div>
                      <span className="group-hover:font-semibold transition-all duration-300 text-xs">
                        {assignment.end_time
                          ? `${new Date(assignment.end_time).toLocaleDateString("id-ID", {
                              day: "2-digit",
                              month: "long",
                              year: "numeric",
                            })} pukul ${new Date(assignment.end_time).toLocaleTimeString("id-ID", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}`
                          : "Tanpa batas"}
                      </span>
                    </div>
                    <span className="text-xs bg-[#ED3E3E]/15 text-[#ED3E3E] px-2 py-1 rounded-md transition-all duration-300 hover:bg-[#ED3E3E]/25 hover:font-medium w-fit">
                      Belum Dikumpulkan
                    </span>
                  </div>
                </div>
              </div>
            );

            const cardClass =
              "w-full flex flex-col gap-2 justify-between border p-4 rounded-[12px] transition-all duration-300 hover:shadow-md hover:border-[#1E3A8A]/30 transform hover:-translate-y-1 animate-fadeIn";

            return href ? (
              <Link
                key={`${assignment.source}-${assignment.id}-${index}`}
                href={href}
                className={cardClass}
                style={{ animationDelay: `${index * 150}ms` }}
              >
                {cardBody}
              </Link>
            ) : (
              <div
                key={`${assignment.source}-${assignment.id}-${index}`}
                className={`${cardClass} cursor-default`}
                style={{ animationDelay: `${index * 150}ms` }}
              >
                {cardBody}
              </div>
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <svg
              width="64"
              height="64"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#9CA3AF"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <polyline points="9 14 11 16 15 12" />
            </svg>
            <p className="text-sm text-gray-500 mt-3">
              Belum ada tugas yang perlu dikumpulkan
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
export default Assignments;