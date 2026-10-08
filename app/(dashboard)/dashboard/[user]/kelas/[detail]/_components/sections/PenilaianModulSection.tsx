"use client";
import { useEffect, useState } from "react";
import { getQuizListByCourse } from "@/app/api/penugasan";
import { getRolePath } from "@/app/lib/getRolePath";
import { ModuleCourse, ModuleListResponse, ModuleType } from "../../types";

interface PenilaianModulSectionProps {
  classroomId: string;
  role_user: string | undefined;
}

const MODULE_TABS: { type: ModuleType; label: string; icon: JSX.Element }[] = [
  {
    type: "QUIZ",
    label: "Quiz Modul",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
        <path d="M15 2H9a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1z" />
        <line x1="9" y1="9" x2="15" y2="9" />
        <line x1="9" y1="13" x2="15" y2="13" />
        <line x1="9" y1="17" x2="11" y2="17" />
      </svg>
    ),
  },
  {
    type: "ASSIGNMENT",
    label: "Assignment Modul",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
        <polyline points="10 9 9 9 8 9" />
      </svg>
    ),
  },
];

const MODULE_TEXT: Record<ModuleType, { label: string; route: string }> = {
  QUIZ: { label: "Quiz", route: "quiz" },
  ASSIGNMENT: { label: "Assignment", route: "assignment" },
};

const getInitials = (name: string) =>
  name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

export default function PenilaianModulSection({ classroomId, role_user }: PenilaianModulSectionProps) {
  const [moduleType, setModuleType] = useState<ModuleType>("QUIZ");

  return (
    <div className="mt-2">
      <div className="inline-flex bg-gray-100 rounded-lg p-1 border border-gray-200 mb-6">
        {MODULE_TABS.map((tab) => (
          <button
            key={tab.type}
            onClick={() => setModuleType(tab.type)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-md font-medium text-sm ${
              moduleType === tab.type ? "bg-white text-primary1 shadow-sm" : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      <ModuleList key={moduleType} moduleType={moduleType} classroomId={classroomId} role_user={role_user} />
    </div>
  );
}

interface ModuleListProps {
  moduleType: ModuleType;
  classroomId: string;
  role_user: string | undefined;
}

function ModuleList({ moduleType, classroomId, role_user }: ModuleListProps) {
  const [courses, setCourses] = useState<ModuleCourse[] | null>(null);
  const [expandedCourses, setExpandedCourses] = useState<Set<number>>(new Set());
  const [searchCourse, setSearchCourse] = useState("");
  const { label, route } = MODULE_TEXT[moduleType];
  const labelLower = label.toLowerCase();

  useEffect(() => {
    getQuizListByCourse(classroomId, moduleType)
      .then((response: ModuleListResponse) => {
        setCourses(response.courses);
        const firstWithItems = response.courses.find((course) => course.items.length > 0);
        if (firstWithItems) setExpandedCourses(new Set([firstWithItems.course_id]));
      })
      .catch(() => setCourses([]));
  }, [classroomId, moduleType]);

  const toggleCourse = (courseId: number) => {
    setExpandedCourses((prev) => {
      const next = new Set(prev);
      if (next.has(courseId)) next.delete(courseId);
      else next.add(courseId);
      return next;
    });
  };

  const filteredCourses = (courses ?? []).filter((course) =>
    course.course_name.toLowerCase().includes(searchCourse.toLowerCase())
  );

  return (
    <div className="mt-2">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div>
          <h3 className="text-lg font-semibold text-[#1E3A8A]">Daftar {label}</h3>
          <p className="text-sm text-slate-500 mt-1">Kelola nilai {labelLower} dan lihat submission mahasiswa</p>
        </div>
        <input
          type="text"
          value={searchCourse}
          onChange={(e) => setSearchCourse(e.target.value)}
          className="w-full sm:w-64 px-4 py-2 border border-gray-200 rounded-[8px] text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/50 focus:border-[#1E3A8A]"
          placeholder="Cari Kursus"
        />
      </div>

      <div className="flex flex-col gap-3">
        {courses === null ? (
          <div className="text-center py-8 text-slate-500">Memuat...</div>
        ) : courses.length === 0 ? (
          <div className="text-center py-8 text-slate-400">Tidak ada {labelLower}</div>
        ) : filteredCourses.length === 0 ? (
          <div className="text-center py-8 text-slate-400">Kursus tidak ditemukan</div>
        ) : (
          filteredCourses.map((course) => {
            const isExpanded = expandedCourses.has(course.course_id);
            return (
              <div key={course.course_id} className="border border-gray-200 rounded-lg overflow-hidden bg-white">
                <button
                  type="button"
                  onClick={() => toggleCourse(course.course_id)}
                  className="w-full flex items-center justify-between px-4 py-3 hover:bg-slate-50"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold bg-blue-100 text-blue-600">
                      {getInitials(course.course_name)}
                    </div>
                    <p className="text-sm font-semibold text-slate-800">{course.course_name}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="bg-blue-100 text-blue-600 text-xs font-semibold px-2.5 py-1 rounded-full">
                      {course.items.length} {label}
                    </span>
                    <svg
                      className={`w-4 h-4 text-slate-400 ${isExpanded ? "rotate-180" : ""}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-gray-100">
                    {course.items.length > 0 ? (
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm min-w-[560px]">
                          <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
                            <tr>
                              <th className="text-left px-4 py-2.5 text-xs font-semibold tracking-wide w-[5%]">No</th>
                              <th className="text-left px-4 py-2.5 text-xs font-semibold tracking-wide w-[30%]">Judul {label}</th>
                              <th className="text-left px-4 py-2.5 text-xs font-semibold tracking-wide w-[35%]">Terkumpul</th>
                              <th className="text-left px-4 py-2.5 text-xs font-semibold tracking-wide w-[20%]">Metode Grading</th>
                              <th className="text-left px-4 py-2.5 text-xs font-semibold tracking-wide w-[10%]">Aksi</th>
                            </tr>
                          </thead>
                          <tbody>
                            {course.items.map((item, idx) => {
                              const { submitted, total_students } = item.submission_summary;
                              const progress = total_students > 0 ? (submitted / total_students) * 100 : 0;
                              const isManual = item.builder_fields.some(
                                (field) => field.needs_manual_grading || !field.is_auto_graded
                              );
                              return (
                                <tr key={`${item.type}-${item.id}`} className="border-t border-gray-100">
                                  <td className="px-4 py-3 text-slate-600 text-center">{idx + 1}</td>
                                  <td className="px-4 py-3 font-medium text-slate-800">{item.title}</td>
                                  <td className="px-4 py-3">
                                    <div className="flex items-center gap-2">
                                      <div className="w-28 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                        <div className="h-full rounded-full bg-yellow-500" style={{ width: `${progress}%` }} />
                                      </div>
                                      <span className="text-xs text-slate-600 whitespace-nowrap">
                                        {submitted} / {total_students}
                                      </span>
                                    </div>
                                  </td>
                                  <td className="px-4 py-3">
                                    <span
                                      className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${
                                        isManual ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"
                                      }`}
                                    >
                                      {isManual ? (
                                        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" /></svg>
                                      ) : (
                                        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                                      )}
                                      {isManual ? "Manual" : "Auto"}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3">
                                    <button
                                      onClick={() => {
                                        window.location.href = `/dashboard/${getRolePath(role_user || "")}/kelas/${classroomId}/${route}/${item.id}?assignmentId=${item.id}&itemType=${item.type}&classroomId=${classroomId}`;
                                      }}
                                      className="bg-green-600 hover:bg-green-700 p-2 rounded-[6px] focus:ring-2 focus:ring-green-600/50 focus:outline-none"
                                    >
                                      <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" className="fill-white">
                                        <path d="M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h168q13-36 43.5-58t68.5-22q38 0 68.5 22t43.5 58h168q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H200Zm80-160h280v-80H280v80Zm0-160h400v-80H280v80Zm0-160h400v-80H280v80Zm200-190q13 0 21.5-8.5T510-820q0-13-8.5-21.5T480-850q-13 0-21.5 8.5T450-820q0 13 8.5 21.5T480-790Z" />
                                      </svg>
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="px-4 py-6 text-center text-sm text-slate-400">
                        Tidak ada {labelLower} di kursus ini
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
