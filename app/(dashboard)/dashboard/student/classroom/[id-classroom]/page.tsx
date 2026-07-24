"use client";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import React, { useEffect, useState, useCallback } from "react";
import Cookies from "js-cookie";
import { getClassroomDetail3 } from "@/app/api/student/course";
import { getCourseSections } from "@/app/api/kursus";
import { getAssignmentsStudent, getMySubmissionStudent } from "@/app/api/penugasan";
import StudentClassroomAssignment from "./_components/StudentClassroomAssignment";
import StudentClassroomAttendance from "./_components/StudentClassroomAttendance";
import StudentClassroomAnnouncement from "./_components/StudentClassroomAnnouncement";
import StudentClassroomGrades from "./_components/StudentClassroomGrades";
import StudentClassroomGradeDetail from "./_components/StudentClassroomGradeDetail";
import StudentClassroomTeacher from "./_components/StudentClassroomTeacher";
import StudentCourseCard from "./_components/StudentCourseCard";

const StudentClassroomPage = () => {
  const params = useParams<{ "id-classroom": string }>();
  const classroomId = params["id-classroom"];

  Cookies.set("current_classroom_id", classroomId);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeSection, setActiveSection] = useState("Pengumuman");
  const [assignments, setAssignments] = useState<any[]>([]);
  const [previewSubSectionIds, setPreviewSubSectionIds] = useState<Record<number, number>>({});

  const [classroomData, setClassroomData] = useState({
    id: 0,
    name: "",
    description: "",
    time_start: "",
    time_end: "",
    day_label: "",
    room: "",
    task_percent: "",
    uts_percent: "",
    uas_percent: "",
    start_date: "",
    period_label: "",
    is_free: false,
    lecture: null as { name: string; npp: string; image: string } | null,
    path: null as { id: number; name: string } | null,
    start_class: null as string | null,
    end_class: null as string | null,
    class_informations: [],
    courses: [{ id: 0, first_article_id: 0, title: "", image: "", author: "", brief_description: "" }],
    assistants: [{ id: 0, name: "", nim: "", image: "" }],
    students: [{ id: 0, name: "", nim: "", image: "" }],
    presences: [] as Array<any>,
    total_attendance_count: 0,
    total_absence_count: 0,
    total_non_attendance_count: 0,
    presences_count: 0,
    total_session: 0,
    class_managements_count: 0,
    statistic: null as any,
    is_history: false,
    end_class_status: "active" as "active" | "expired" | "unknown",
  });

  const sections = classroomData.is_free
    ? [
      { id: "Pengumuman", label: "Pengumuman" },
      { id: "DetailNilai", label: "Detail Nilai" },
    ]
    : [
      { id: "Tugas", label: "Tugas" },
      { id: "Kehadiran", label: "Kehadiran" },
      { id: "Pengumuman", label: "Pengumuman" },
      { id: "DetailNilai", label: "Detail Nilai" },
    ];

  const fetchData = useCallback(async () => {
    try {
      const res = await getClassroomDetail3(Number(classroomId));
      const data = res.data;
      setClassroomData({ ...data, statistic: (res as any).statistic ?? null });

      // Fetch assignments V3 API terpisah
      try {
        const assignmentsRes = await getAssignmentsStudent(String(classroomId));
        let assignmentsData =
          assignmentsRes.data?.data ??
          assignmentsRes.data?.assignments ??
          assignmentsRes.data ??
          [];

        // Fetch submission status for each assignment
        if (Array.isArray(assignmentsData) && assignmentsData.length > 0) {
          const assignmentsWithStatus = await Promise.all(
            assignmentsData.map(async (assignment: any) => {
              // Check sessionStorage cache first for persisted submission status
              const cacheKey = `submission_${classroomId}_${assignment.id}`;
              const cachedSubmission = sessionStorage.getItem(cacheKey);

              // Try API call for fresh data
              try {
                const submissionRes = await getMySubmissionStudent(String(classroomId), String(assignment.id));
                const submissionData = (submissionRes as any).data?.data ?? (submissionRes as any).data;
                if (submissionData && submissionData.submission_id) {
                  // Cache the submission status for persistence
                  sessionStorage.setItem(cacheKey, JSON.stringify({
                    submission_id: submissionData.submission_id,
                    status: submissionData.status,
                    is_uploaded: true,
                  }));
                  return {
                    ...assignment,
                    submission_id: submissionData.submission_id,
                    status: submissionData.status,
                    is_uploaded: true,
                  };
                }
              } catch (apiError) {
                // If API fails, try to use cached data
                if (cachedSubmission) {
                  try {
                    const cachedData = JSON.parse(cachedSubmission);
                    return {
                      ...assignment,
                      submission_id: cachedData.submission_id,
                      status: cachedData.status,
                      is_uploaded: cachedData.is_uploaded,
                    };
                  } catch { }
                }
              }
              // If no API data and no cache, return original (might not be submitted yet)
              return assignment;
            })
          );
          setAssignments(assignmentsWithStatus);
        } else {
          setAssignments(Array.isArray(assignmentsData) ? assignmentsData : []);
        }
      } catch (assignmentError) {
        
        // Fallback ke assignments dari classroom detail jika ada
        setAssignments(data.assignments ?? []);
      }
    } catch (err) {
      setError(err.message);
    }
    setIsLoading(false);
  }, [classroomId]);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    const fetchPreviewIds = async () => {
      if (!classroomData.courses?.length) return;
      const map: Record<number, number> = {};
      for (const c of classroomData.courses) {
        try {
          const res = await getCourseSections(c.id);
          const sections = res?.sections || [];
          for (const section of sections) {
            if (section.sub_sections?.length > 0) {
              map[c.id] = section.sub_sections[0].id;
              break;
            }
          }
        } catch (e) {
          
        }
      }
      setPreviewSubSectionIds(map);
    };
    fetchPreviewIds();
  }, [classroomData.courses]);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <div className="w-full h-32 bg-gray-200 animate-pulse rounded-[14px]" />
        <div className="w-full h-48 bg-gray-200 animate-pulse rounded-[14px]" />
        <div className="w-full h-64 bg-gray-200 animate-pulse rounded-[14px]" />
      </div>
    );
  }

  if (error) return <p>{error}</p>;

  return (
    <div className="flex flex-col gap-4">

      {/* V3 Classroom History — read-only banner */}
      {classroomData.is_history && (
        <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl border border-amber-200 bg-amber-50 text-amber-900 text-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="shrink-0"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <div>
            <p className="text-sm font-semibold leading-none">
              Kelas ini sudah selesai
            </p>
          </div>
        </div>
      )}

      {/* ── BARIS 1: Hero Banner ── */}
      <div className="rounded-[12px] border border-gray-200 overflow-hidden shadow-[0_2px_16px_rgba(0,0,0,0.10)]">
        <div
          className="relative px-6 py-7 flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-6"
          style={{ background: "linear-gradient(110deg, #1B2F6E 0%, #2A4FC0 60%, #3B63E0 100%)" }}
        >
          <div className="pointer-events-none absolute -top-10 -right-10 w-48 h-48 rounded-full bg-white/5" />
          <div className="pointer-events-none absolute bottom-[-60px] right-20 w-36 h-36 rounded-full bg-white/[0.04]" />

          {/* Grup icon + judul + meta — tetap sebaris di semua ukuran layar */}
          <div className="flex items-start gap-4 sm:gap-6 min-w-0 flex-1">
            <div
              className="bg-white/10 p-3.5 rounded-xl shrink-0 flex items-center justify-center"
              style={{ backdropFilter: "blur(4px)" }}
            >
              {classroomData.is_free ? (
                <svg
                  className="w-8 h-8 text-white/90"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25"
                  />
                </svg>
              ) : (
                <svg
                  className="w-8 h-8 text-white/90"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5"
                  />
                </svg>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-white text-[20px] font-bold leading-tight">{classroomData.name}</h2>
                {classroomData.is_free && (
                  <span className="text-[10px] font-bold uppercase tracking-wide px-2.5 py-0.5 rounded-full bg-white text-green-700">
                    Free
                  </span>
                )}
              </div>

              {classroomData.is_free ? (
                <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-[14px] text-white/90 mt-1">
                  {classroomData.path?.name && (
                    <>
                      <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path d="M12 2L2 7l10 5 10-5-10-5z" />
                        <path d="M2 17l10 5 10-5" />
                        <path d="M2 12l10 5 10-5" />
                      </svg>
                      <span>Path: {classroomData.path.name}</span>
                      <span className="w-[3px] h-[3px] rounded-full bg-white/40" />
                    </>
                  )}
                  <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <rect x="3" y="4" width="18" height="18" rx="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                  <span>
                    {classroomData.start_class
                      ? new Date(classroomData.start_class).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })
                      : "-"}
                    {" "}s.d{" "}
                    {classroomData.end_class
                      ? new Date(classroomData.end_class).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })
                      : "-"}
                  </span>
                </div>
              ) : (
                <div className="hidden sm:block">
                  <div className="flex items-center gap-3 flex-wrap text-[14px] text-white/90 mt-1">
                    <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
                    </svg>
                    <span>{classroomData.room}</span>
                    <span className="w-[3px] h-[3px] rounded-full bg-white/40" />
                    <span>{classroomData.day_label}</span>
                    {classroomData.time_start && classroomData.time_end && (
                      <>
                        <span className="w-[3px] h-[3px] rounded-full bg-white/40" />
                        <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <circle cx="12" cy="12" r="10" />
                          <polyline points="12 6 12 12 16 14" />
                        </svg>
                        <span>{classroomData.time_start} - {classroomData.time_end}</span>
                      </>
                    )}
                    {classroomData.start_date && (
                      <>
                        <span className="w-[3px] h-[3px] rounded-full bg-white/40" />
                        <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <rect x="3" y="4" width="18" height="18" rx="2" />
                          <line x1="16" y1="2" x2="16" y2="6" />
                          <line x1="8" y1="2" x2="8" y2="6" />
                          <line x1="3" y1="10" x2="21" y2="10" />
                        </svg>
                        <span>
                          Mulai: {new Date(classroomData.start_date).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })}
                        </span>
                      </>
                    )}
                    {classroomData.period_label && (
                      <>
                        <span className="w-[3px] h-[3px] rounded-full bg-white/40" />
                        <span className="bg-white/15 border border-white/25 rounded-full px-2.5 py-0.5 text-[11.5px] text-white/90">
                          {classroomData.period_label}
                        </span>
                      </>
                    )}
                  </div>
                  {(classroomData.start_class || classroomData.end_class) && (
                    <div className="flex items-center gap-2 flex-wrap text-[14px] text-white/90 mt-1">
                      <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path d="M5 22h14" />
                        <path d="M5 2h14" />
                        <path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22" />
                        <path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" />
                      </svg>
                      <span>
                        Periode:{" "}
                        {classroomData.start_class
                          ? new Date(classroomData.start_class).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })
                          : "-"}
                        {" s.d "}
                        {classroomData.end_class
                          ? new Date(classroomData.end_class).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })
                          : "-"}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Mobile: meta full width, tidak indent ikuti icon */}
          <div className="sm:hidden w-full flex flex-col gap-1">
            {classroomData.is_free ? (
              <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-[14px] text-white/90">
                {classroomData.path?.name && (
                  <>
                    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M12 2L2 7l10 5 10-5-10-5z" />
                      <path d="M2 17l10 5 10-5" />
                      <path d="M2 12l10 5 10-5" />
                    </svg>
                    <span>Path: {classroomData.path.name}</span>
                    <span className="w-[3px] h-[3px] rounded-full bg-white/40" />
                  </>
                )}
                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <span>
                  {classroomData.start_class
                    ? new Date(classroomData.start_class).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })
                    : "-"}
                  {" "}s.d{" "}
                  {classroomData.end_class
                    ? new Date(classroomData.end_class).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })
                    : "-"}
                </span>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3 flex-wrap text-[14px] text-white/90">
                  <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
                  </svg>
                  <span>{classroomData.room}</span>
                  <span className="w-[3px] h-[3px] rounded-full bg-white/40" />
                  <span>{classroomData.day_label}</span>
                  {classroomData.time_start && classroomData.time_end && (
                    <>
                      <span className="w-[3px] h-[3px] rounded-full bg-white/40" />
                      <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                      <span>{classroomData.time_start} - {classroomData.time_end}</span>
                    </>
                  )}
                  {classroomData.period_label && (
                    <>
                      <span className="w-[3px] h-[3px] rounded-full bg-white/40" />
                      <span className="bg-white/15 border border-white/25 rounded-full px-2.5 py-0.5 text-[11.5px] text-white/90">
                        {classroomData.period_label}
                      </span>
                    </>
                  )}
                </div>

                {classroomData.start_date && (
                  <div className="flex items-center gap-2 text-[14px] text-white/90">
                    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <rect x="3" y="4" width="18" height="18" rx="2" />
                      <line x1="16" y1="2" x2="16" y2="6" />
                      <line x1="8" y1="2" x2="8" y2="6" />
                      <line x1="3" y1="10" x2="21" y2="10" />
                    </svg>
                    <span>
                      Mulai: {new Date(classroomData.start_date).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })}
                    </span>
                  </div>
                )}

                {(classroomData.start_class || classroomData.end_class) && (
                  <div className="flex items-center gap-2 flex-wrap text-[14px] text-white/90">
                    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M5 22h14" />
                      <path d="M5 2h14" />
                      <path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22" />
                      <path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" />
                    </svg>
                    <span>
                      Periode:{" "}
                      {classroomData.start_class
                        ? new Date(classroomData.start_class).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })
                        : "-"}
                      {" s.d "}
                      {classroomData.end_class
                        ? new Date(classroomData.end_class).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })
                        : "-"}
                    </span>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Kartu Nilai Akhir — full width & turun ke bawah di mobile, sejajar lagi di sm+ */}
          <div className="w-full sm:w-auto sm:shrink-0">
            <StudentClassroomGrades classroomId={Number(classroomId)} />
          </div>
        </div>

        <div className="px-6 py-5 bg-white border-b border-gray-200">
          <p className="text-[13.5px] text-gray-600 leading-relaxed">
            {classroomData.description}
          </p>
        </div>
      </div>

      {/* ── BARIS 2: Informasi Pengajar + Kursus Tersedia ── */}
      <div className="mt-1">
        {classroomData.is_free ? (
          <StudentCourseCard
            courses={classroomData.courses}
            previewSubSectionIds={previewSubSectionIds}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <StudentClassroomTeacher
              lecture={classroomData.lecture}
              assistants={classroomData.assistants}
            />

            <div className="h-full flex flex-col">
              <h3 className="self-start inline-flex gap-2 bg-blue1 text-white items-center py-1 px-6 text-base rounded-t-[8px]">
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                </svg>
                Kursus Tersedia
              </h3>
              <div className="flex-1 pt-3 px-2 pb-2 border rounded-b-[12px] rounded-tr-[12px] bg-white">
                {classroomData.courses && classroomData.courses.length > 0 ? (
                  <div className="max-h-[265px] overflow-y-auto pr-1.5 pt-1 pb-1 custom-scrollbar">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                      {classroomData.courses.map((course) => {
                        const subId =
                          previewSubSectionIds[course.id] || course.first_article_id;

                        const href = subId
                          ? `/kursus/${course.id}/sub-section/${subId}`
                          : `/kursus/${course.id}`;

                        return (
                          <Link
                            key={course.id}
                            href={href}
                            target="_blank"
                            className="group flex flex-col overflow-hidden rounded-[12px] border border-gray-200 bg-white shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1"
                          >
                            <div className="aspect-video w-full overflow-hidden">
                              <Image
                                src={course.image}
                                alt={course.title}
                                width={400}
                                height={225}
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            </div>

                            <div className="p-2">
                              <p className="text-xs font-semibold text-center leading-tight text-[#1E3A8A] line-clamp-2">
                                {course.title}
                              </p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-8">
                    <div className="bg-[#F0F5FE] p-5 rounded-full mb-3 shadow-inner">
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                        <path
                          d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"
                          fill="#1E3A8A"
                        />
                      </svg>
                    </div>

                    <p className="font-semibold text-[#1E3A8A] text-sm mb-1">
                      Belum ada kursus
                    </p>

                    <p className="text-xs text-[#888888] text-center">
                      Kursus untuk kelas ini belum tersedia
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── BARIS 3: Tab ── */}
      <div className="bg-white border border-gray-200 rounded-[15px] overflow-hidden">
        <div className="flex bg-gray-50 border-b border-gray-200 px-5 overflow-x-auto scrollbar-hide">
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className={`px-3.5 py-3 text-[15px] whitespace-nowrap border-b-2 transition-colors ${activeSection === section.id
                ? "border-[#1B2F6E] text-[#1B2F6E] font-medium"
                : "border-transparent text-gray-500 hover:text-gray-800"
                }`}
            >
              {section.label}
            </button>
          ))}
        </div>
        <div className="p-5">
          {activeSection === "Tugas" && (
            <StudentClassroomAssignment
              classroomId={classroomId}
              assignments={assignments}
            />
          )}
          {activeSection === "Kehadiran" && (
            <StudentClassroomAttendance
              presences={classroomData.presences ?? []}
              statistic={classroomData.statistic ?? null}
            />
          )}
          {activeSection === "Pengumuman" && (
            <StudentClassroomAnnouncement announcement={classroomData.class_informations} />
          )}
          {activeSection === "DetailNilai" && (
            <StudentClassroomGradeDetail
              classroomId={Number(classroomId)}
              isFree={classroomData.is_free}
              onSwitchToTugas={() => setActiveSection("Tugas")}
              pathId={classroomData.path?.id}
              pathName={classroomData.path?.name}
            />
          )}
        </div>
      </div>

    </div>
  );
};

export default StudentClassroomPage;