"use client";

import { useSearchParams, useRouter } from "next/navigation";
import React, { useCallback, useEffect, useRef, useState } from "react";
import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";
import Cookies from "js-cookie";

import { SubmissionResponse } from "@/app/interface/Submission";

import {
  getSubmissionsAssistant,
  postChangeStatusTask,
  postForceSubmit,
} from "@/app/api/penugasan";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import Pagination from "@/features/shared/components/PaginationCustom";
import { getRolePath } from "@/app/lib/getRolePath";
import Button from "@/features/shared/components/Button";
import { createRequestDownload } from "@/app/api/request";

export default function PenilaianTugas() {
  const searchParams = useSearchParams();
  const router = useRouter();
  let role_user = Cookies.get("user_role");

  if (role_user == "superadmin") {
    role_user = "admin";
  }
  const IdClassroom = searchParams.get("idClassroom");
  const IdAssignment = searchParams.get("idAssignment");
  const deadlineTask = searchParams.get("deadlineTask");

  const [submission, setSubmission] = useState<SubmissionResponse | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);
  const [submissionSummary, setSubmissionSummary] = useState<any>(null);
  const itemsPerPage = 10;

  const [statuses, setStatuses] = useState<{ [key: number]: number }>({});

  const handleStatusChange = (id: number, status: number) => {
    setStatuses((prev) => ({
      ...prev,
      [id]: status,
    }));
  };

  useEffect(() => {
    if (!submission) return;
    submission.data.forEach((item: any) => {
      setStatuses((prev) => ({
        ...prev,
        [item.id]: Number(item.status),
      }));
    });
  }, [submission]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleDownloadAllFile = async () => {
    setIsDownloading(true);
    try {
      const response = await createRequestDownload(
        `/api/v1/${role_user}/classrooms/${IdClassroom}/assignments/${IdAssignment}/tasks/download-zip`
      );
      const blob = new Blob([response.data], { type: "application/zip" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "all-files.zip";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      toast.success(getApiSuccessMessage(response, "Semua file berhasil didownload!"));
    } catch (error: any) {
      
      toast.error(getApiErrorMessage(error, "Gagal mendownload file."));
    } finally {
      setIsDownloading(false);
    }
  };

  const fetchDataSubmission = useCallback(async () => {
    try {
      const response: any = await getSubmissionsAssistant(
        IdClassroom,
        IdAssignment,
        searchTerm,
        currentPage,
        itemsPerPage
      );

      if (response) {
        // V3 API returns { data: { students: [...], submission_summary: {...} }, meta: {...} }
        const students = Array.isArray(response.data?.students)
          ? response.data.students
          : Array.isArray(response.data?.data?.students)
          ? response.data.data.students
          : [];
        setSubmission({ data: students } as any);

        // Set submission summary
        const summary = response.data?.submission_summary ?? response.data?.data?.submission_summary ?? null;
        setSubmissionSummary(summary);

        const meta = response.data?.meta ?? response.meta;
        if (meta?.pagination?.total_pages) {
          setTotalPages(meta.pagination.total_pages);
        }
      }
    } catch (error) {
      
    }
  }, [searchTerm, currentPage, itemsPerPage]);

  const hasAutoForceSubmitted = useRef(false);

  const filterLateAndNullTaskSubmissions = (submissions: any[]) => {
    const deadlineDate = new Date(deadlineTask);
    const now = new Date();
    return submissions.filter((submission) => {
      const isTaskIdNull = submission.task_id === null;
      const isSubmitDateNull = submission.submit_date === null;
      const isAfterDeadline = now > deadlineDate;
      return isTaskIdNull && isSubmitDateNull && isAfterDeadline;
    });
  };

  useEffect(() => {
    const autoForceSubmitLateTasks = async () => {
      if (!submission?.data || !deadlineTask || hasAutoForceSubmitted.current) return;
      const lateAndNullTaskSubmissions = filterLateAndNullTaskSubmissions(submission.data);
      if (lateAndNullTaskSubmissions.length === 0) return;
      for (const lateSubmission of lateAndNullTaskSubmissions) {
        try {
          await postForceSubmit(
            IdClassroom,
            IdAssignment,
            lateSubmission.id,
            getRolePath(role_user)
          );
        } catch (error) {
          
        }
      }
      hasAutoForceSubmitted.current = true;
      fetchDataSubmission();
    };
    autoForceSubmitLateTasks();
  }, [submission, deadlineTask, IdClassroom, IdAssignment, fetchDataSubmission]);

  useEffect(() => {
    fetchDataSubmission();
  }, [currentPage, IdClassroom, IdAssignment, searchTerm]);

  const handleDetailClick = (submissionId: number) => {
    router.push(`penilaian/${submissionId}?idClassroom=${IdClassroom}&idAssignment=${IdAssignment}`);
  };

  const getStatusBadge = (status: string | undefined | null) => {
    if (!status || status === "NOT_SUBMITTED") {
      return <span className="text-gray-400">-</span>;
    }
    if (status === "PENDING_GRADING") {
      return (
        <span className="px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
          Perlu Dinilai
        </span>
      );
    }
    if (status === "GRADED") {
      return (
        <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
          Selesai
        </span>
      );
    }
    if (status === "SUBMITTED") {
      return (
        <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
          Submitted
        </span>
      );
    }
    return <span className="text-gray-400">-</span>;
  };

  return (
    <div className="overflow-auto">
      <label className="sr-only">Search</label>
      <div className="flex justify-between my-4">
        <div className="md:relative ml-2 mb-2">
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
              />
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

        <div className="flex items-center">
          <Button
            text="Download Semua File"
            onClick={handleDownloadAllFile}
            className="py-2"
            disabled={isDownloading}
          />
          {isDownloading && (
            <div className="flex items-center ml-4">
              <div className="h-4 w-4 bg-blue-600 rounded-full animate-bounce mr-1"></div>
              <div className="h-4 w-4 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.2s] mr-1"></div>
              <div className="h-4 w-4 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.4s]"></div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-[12px] shadow-sm border border-gray-200 overflow-x-auto">
        <table className="w-full text-sm text-left rtl:text-right text-neutral3">
          <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
            <tr>
              <th scope="col" className="px-6 py-4 font-semibold">No</th>
              <th scope="col" className="px-6 py-4 font-semibold">Nama Mahasiswa</th>
              <th scope="col" className="px-6 py-4 font-semibold">Status</th>
              <th scope="col" className="px-6 py-4 font-semibold">Tanggal Submit</th>
              <th scope="col" className="px-6 py-4 font-semibold">Nilai</th>
              <th scope="col" className="px-6 py-4 font-semibold">Aksi</th>
            </tr>
          </thead>
        <tbody>
          {submission?.data && submission.data.length > 0 ? (
            submission.data.map((sub: any, index: number) => (
              <tr key={sub.student_id} className="bg-white border-b hover:bg-gray-50">
                <td className="px-6 py-4 text-neutral2">
                  {(currentPage - 1) * itemsPerPage + index + 1}
                </td>
                <td className="px-6 py-4">
                  <div className="font-medium text-neutral1">{sub.student_name || "-"}</div>
                </td>
                <td className="px-6 py-4">
                  {getStatusBadge(sub.status)}
                </td>
                <td className="px-6 py-4 text-neutral2">
                  {(sub.updated_at || sub.submitted_at)
                    ? new Date(sub.updated_at || sub.submitted_at).toLocaleString("id-ID", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "-"}
                </td>
                <td className="px-6 py-4">
                  {sub.total_score != null ? (
                    <span className="font-semibold text-neutral1">
                      {Number(sub.total_score)} / 100
                    </span>
                  ) : (
                    <span className="text-gray-400">-</span>
                  )}
                </td>
                <td className="px-6 py-4">
                  {sub.id ? (
                    <button
                      onClick={() => handleDetailClick(sub.id)}
                      className="px-3 py-1.5 bg-primary1 text-white rounded-md text-sm hover:bg-primary2 transition-all"
                    >
                      Detail
                    </button>
                  ) : (
                    <span className="text-gray-400 text-sm">-</span>
                  )}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={6} className="text-center py-8 text-neutral3">
                Belum ada data mahasiswa
              </td>
            </tr>
          )}
        </tbody>
      </table>
      </div>

      <Pagination
        totalPages={totalPages}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
      />
      <ToastContainer />
    </div>
  );
}