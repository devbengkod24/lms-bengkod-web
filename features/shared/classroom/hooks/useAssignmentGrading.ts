import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useDashboardRouteRole } from "@/app/lib/useDashboardRouteRole";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import {
  downloadAssignmentFiles,
  getAssignmentDeadline,
  forceSubmitAssignment,
  listAssignmentStudents,
} from "../services/assignmentGradingService";
import type { AssignmentOverview, AssignmentStudent } from "../types/assignmentGrading";
import { lateAssignmentStudents } from "../utils/assignmentGrading";

const itemsPerPage = 10;

export function useAssignmentGrading() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const userRole = Cookies.get("user_role");
  const role = userRole === "superadmin" ? "admin" : userRole;
  const classroomId = searchParams.get("idClassroom");
  const assignmentId = searchParams.get("idAssignment");
  const deadlineTask = searchParams.get("deadlineTask");
  const user = useDashboardRouteRole();
  const assistant = user === "asisten";
  const [overview, setOverview] = useState<AssignmentOverview>({});
  const [deadline, setDeadline] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  // Display only. The existing force-submit flow still uses deadlineTask.
  useEffect(() => {
    if (!assistant || role !== "assistant" || !classroomId || !assignmentId) return;
    let active = true;
    setDeadline(null);
    getAssignmentDeadline(classroomId, assignmentId)
      .then(value => { if (active) setDeadline(value); })
      .catch(() => { if (active) setDeadline(null); });
    return () => { active = false; };
  }, [assistant, role, classroomId, assignmentId]);

  const [students, setStudents] = useState<AssignmentStudent[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);
  const hasAutoForceSubmitted = useRef(false);

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleDownloadAllFile = async () => {
    setIsDownloading(true);
    try {
      const response = await downloadAssignmentFiles(classroomId, assignmentId, role);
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
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Gagal mendownload file."));
    } finally {
      setIsDownloading(false);
    }
  };

  const fetchDataSubmission = useCallback(async () => {
    setLoading(true);
    setFailed(false);
    try {
      const result = await listAssignmentStudents(classroomId, assignmentId, searchTerm, currentPage, itemsPerPage);
      if (!result) {
        setFailed(true);
        return;
      }
      setOverview(result.overview);
      setStudents(result.students);
      if (result.totalPages) setTotalPages(result.totalPages);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, [classroomId, assignmentId, searchTerm, currentPage]);

  useEffect(() => {
    if (!deadlineTask || hasAutoForceSubmitted.current) return;
    const late = lateAssignmentStudents(students, deadlineTask);
    if (!late.length) return;

    async function submitLateTasks() {
      for (const student of late) {
        try {
          await forceSubmitAssignment(classroomId, assignmentId, student.id, role);
        } catch {
          // Continue processing the remaining submissions.
        }
      }
      hasAutoForceSubmitted.current = true;
      await fetchDataSubmission();
    }
    void submitLateTasks();
  }, [students, deadlineTask, classroomId, assignmentId, role, fetchDataSubmission]);

  useEffect(() => {
    void fetchDataSubmission();
  }, [fetchDataSubmission]);

  const handleDetailClick = (submissionId: number) => {
    router.push(`penilaian/${submissionId}?idClassroom=${classroomId}&idAssignment=${assignmentId}`);
  };

  return {
    assistant, classroomId, assignmentId, overview, deadline, loading, failed, reload: fetchDataSubmission,
    students, itemsPerPage, currentPage, totalPages, setCurrentPage,
    isDownloading, handleSearchChange, handleDownloadAllFile, handleDetailClick,
  };
}
