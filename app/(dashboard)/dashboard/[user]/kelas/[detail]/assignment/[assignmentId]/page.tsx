"use client";

import { useSearchParams, useParams } from "next/navigation";
import React, { useState, useEffect } from "react";
import { getQuizStudentList } from "@/app/api/penugasan";
import { createRequest } from "@/app/api/request";

export default function QuizStudentListPage() {
  const params = useParams();
  const user = params.user as string;
  const searchParams = useSearchParams();
  const assignmentId = searchParams.get("assignmentId");

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [quizData, setQuizData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [hasManualGrading] = useState(true); // assignment always has manual grading

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleDownloadRecap = () => {
    console.log("Download recap clicked");
  };

   useEffect(() => {
    if (!assignmentId) return;
    const itemType = searchParams.get("itemType") || "section";
    const fetchData = async () => {
      try {
        const response = await getQuizStudentList(assignmentId, itemType) as any;
        setQuizData(response);
      } catch (err) {
        console.error("Failed to fetch quiz data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [assignmentId, searchParams.get("itemType")]);

  return (
    <div className="overflow-auto">
      {/* Search Bar & Download Button */}
      <div className="flex items-center justify-between mb-4">
        <div className="md:relative ml-2">
          <div className="hidden md:absolute inset-y-0 left-0 rtl:inset-r-0 rtl:right-0 md:flex items-center ps-3 pointer-events-none">
            <svg
              className="w-5 h-5 text-neutral3"
              aria-hidden="true"
              fill="currentColor"
              viewBox="0 0 20 20"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fillRule="evenodd"
                d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                clipRule="evenodd"
              ></path>
            </svg>
          </div>
          <input
            type="text"
            id="table-search"
            onChange={handleSearchChange}
            className="block w-[200px] lg:w-[300px] p-2 ps-2 md:ps-10 border border-neutral4 rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 sm:text-sm"
            placeholder="Cari Mahasiswa"
          />
        </div>
        <button
          onClick={handleDownloadRecap}
          className="bg-primary1 hover:bg-primary2 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all"
        >
          Download Rekap
        </button>
      </div>

      {/* Table */}
      <table className="w-full text-sm text-left rtl:text-right text-neutral3 rounded-lg overflow-hidden">
        <thead className="text-sm text-neutral2 bg-gray-100">
          <tr>
            <th className="px-4 py-2.5 font-semibold w-[5%]">No</th>
            <th className="px-6 py-2.5 font-semibold w-[25%]">Nama Mahasiswa</th>
            <th className="px-6 py-2.5 font-semibold w-[15%]">Status Submit</th>
            <th className="px-6 py-2.5 font-semibold w-[15%]">Status Penilaian</th>
            <th className="px-6 py-2.5 font-semibold w-[15%]">Total Skor</th>
            <th className="px-6 py-2.5 font-semibold w-[15%]">Waktu Submit</th>
            <th className="px-6 py-2.5 font-semibold w-[10%]">Aksi</th>
          </tr>
        </thead>
 <tbody>
    {loading ? (
      <tr>
        <td colSpan={7} className="text-center py-8 text-slate-400">
          Memuat...
        </td>
      </tr>
    ) : quizData?.students?.length > 0 ? (
      quizData.students.map((student: any, index: number) => (
        <tr key={`${student.student_id}-${student.classroom_id}`} className="border-b hover:bg-gray-50">
          <td className="px-4 py-3 w-[5%]">{index + 1}</td>
          <td className="px-6 py-3 w-[25%]">{student.student_name}</td>
          <td className="px-6 py-3 w-[20%]">
            {student.submission_status === "submitted" ? (
              <span className="px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-700">Submitted</span>
            ) : (
              <span className="text-gray-400">-</span>
            )}
          </td>
          <td className="px-6 py-3 w-[15%]">
            <span className="text-gray-400">-</span>
          </td>
          <td className="px-6 py-3 w-[15%]">
                {student.total_score != null ? <span className={`font-medium ${student.total_score >= 75 ? "text-green-700" : student.total_score>= 50 ? "text-amber-600" : "text-red-700"}`}>{student.total_score}/100</span> : <span className="text-gray-400">-</span>}
          </td>
          <td className="px-6 py-3 w-[15%]">
              {student.submitted_at ? new Date(student.submitted_at).toLocaleString("sv-SE").replace("T", " ").slice(0, 19) : "-"}
          </td>
          <td className="px-6 py-3 w-[10%]">
            {student.submission_status === "submitted" && student.id ? (
              <button
                onClick={() => {
                  const courseId = searchParams.get("courseId") || quizData?.course_id || "";
                  const itemType = searchParams.get("itemType") || "section";
                  const url = `/dashboard/${user}/kelas/${searchParams.get("classroomId") || ""}/assignment/${assignmentId}/grade/${student.id}?courseId=${courseId}&type=${itemType}`;
                  window.location.href = url;
                }}
                className="text-blue-600 hover:underline text-sm"
              >
                Detail
              </button>
            ) : (
              <span className="text-gray-400">-</span>
            )}
          </td>
        </tr>
      ))
    ) : (
      <tr>
        <td colSpan={7} className="text-center py-8 text-slate-400">
          Tidak ada data mahasiswa
        </td>
      </tr>
    )}
  </tbody>
      </table>
    </div>
  );
}