"use client";
import { useParams } from "next/navigation";
import React, { useEffect, useState, useCallback } from "react";
import Cookies from "js-cookie";
import { getClassroomDetail3 } from "@/app/api/student/course";
import { getAssignmentsStudent, getMySubmissionStudent } from "@/app/api/penugasan";
import StudentClassroomAssignment from "./_components/StudentClassroomAssignment";
import StudentClassroomAttendance from "./_components/StudentClassroomAttendance";
import StudentClassroomAnnouncement from "./_components/StudentClassroomAnnouncement";
import StudentClassroomGrades from "./_components/StudentClassroomGrades";
import StudentClassroomGradeDetail from "./_components/StudentClassroomGradeDetail";
import StudentClassroomTeacher from "./_components/StudentClassroomTeacher";

const StudentClassroomPage = () => {
  const params = useParams<{ "id-classroom": string }>();
  const classroomId = params["id-classroom"];

  const sections = [
    { id: "Tugas", label: "Tugas" },
    { id: "Kehadiran", label: "Kehadiran" },
    { id: "Pengumuman", label: "Pengumuman" },
    { id: "DetailNilai", label: "Detail Nilai" },
  ];

  Cookies.set("current_classroom_id", classroomId);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeSection, setActiveSection] = useState("Tugas");
  const [assignments, setAssignments] = useState<any[]>([]);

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
    lecture: { name: "", npp: "", image: "" },
    class_informations: [],
    courses: [{ id: 0, first_article_id: 0, title: "", image: "", author: "", brief_description: "" }],
    assistants: [{ id: 0, name: "", nim: "", image: "" }],
    students: [{ id: 0, name: "", nim: "", image: "" }],
  });

  const fetchData = useCallback(async () => {
    try {
      const res = await getClassroomDetail3(Number(classroomId));
      const data = res.data;
      setClassroomData(data);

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
                  } catch {}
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
        console.log("V3 assignments fetch failed:", assignmentError);
        // Fallback ke assignments dari classroom detail jika ada
        setAssignments(data.assignments ?? []);
      }
    } catch (err) {
      setError(err.message);
    }
    setIsLoading(false);
  }, [classroomId]);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <div className="w-full h-32 bg-gray-200 animate-pulse rounded-[14px]" />
        <div className="grid grid-cols-2 gap-4">
          <div className="w-full h-48 bg-gray-200 animate-pulse rounded-[14px]" />
          <div className="w-full h-48 bg-gray-200 animate-pulse rounded-[14px]" />
        </div>
        <div className="w-full h-64 bg-gray-200 animate-pulse rounded-[14px]" />
      </div>
    );
  }

  if (error) return <p>{error}</p>;

  return (
    <div className="flex flex-col gap-4">

      {/* ── BARIS 1: Hero Banner ── */}
      <div
        className="relative overflow-hidden rounded-[14px] px-8 py-6 flex items-center gap-6"
        style={{ background: "linear-gradient(110deg, #1B2F6E 0%, #2A4FC0 60%, #3B63E0 100%)" }}
      >
        {classroomData.is_free && (
          <span className="absolute top-4 right-4 bg-blue-500/95 text-white text-xs font-semibold px-2.5 py-1 rounded-md shadow-sm z-10">
            Kelas Gratis
          </span>
        )}
        <div className="pointer-events-none absolute -top-10 -right-10 w-48 h-48 rounded-full bg-white/5" />
        <div className="pointer-events-none absolute bottom-[-60px] right-20 w-36 h-36 rounded-full bg-white/[0.04]" />

        <div className="flex-shrink-0 w-[75px] h-[75px] rounded-[10px] flex items-center justify-center bg-white/15">
            <svg
              className="w-9 h-9 text-white/90"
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
        </div>

        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-bold text-white mb-2">{classroomData.name}</h2>
          <div className="flex items-center gap-3 flex-wrap text-[15px] text-white/90">
            <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
            </svg>
            <span>{classroomData.room}</span>
            <span className="w-[3px] h-[3px] rounded-full bg-white/40" />
            <span>{classroomData.day_label}</span>
            <span className="w-[3px] h-[3px] rounded-full bg-white/40" />
            <span>
              {classroomData.start_date
                ? new Date(classroomData.start_date).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })
                : ""}
            </span>
            <span className="w-[3px] h-[3px] rounded-full bg-white/40" />
            <span className="bg-white/15 border border-white/25 rounded-full px-2.5 py-0.5 text-[11.5px] text-white/90">
              {classroomData.period_label}
            </span>
          </div>
          <p className="text-[15px] text-white/70 mt-2">{classroomData.description}</p>
        </div>

        <StudentClassroomGrades classroomId={Number(classroomId)} />
      </div>

      {/* ── BARIS 2: Informasi Pengajar + Kursus Tersedia ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        <StudentClassroomTeacher
          lecture={classroomData.lecture}
          assistants={classroomData.assistants}
        />

        <div className="bg-white border border-gray-200 rounded-[14px] overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-200">
            <span className="inline-flex items-center gap-1.5 bg-[#1B2F6E] text-white text-sm font-medium px-3 py-[5px] rounded-md">
              <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
              Kursus Tersedia
            </span>
          </div>
          <div className="p-4">
            <div className="grid grid-cols-3 gap-2.5">
              {classroomData.courses?.map((course, i) => (
                <div key={i} className="border border-gray-200 rounded-[10px] p-3 flex flex-col items-center gap-2 cursor-pointer hover:border-[#BFCFFD] hover:shadow-sm transition-all">
                  <div className="w-[52px] h-[52px] rounded-md bg-[#EEF3FF] flex items-center justify-center">
                    <svg width="22" height="22" fill="none" stroke="#4A7CF7" strokeWidth="1.8" viewBox="0 0 24 24">
                      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                    </svg>
                  </div>
                  <p className="text-[12px] font-medium text-gray-800 text-center leading-snug">{course.title}</p>
                  <span className="text-[10.5px] font-medium text-[#4A7CF7] bg-[#EEF3FF] px-2 py-0.5 rounded-full">Aktif</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── BARIS 3: Tab ── */}
      <div className="bg-white border border-gray-200 rounded-[15px] overflow-hidden">
        <div className="flex bg-gray-50 border-b border-gray-200 px-5 overflow-x-auto scrollbar-hide">
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className={`px-3.5 py-3 text-[15px] whitespace-nowrap border-b-2 transition-colors ${
                activeSection === section.id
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
            <StudentClassroomAttendance classroomId={Number(classroomId)} />
          )}
          {activeSection === "Pengumuman" && (
            <StudentClassroomAnnouncement announcement={classroomData.class_informations} />
          )}
          {activeSection === "DetailNilai" && (
            <StudentClassroomGradeDetail classroomId={Number(classroomId)} />
          )}
        </div>
      </div>

    </div>
  );
};

export default StudentClassroomPage;