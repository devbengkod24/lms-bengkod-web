"use client";
import React, { useEffect, useRef, useState } from "react";
import { SelectLecture, SelectPath } from "@/app/interface/SelectData";
import {
  getSelectPaths,
  getSelectLecture,
  putClassroomV3,
} from "@/app/api/kelas";
import { getAllClassroomCategory } from "@/app/api/clasroomCategory";
import { ClassroomCategoryResponse } from "@/app/interface/ClasroomCategory";
import { findAssistantData, getAllAssistantData } from "@/app/api/manageUser";
import { getDetailClassroomV3 } from "@/app/api/detailClassroom";
import { useParams, useRouter } from "next/navigation";
import SkeletonEditPremium from "@/app/component/skleton/SkeletonEditPremium";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";

const DAYS = [
  { value: 1, label: "Senin" },
  { value: 2, label: "Selasa" },
  { value: 3, label: "Rabu" },
  { value: 4, label: "Kamis" },
  { value: 5, label: "Jumat" },
  { value: 6, label: "Sabtu" },
  { value: 7, label: "Minggu" },
];

const parsePercent = (val: any): number | undefined => {
  if (val === null || val === undefined) return undefined;
  if (typeof val === "number") return val;
  if (typeof val === "string") {
    const num = parseInt(val.replace("%", "").trim(), 10);
    return isNaN(num) ? undefined : num;
  }
  return undefined;
};

const normalizeTime = (val: any): string => {
  if (val === null || val === undefined) return "";
  let s = String(val).trim();
  if (!s) return "";
  const tIdx = s.indexOf("T");
  if (tIdx !== -1) s = s.substring(tIdx + 1);
  s = s.replace(/([zZ]|[+-]\d{2}:?\d{2})$/, "").trim();
  s = s.replace(".", ":");
  s = s.replace(/\.\d+/, "");
  const match = s.match(/^(\d{1,2}):(\d{2})/);
  if (!match) return "";
  const hh = match[1].padStart(2, "0");
  const mm = match[2];
  return `${hh}:${mm}`;
};

interface AssistantItem {
  id: number;
  name: string;
  nim?: string;
}

interface PremiumClassForm {
  name: string;
  is_free: false;
  path_id: number | undefined;
  class_category_id: number | undefined;
  lecture_id: number | undefined;
  day: number | undefined;
  time_start: string;
  time_end: string;
  room: string;
  quota: number | undefined;
  start_date: string;
  start_class: string;
  end_class: string;
  max_absent: number | undefined;
  task_percent: number | undefined;
  uts_percent: number | undefined;
  uas_percent: number | undefined;
  description: string;
  assistants: number[];
  course_percent: number | undefined;
  assignment_percent: number | undefined;
  total_class_session: number | undefined;
}

const EditKelasPremiumPage = () => {
  const params = useParams();
  const router = useRouter();
  const userRole = String(params["user"]);
  const classroomId = String(params["detail"]);

  const [formData, setFormData] = useState<PremiumClassForm>({
    name: "",
    is_free: false,
    path_id: undefined,
    class_category_id: undefined,
    lecture_id: undefined,
    day: 1,
    time_start: "",
    time_end: "",
    room: "",
    quota: 30,
    start_date: "",
    start_class: "",
    end_class: "",
    max_absent: undefined,
    task_percent: 40,
    uts_percent: 30,
    uas_percent: 30,
    description: "",
    assistants: [],
    course_percent: 60,
    assignment_percent: 40,
    total_class_session: undefined,
  });

  const [selectPathApi, setSelectPathApi] = useState<SelectPath[]>([]);
  const [selectLectureApi, setSelectLectureApi] = useState<SelectLecture[]>([]);
  const [selectCategoryApi, setSelectCategoryApi] = useState<
    ClassroomCategoryResponse[]
  >([]);
  const [lectureSearch, setLectureSearch] = useState("");
  const [showLectureDropdown, setShowLectureDropdown] = useState(false);
  const lectureRef = useRef<HTMLDivElement>(null);
  const [assistantSearch, setAssistantSearch] = useState("");
  const [assistantResults, setAssistantResults] = useState<AssistantItem[]>([]);
  const [assistantLoading, setAssistantLoading] = useState(false);
  const [selectedAssistantItems, setSelectedAssistantItems] = useState<AssistantItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [paths, lectures, categories] = await Promise.all([
          getSelectPaths(),
          getSelectLecture(),
          getAllClassroomCategory(),
        ]);
        setSelectPathApi(paths.data);
        setSelectLectureApi(lectures.data);
        setSelectCategoryApi(categories.data);
      } catch (error) {

      }
    };
    fetchAll();
  }, []);

  const fetchDetail = async (id: string) => {
    try {
      const response: any = await getDetailClassroomV3(id);
      const data = response.data?.data ?? response.data;
      const classroom = data.classroom ?? data;
      const rawAssistants: any[] = Array.isArray(classroom.assistants) ? classroom.assistants : [];
      const assistantIds: number[] = rawAssistants
        .map((a: any) => (typeof a === "number" ? a : a.id))
        .filter((x: any) => x !== undefined && x !== null);
      setFormData({
        name: classroom.name || "",
        is_free: false,
        path_id: classroom.path_id ?? undefined,
        class_category_id: classroom.class_category_id ?? undefined,
        lecture_id: classroom.lecture_id ?? undefined,
        day: classroom.day ?? 1,
        time_start: normalizeTime(classroom.time_start),
        time_end: normalizeTime(classroom.time_end),
        room: classroom.room || "",
        quota: classroom.quota ?? 30,
        start_date: classroom.start_date || "",
        start_class: classroom.start_class || "",
        end_class: classroom.end_class || "",
        max_absent: classroom.max_absent ?? undefined,
        task_percent: parsePercent(classroom.task_percent),
        uts_percent: parsePercent(classroom.uts_percent),
        uas_percent: parsePercent(classroom.uas_percent),
        description: classroom.description || "",
        assistants: assistantIds,
        course_percent: classroom.course_percent ?? 60,
        assignment_percent: classroom.assignment_percent ?? 40,
        total_class_session: classroom.total_class_session ?? undefined,
      });
      if (classroom.lecture?.name) {
        setLectureSearch(classroom.lecture.name);
      }
      // Resolve nama asisten existing untuk chip (skip kalau BE kirim object lengkap).
      const isIdsOnly =
        rawAssistants.length > 0 && typeof rawAssistants[0] !== "object";
      if (isIdsOnly) {
        try {
          const fetched = await Promise.all(
            assistantIds.map(async (aid) => {
              try {
                const r = await findAssistantData(String(aid));
                const d: any = r?.data?.data ?? r?.data ?? r;
                if (!d) return null;
                return { id: Number(d.id ?? aid), name: d.name ?? "", nim: d.nim } as AssistantItem;
              } catch {
                return null;
              }
            })
          );
          setSelectedAssistantItems(fetched.filter((x): x is AssistantItem => !!x));
        } catch {
          
        }
      } else {
        const mapped: AssistantItem[] = rawAssistants
          .filter((a: any) => a && typeof a === "object")
          .map((a: any) => ({ id: Number(a.id), name: a.name ?? "", nim: a.nim }));
        setSelectedAssistantItems(mapped);
      }
    } catch (error: any) {

      toast.error(getApiErrorMessage(error, "Gagal memuat data kelas. Silakan coba lagi."), { autoClose: 6000 });
      router.back();
    } finally {
      setIsFetching(false);
    }
  };

  useEffect(() => {
    if (classroomId) {
      fetchDetail(classroomId);
    }
  }, [classroomId]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        lectureRef.current &&
        !lectureRef.current.contains(event.target as Node)
      ) {
        setShowLectureDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ponytail: skipped until pagination is needed — use API as source of truth so all DB rows are searchable
  useEffect(() => {
    const term = assistantSearch.trim();
    if (term.length < 2) {
      setAssistantResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setAssistantLoading(true);
      try {
        const res = await getAllAssistantData(term, 1, 100);
        const data = res.data;
        const list: AssistantItem[] = Array.isArray(data) ? data : data?.data || [];
        setAssistantResults(list);
      } catch {
        setAssistantResults([]);
      } finally {
        setAssistantLoading(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [assistantSearch]);

  const toggleAssistant = (a: AssistantItem) => {
    setFormData((p) => {
      const exists = p.assistants.includes(a.id);
      return {
        ...p,
        assistants: exists
          ? p.assistants.filter((id) => id !== a.id)
          : [...p.assistants, a.id],
      };
    });
    setSelectedAssistantItems((prev) =>
      prev.some((x) => x.id === a.id) ? prev : [...prev, a]
    );
  };

  const filteredLectures = selectLectureApi.filter((l) =>
    l.name.toLowerCase().includes(lectureSearch.toLowerCase())
  );

  const getAssistantName = (id: number) =>
    selectedAssistantItems.find((a) => a.id === id);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const requiredFields: (keyof PremiumClassForm)[] = [
      "name",
      "path_id",
      "class_category_id",
      "lecture_id",
      "end_class",
    ];
    const missing = requiredFields.filter((f) => !formData[f]);
    if (missing.length > 0 || formData.assistants.length === 0) {
      toast.error(
        "Mohon lengkapi semua field wajib (termasuk minimal 1 asisten)"
      );
      return;
    }

    setIsLoading(true);
    try {
      const { is_free: _isFree, start_class: _startClass, ...editableData } = formData;
      const response = await putClassroomV3(classroomId, editableData as any);
      toast.success(getApiSuccessMessage(response, "Berhasil update kelas premium"));
      router.push(`/dashboard/${userRole}/kelas`);
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Gagal update kelas. Silakan coba lagi."));
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetching) return <SkeletonEditPremium />;

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit}>
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">

          {/* Header */}
          <div className="flex items-start justify-between mb-5">
            <div>
              <p className="font-medium text-[#1E3A8A] text-base">Edit Kelas Premium</p>
              <p className="text-sm text-gray-400 mt-0.5">
                Ubah data kelas premium terstruktur dengan jadwal tetap, dosen pengampu,
                asisten, dan sistem penilaian (tugas, UTS, UAS).
              </p>
            </div>
            <span className="text-xs px-3 py-1 rounded-full bg-[#EEF2FB] text-[#1E3A8A] border border-blue-200 font-medium whitespace-nowrap">
              Edit Data
            </span>
          </div>

          {/* Section: Informasi */}
          <div className="flex items-center gap-2 mb-3">
            <svg xmlns="http://www.w3.org/2000/svg" height="15px" viewBox="0 0 24 24" width="15px" className="fill-gray-400">
              <path d="M0 0h24v24H0V0z" fill="none" />
              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
            </svg>
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Informasi</span>
          </div>
          <div className="grid grid-cols-2 gap-4 mb-5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="name" className="text-sm font-medium text-gray-700">
                Nama Kelas <span className="text-red-500">*</span>
              </label>
              <input
                id="name"
                type="text"
                name="name"
                placeholder="Contoh: Pemrograman Web Lanjut"
                value={formData.name}
                onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                required
                aria-label="Nama Kelas"
                className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#185FA5] transition-all"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="path_id" className="text-sm font-medium text-gray-700">
                Path <span className="text-red-500">*</span>
              </label>
              <select
                id="path_id"
                value={formData.path_id || ""}
                onChange={(e) => setFormData((p) => ({ ...p, path_id: Number(e.target.value) }))}
                required
                aria-label="Path"
                className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#185FA5] transition-all"
              >
                <option value="">-- Pilih Path --</option>
                {selectPathApi.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="class_category_id" className="text-sm font-medium text-gray-700">
                Kategori Kelas <span className="text-red-500">*</span>
              </label>
              <select
                id="class_category_id"
                value={formData.class_category_id || ""}
                onChange={(e) => setFormData((p) => ({ ...p, class_category_id: Number(e.target.value) }))}
                required
                aria-label="Kategori Kelas"
                className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#185FA5] transition-all"
              >
                <option value="">-- Pilih Kategori --</option>
                {selectCategoryApi.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="lecture_search" className="text-sm font-medium text-gray-700">
                Dosen Pengampu <span className="text-red-500">*</span>
              </label>
              <div className="relative" ref={lectureRef}>
                <input
                  id="lecture_search"
                  type="text"
                  value={lectureSearch}
                  onChange={(e) => {
                    setLectureSearch(e.target.value);
                    setShowLectureDropdown(true);
                  }}
                  onFocus={() => setShowLectureDropdown(true)}
                  placeholder="Cari dosen..."
                  aria-label="Dosen Pengampu"
                  className="px-3 py-2 text-sm border border-gray-200 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#185FA5] transition-all"
                />
                {showLectureDropdown && lectureSearch && filteredLectures.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-48 overflow-y-auto">
                    {filteredLectures.map((l) => (
                      <div
                        key={l.id}
                        className="cursor-pointer p-2 text-sm hover:bg-gray-100"
                        onClick={() => {
                          setFormData((p) => ({ ...p, lecture_id: l.id }));
                          setLectureSearch(l.name);
                          setShowLectureDropdown(false);
                        }}
                      >
                        {l.name}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <hr className="border-gray-100 mb-5" />

          {/* Section: Jadwal */}
          <div className="flex items-center gap-2 mb-3">
            <svg xmlns="http://www.w3.org/2000/svg" height="15px" viewBox="0 0 24 24" width="15px" className="fill-gray-400">
              <path d="M0 0h24v24H0V0z" fill="none" />
              <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z" />
            </svg>
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Jadwal</span>
          </div>
          <div className="grid grid-cols-2 gap-4 mb-5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="day" className="text-sm font-medium text-gray-700">
                Hari <span className="text-red-500">*</span>
              </label>
              <select
                id="day"
                value={formData.day || ""}
                onChange={(e) => setFormData((p) => ({ ...p, day: Number(e.target.value) }))}
                required
                aria-label="Hari"
                className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#185FA5] transition-all"
              >
                {DAYS.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="time_start" className="text-sm font-medium text-gray-700">
                Jam Mulai <span className="text-red-500">*</span>
              </label>
              <input
                id="time_start"
                type="time"
                name="time_start"
                value={formData.time_start}
                onChange={(e) => setFormData((p) => ({ ...p, time_start: e.target.value }))}
                required
                aria-label="Jam Mulai"
                className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#185FA5] transition-all"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="room" className="text-sm font-medium text-gray-700">
                Ruang <span className="text-red-500">*</span>
              </label>
              <input
                id="room"
                type="text"
                name="room"
                placeholder="Contoh: H.7.2"
                value={formData.room}
                onChange={(e) => setFormData((p) => ({ ...p, room: e.target.value }))}
                required
                aria-label="Ruang"
                className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#185FA5] transition-all"
              />
            </div>
                        <div className="flex flex-col gap-1.5">
              <label htmlFor="time_end" className="text-sm font-medium text-gray-700">
                Jam Selesai <span className="text-red-500">*</span>
              </label>
              <input
                id="time_end"
                type="time"
                name="time_end"
                value={formData.time_end}
                onChange={(e) => setFormData((p) => ({ ...p, time_end: e.target.value }))}
                required
                aria-label="Jam Selesai"
                className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#185FA5] transition-all"
              />
            </div>
          </div>

          <hr className="border-gray-100 mb-5" />

          {/* Section: Periode & Kuota */}
          <div className="flex items-center gap-2 mb-3">
            <svg xmlns="http://www.w3.org/2000/svg" height="15px" viewBox="0 0 24 24" width="15px" className="fill-gray-400">
              <path d="M0 0h24v24H0V0z" fill="none" />
              <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z" />
            </svg>
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Periode &amp; Kuota</span>
          </div>
          <div className="grid grid-cols-2 gap-4 mb-5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="start_class" className="text-sm font-medium text-gray-700">Aktivasi Mulai</label>
              <input
                id="start_class"
                type="date"
                name="start_class"
                value={formData.start_class}
                disabled
                aria-label="Aktivasi Mulai"
                className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="end_class" className="text-sm font-medium text-gray-700">
                Aktivasi Selesai <span className="text-red-500">*</span>
              </label>
              <input
                id="end_class"
                type="date"
                name="end_class"
                value={formData.end_class}
                onChange={(e) => setFormData((p) => ({ ...p, end_class: e.target.value }))}
                required
                aria-label="Aktivasi Selesai"
                className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#185FA5] transition-all"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="start_date" className="text-sm font-medium text-gray-700">
                Tanggal Mulai <span className="text-red-500">*</span>
              </label>
              <input
                id="start_date"
                type="date"
                name="start_date"
                value={formData.start_date}
                onChange={(e) => setFormData((p) => ({ ...p, start_date: e.target.value }))}
                required
                aria-label="Tanggal Mulai"
                className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#185FA5] transition-all"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="quota" className="text-sm font-medium text-gray-700">
                Kuota <span className="text-red-500">*</span>
              </label>
              <input
                id="quota"
                type="number"
                name="quota"
                placeholder="30"
                value={formData.quota || ""}
                onChange={(e) => setFormData((p) => ({ ...p, quota: Number(e.target.value) }))}
                required
                aria-label="Kuota"
                className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#185FA5] transition-all"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="max_absent" className="text-sm font-medium text-gray-700">
                Maksimal Absen
              </label>
              <input
                id="max_absent"
                type="number"
                name="max_absent"
                placeholder="3"
                value={formData.max_absent || ""}
                onChange={(e) => setFormData((p) => ({ ...p, max_absent: Number(e.target.value) }))}
                aria-label="Maksimal Absen"
                className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#185FA5] transition-all"
              />
            </div>
          </div>

          <hr className="border-gray-100 mb-5" />

          {/* Section: Penilaian */}
          {(() => {
            const finalGradeSum = (formData.course_percent || 0) + (formData.assignment_percent || 0);
            const classAssignmentSum = (formData.task_percent || 0) + (formData.uts_percent || 0) + (formData.uas_percent || 0);

            return (
              <>
                <div className="flex items-center gap-2 mb-3">
                  <svg xmlns="http://www.w3.org/2000/svg" height="15px" viewBox="0 0 24 24" width="15px" className="fill-gray-400">
                    <path d="M0 0h24v24H0V0z" fill="none" />
                    <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                  </svg>
                  <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Konfigurasi Penilaian & Bobot</span>
                </div>

                <div className="flex flex-col gap-4 mb-5">
                  {/* Kelompok 1: Bobot Penilaian Akhir (Kursus vs Assignment) */}
                  <div className="p-4 rounded-xl border border-gray-200 bg-gray-50/50 space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div>
                        <h4 className="text-sm font-semibold text-[#1E3A8A]">1. Bobot Penilaian Akhir (Final Grade Weight)</h4>
                        <p className="text-xs text-gray-500 mt-0.5">
                          Perbandingan bobot antara Nilai Kursus LMS (Materi/Quiz) dan Nilai Akumulasi Kelas (Tugas + UTS + UAS).
                        </p>
                      </div>
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                        finalGradeSum === 100 
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                          : "bg-amber-50 text-amber-700 border-amber-200"
                      }`}>
                        Total: {finalGradeSum}% {finalGradeSum === 100 ? "✓" : "(Harus 100%)"}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div className="flex flex-col gap-1.5 bg-white p-3 rounded-lg border border-gray-200">
                        <label htmlFor="course_percent" className="text-sm font-medium text-gray-700">
                          Course / Kursus LMS (%) <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="course_percent"
                          type="number"
                          name="course_percent"
                          placeholder="60"
                          value={formData.course_percent || ""}
                          onChange={(e) => setFormData((p) => ({ ...p, course_percent: Number(e.target.value) }))}
                          required
                          aria-label="Course"
                          className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#185FA5] transition-all"
                        />
                        <span className="text-[11px] text-gray-400">Kontribusi nilai aktivitas materi & quiz LMS</span>
                      </div>

                      <div className="flex flex-col gap-1.5 bg-white p-3 rounded-lg border border-gray-200">
                        <label htmlFor="assignment_percent" className="text-sm font-medium text-gray-700">
                          Assignment / Nilai Kelas (%) <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="assignment_percent"
                          type="number"
                          name="assignment_percent"
                          placeholder="40"
                          value={formData.assignment_percent || ""}
                          onChange={(e) => setFormData((p) => ({ ...p, assignment_percent: Number(e.target.value) }))}
                          required
                          aria-label="Assignment"
                          className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#185FA5] transition-all"
                        />
                        <span className="text-[11px] text-gray-400">Kontribusi nilai akumulasi Tugas + UTS + UAS</span>
                      </div>
                    </div>
                  </div>

                  {/* Kelompok 2: Komponen Tugas Kelas (Tugas, UTS, UAS) */}
                  <div className="p-4 rounded-xl border border-gray-200 bg-gray-50/50 space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div>
                        <h4 className="text-sm font-semibold text-[#1E3A8A]">2. Rincian Komponen Tugas Kelas (Assignment Components)</h4>
                        <p className="text-xs text-gray-500 mt-0.5">
                          Perbandingan bobot komponen di dalam nilai tugas kelas (Assignment).
                        </p>
                      </div>
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                        classAssignmentSum === 100 
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                          : "bg-amber-50 text-amber-700 border-amber-200"
                      }`}>
                        Total: {classAssignmentSum}% {classAssignmentSum === 100 ? "✓" : "(Harus 100%)"}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                      <div className="flex flex-col gap-1.5 bg-white p-3 rounded-lg border border-gray-200">
                        <label htmlFor="task_percent" className="text-sm font-medium text-gray-700">
                          Tugas Harian (%) <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="task_percent"
                          type="number"
                          name="task_percent"
                          placeholder="40"
                          value={formData.task_percent || ""}
                          onChange={(e) => setFormData((p) => ({ ...p, task_percent: Number(e.target.value) }))}
                          required
                          aria-label="Tugas"
                          className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#185FA5] transition-all"
                        />
                        <span className="text-[11px] text-gray-400">Persentase dari total tugas kelas</span>
                      </div>

                      <div className="flex flex-col gap-1.5 bg-white p-3 rounded-lg border border-gray-200">
                        <label htmlFor="uts_percent" className="text-sm font-medium text-gray-700">
                          UTS (%) <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="uts_percent"
                          type="number"
                          name="uts_percent"
                          placeholder="30"
                          value={formData.uts_percent || ""}
                          onChange={(e) => setFormData((p) => ({ ...p, uts_percent: Number(e.target.value) }))}
                          required
                          aria-label="UTS"
                          className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#185FA5] transition-all"
                        />
                        <span className="text-[11px] text-gray-400">Ujian Tengah Semester</span>
                      </div>

                      <div className="flex flex-col gap-1.5 bg-white p-3 rounded-lg border border-gray-200">
                        <label htmlFor="uas_percent" className="text-sm font-medium text-gray-700">
                          UAS (%) <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="uas_percent"
                          type="number"
                          name="uas_percent"
                          placeholder="30"
                          value={formData.uas_percent || ""}
                          onChange={(e) => setFormData((p) => ({ ...p, uas_percent: Number(e.target.value) }))}
                          required
                          aria-label="UAS"
                          className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#185FA5] transition-all"
                        />
                        <span className="text-[11px] text-gray-400">Ujian Akhir Semester</span>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            );
          })()}

          <hr className="border-gray-100 mb-5" />

          {/* Section: Asisten */}
          <div className="flex items-center gap-2 mb-3">
            <svg xmlns="http://www.w3.org/2000/svg" height="15px" viewBox="0 0 24 24" width="15px" className="fill-gray-400">
              <path d="M0 0h24v24H0V0z" fill="none" />
              <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
            </svg>
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Asisten</span>
          </div>
          <div className="flex flex-col gap-1.5 mb-5">
            <label htmlFor="assistant_search" className="text-sm font-medium text-gray-700">
              Pilih Asisten <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 0 24 24" width="16px" fill="currentColor" className="text-gray-400">
                  <path d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 1 0-.7.7l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0A4.5 4.5 0 1 1 14 9.5 4.5 4.5 0 0 1 9.5 14z" />
                </svg>
              </div>
              <input
                id="assistant_search"
                type="text"
                value={assistantSearch}
                onChange={(e) => setAssistantSearch(e.target.value)}
                placeholder="Cari asisten berdasarkan nama..."
                aria-label="Cari asisten"
                className="block w-full pl-10 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#185FA5] transition-all"
              />
            </div>

            {formData.assistants.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.assistants.map((id) => {
                  const a = getAssistantName(id);
                  if (!a) return null;
                  return (
                    <span
                      key={id}
                      className="inline-flex items-center gap-1 bg-blue-50 text-[#1E3A8A] px-2.5 py-1 rounded-full text-xs font-medium border border-blue-200"
                    >
                      {a.name}
                      {a.nim && <span className="text-blue-400">({a.nim})</span>}
                      <button
                        type="button"
                        onClick={() => toggleAssistant(a)}
                        className="ml-0.5 text-blue-500 hover:text-red-500 transition-colors"
                        aria-label={`Hapus ${a.name}`}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" height="12px" viewBox="0 0 24 24" width="12px" fill="currentColor">
                          <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
                        </svg>
                      </button>
                    </span>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setFormData((p) => ({ ...p, assistants: [] }))}
                  className="text-xs text-gray-500 hover:text-red-500 underline self-center"
                >
                  Hapus semua
                </button>
              </div>
            )}

            {assistantSearch.trim().length >= 2 && (
              <div className="mt-2 border border-gray-300 rounded-md bg-white shadow-sm max-h-48 overflow-y-auto">
                {assistantLoading && (
                  <div className="p-2 text-xs text-gray-500">Mencari...</div>
                )}
                {!assistantLoading && assistantResults.length === 0 && (
                  <div className="p-2 text-xs text-gray-500">Asisten tidak ditemukan.</div>
                )}
                {!assistantLoading &&
                  assistantResults
                    .filter((a) => !formData.assistants.includes(a.id))
                    .map((a) => (
                      <div
                        key={a.id}
                        className="cursor-pointer p-2 text-sm hover:bg-gray-100 border-b border-gray-100 last:border-0"
                        onClick={() => {
                          toggleAssistant(a);
                          setAssistantSearch("");
                        }}
                      >
                        <div className="text-gray-800 font-medium">{a.name}</div>
                        {a.nim && <div className="text-xs text-gray-500">NIM: {a.nim}</div>}
                      </div>
                    ))}
              </div>
            )}

            {assistantSearch.trim().length < 2 && (
              <p className="text-xs text-gray-500 mt-2">
                Ketik minimal 2 karakter untuk mencari asisten.
              </p>
            )}
          </div>

          <hr className="border-gray-100 mb-5" />

          {/* Section: Deskripsi */}
          <div className="flex items-center gap-2 mb-3">
            <svg xmlns="http://www.w3.org/2000/svg" height="15px" viewBox="0 0 24 24" width="15px" className="fill-gray-400">
              <path d="M0 0h24v24H0V0z" fill="none" />
              <path d="M3 5h18v2H3V5zm0 4h18v2H3V9zm0 4h12v2H3v-2zm0 4h18v2H3v-2z" />
            </svg>
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Deskripsi</span>
          </div>
          <div className="flex flex-col gap-1.5 mb-5">
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
              rows={5}
              required
              aria-label="Deskripsi Kelas"
              className="px-3 py-2 text-sm border border-gray-200 rounded-lg text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#185FA5] transition-all resize-y"
              placeholder="Jelaskan secara singkat tentang kelas ini, materi yang akan dipelajari, target peserta, atau informasi penting lainnya..."
            />
            <p className="text-xs text-gray-500">{formData.description.length} karakter</p>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 transition-all text-gray-600"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-5 py-2 text-sm font-medium bg-[#1E3A8A] text-white rounded-lg hover:bg-blue-800 transition-all flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 0 24 24" width="16px" className="fill-white">
                <path d="M0 0h24v24H0V0z" fill="none" />
                <path d="M15 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm-9-2V7H4v3H1v2h3v3h2v-3h3v-2H6zm9 4c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
              </svg>
              {isLoading ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </div>
        </div>
      </form>
      <ToastContainer />
    </div>
  );
};

export default EditKelasPremiumPage;