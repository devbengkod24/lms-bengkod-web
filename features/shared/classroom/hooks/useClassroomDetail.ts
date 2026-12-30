"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { useTabQuery } from "@/features/shared/hooks/useTabQuery";
import { FREE_SECTIONS, premiumSections } from "../components/detail/PremiumTabs";
import { ClassroomData, Assignment } from "@/app/interface/Kelas";
import { requestClassroomDetail, mapClassroomDetail, lectureDetailError, loadLectureAssignments } from "../services/classroomDetailService";
import { UseClassroomOptions } from "../types/classroomDetail";

import Cookies from "js-cookie";
import type ApexCharts from "apexcharts";
import { useClassroomStudents } from "./useClassroomStudents";
import { useClassroomActivities } from "./useClassroomActivities";

const ITEMS_PER_PAGE = 5;

export function useClassroomDetail({ classroomId, role_user, access }: UseClassroomOptions) {
  const [kelas, setKelas] = useState<ClassroomData[]>([]);
  const [tugas, setTugas] = useState<Assignment[]>([]);
  const [assignmentStatus, setAssignmentStatus] = useState<"loading" | "ready" | "error">("loading");
  const [assignmentTotal, setAssignmentTotal] = useState(0);
  const [assignmentAttempt, setAssignmentAttempt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isFreeClass, setIsFreeClass] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [currentPageInfo, setCurrentPageInfo] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const moduleType = useSearchParams().get("penilaian");
  const fromGrading = role_user === "assistant" && (moduleType === "QUIZ" || moduleType === "ASSIGNMENT");
  const sections = isFreeClass ? FREE_SECTIONS : premiumSections(role_user);
  const { activeTab: activeSection, setActiveTab: setActiveSection } = useTabQuery(
    sections.map(section => section.id),
    {
      enabled: !loading && !error && isFreeClass !== null,
      fallback: fromGrading ? "penilaian" : undefined,
      valueOfTab: id => id === "penilaian" ? "penilaian-modul" : id,
    },
  );
  const [isMobile, setIsMobile] = useState(false);
  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 650);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const detailSearch = role_user === "lecture" ? "" : searchTerm;
  const detailPage = role_user === "lecture" ? 1 : currentPage;
  const fetchClassrooms = useCallback(async () => {
    if (!/^\d+$/.test(classroomId)) {
      setError("Kelas tidak ditemukan.");
      setLoading(false);
      return;
    }
    try {
      const { assignments, detail } = requestClassroomDetail(
        classroomId, role_user, detailSearch, detailPage, ITEMS_PER_PAGE,
      );
      const [detailResult, assignmentResult] = await Promise.allSettled([detail, assignments]);
      if (detailResult.status === "rejected") {
        throw detailResult.reason;
      }
      const response = detailResult.value;
      const rawData = response.data?.data ?? response.data;
      const classroom = rawData.classroom ?? rawData;
      setIsFreeClass(classroom?.is_free === true);

      const assignmentResponse = assignmentResult.status === "fulfilled" ? assignmentResult.value : null;

      const transformedData = await mapClassroomDetail(rawData);
      setKelas([transformedData]);
      if (assignmentResponse === null) {
        setError(null);
        return;
      }

      const assignmentRaw = assignmentResponse.data?.data ?? assignmentResponse.data;
      setTugas(Array.isArray(assignmentRaw) ? assignmentRaw : []);
      setTotalPages(assignmentResponse.data?.meta?.pagination?.total_pages ?? 1);
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 403) {
        setError("Anda tidak memiliki akses ke kelas ini.");
      } else if (status === 404) {
        setError("Kelas tidak ditemukan.");
      } else {
        setError(role_user === "lecture" ? lectureDetailError(err) : "Gagal memuat detail kelas.");
      }
    } finally {
      setLoading(false);
    }
  }, [classroomId, role_user, detailSearch, detailPage]);

  useEffect(() => {
    if (role_user !== "lecture" || error || String(kelas[0]?.classroom.id) !== classroomId) return;
    let current = true;
    setAssignmentStatus("loading");
    loadLectureAssignments(classroomId, searchTerm, currentPage, ITEMS_PER_PAGE)
      .then(({ rows, totalPages, total }) => {
        if (!current) return;
        setTugas(rows);
        setAssignmentTotal(total);
        setTotalPages(totalPages);
        setAssignmentStatus("ready");
      })
      .catch(() => {
        if (!current) return;
        setTugas([]);
        setAssignmentTotal(0);
        setTotalPages(0);
        setAssignmentStatus("error");
      });
    return () => { current = false; };
  }, [role_user, classroomId, kelas, error, searchTerm, currentPage, assignmentAttempt]);

  useEffect(() => { fetchClassrooms(); }, [fetchClassrooms, currentPageInfo]);

  useEffect(() => { if (kelas[0]) Cookies.set("current_classroom_id", kelas[0].classroom.id.toString()); }, [kelas]);

  const chartOptions: ApexCharts.ApexOptions = {
    series: [{ name: "Kehadiran", data: kelas.flatMap((k) => k.presences.map((p) => (p.attendance_count !== 0 ? p.attendance_count : null))) }],
    chart: { height: 180, type: "line", zoom: { enabled: false } },
    dataLabels: { enabled: false },
    stroke: { curve: "straight" },
    grid: { row: { colors: ["#f3f3f3", "transparent"], opacity: 0.5 } },
    xaxis: { categories: kelas.flatMap((k) => k.presences.map((p) => `Pertemuan ${p.week}`)) },
  };

  const context = { classroomId, role_user, access, kelas, fetchClassrooms };
  const activities = useClassroomActivities(context);
  const students = useClassroomStudents({ ...context, setSearchTerm });

  const dataInfo = kelas[0]?.class_informations ?? [];
  const filteredDataInfo = dataInfo.filter((info) => info.title.toLowerCase().includes(searchTerm.toLowerCase()));
  const totalPagesInfo = Math.ceil(filteredDataInfo.length / ITEMS_PER_PAGE);
  const currentDataInfo = filteredDataInfo.slice((currentPageInfo - 1) * ITEMS_PER_PAGE, currentPageInfo * ITEMS_PER_PAGE);

  return {
    classroomId, role_user, chartOptions, currentDataInfo, totalPagesInfo,
    assignmentTotal,
    assignmentStatus: role_user === "lecture" ? assignmentStatus : "ready" as const,
    retryAssignments: () => setAssignmentAttempt(value => value + 1),
    kelas, tugas, loading, error, searchTerm, setSearchTerm, currentPage, setCurrentPage,
    currentPageInfo, setCurrentPageInfo, totalPages, activeSection, setActiveSection,
    isMobile, fetchClassrooms, today, isFreeClass,
    ...activities,
    ...students,
  };
}

export type ClassroomDetailModel = ReturnType<typeof useClassroomDetail>;
