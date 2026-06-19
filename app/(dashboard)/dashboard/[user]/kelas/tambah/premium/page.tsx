"use client";
import React, { useEffect, useRef, useState } from "react";
import Input from "@/app/component/general/Input";
import Button from "@/app/component/general/Button";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  SelectLecture,
  SelectPath,
} from "@/app/interface/SelectData";
import {
  getSelectPaths,
  getSelectLecture,
  createClassroomV3,
  putClassroomV3,
} from "@/app/api/kelas";
import { getAllClassroomCategory } from "@/app/api/clasroomCategory";
import { ClassroomCategoryResponse } from "@/app/interface/ClasroomCategory";
import { getAllAssistantData } from "@/app/api/manageUser";
import { getDetailClassroomV3 } from "@/app/api/detailClassroom";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import SkeletonEditPremium from "@/app/component/skleton/SkeletonEditPremium";

const DAYS = [
  { value: 1, label: "Senin" },
  { value: 2, label: "Selasa" },
  { value: 3, label: "Rabu" },
  { value: 4, label: "Kamis" },
  { value: 5, label: "Jumat" },
  { value: 6, label: "Sabtu" },
  { value: 7, label: "Minggu" },
];

// Parse "30%" atau "30" atau number → number
const parsePercent = (val: any): number | undefined => {
  if (val === null || val === undefined) return undefined;
  if (typeof val === "number") return val;
  if (typeof val === "string") {
    const num = parseInt(val.replace("%", "").trim(), 10);
    return isNaN(num) ? undefined : num;
  }
  return undefined;
};

// Normalisasi time string agar cocok dengan <input type="time"> DAN validasi BE "H:i"
// Mendukung: "08:00", "08:00:00", "08:00:00.000", "2024-04-22T08:00:00.000000Z",
//             "08.00" (titik — format BE), "10.20", dll.
// Output: "HH:mm" (5 char) — JANGAN ikut detik, BE tolak dengan 422 kalau ada ":ss".
const normalizeTime = (val: any): string => {
  if (val === null || val === undefined) return "";
  let s = String(val).trim();
  if (!s) return "";
  // Handle ISO datetime: ambil bagian waktu setelah 'T'
  const tIdx = s.indexOf("T");
  if (tIdx !== -1) {
    s = s.substring(tIdx + 1);
  }
  // Strip zona waktu (Z, +07:00, dll)
  s = s.replace(/([zZ]|[+-]\d{2}:?\d{2})$/, "").trim();
  // BE kadang kirim separator titik ("08.00") — konversi ke colon DULU
  // sebelum strip sub-second, supaya regex \.\d+ tidak salah men-strip menit
  s = s.replace(".", ":");
  // Strip sub-second setelah konversi (mis. "08:00:00.000" → "08:00:00")
  s = s.replace(/\.\d+/, "");
  // Ambil hanya HH:mm (abaikan detik — BE validasi pakai "H:i")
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

const TambahKelasPremiumPage = () => {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const userRole = String(params["user"]);
  const editId = searchParams.get("idClassroom");
  const isEdit = !!editId;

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
  const [assistantList, setAssistantList] = useState<AssistantItem[]>([]);
  const [lectureSearch, setLectureSearch] = useState("");
  const [showLectureDropdown, setShowLectureDropdown] = useState(false);
  const lectureRef = useRef<HTMLDivElement>(null);
  const [assistantSearch, setAssistantSearch] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(isEdit);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [paths, lectures, categories, assistants] = await Promise.all([
          getSelectPaths(),
          getSelectLecture(),
          getAllClassroomCategory(),
          getAllAssistantData("", 1, 100),
        ]);
        setSelectPathApi(paths.data);
        setSelectLectureApi(lectures.data);
        setSelectCategoryApi(categories.data);
        setAssistantList(assistants.data || []);
      } catch (error) {
        console.error("Gagal mengambil data:", error);
      }
    };
    fetchAll();
  }, []);

  const fetchDetail = async (id: string) => {
    try {
      const response: any = await getDetailClassroomV3(id);
      // V3 response: { data: { name, path_id, lecture_id, assistants, day, time_start, ... }, meta }
      const data = response.data?.data ?? response.data;
      const classroom = data.classroom ?? data;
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
        assistants: Array.isArray(classroom.assistants)
          ? classroom.assistants.map((a: any) => (typeof a === "number" ? a : a.id)).filter(Boolean)
          : [],
        course_percent: classroom.course_percent ?? 60,
        assignment_percent: classroom.assignment_percent ?? 40,
        total_class_session: classroom.total_class_session ?? undefined,
      });
      // Prefill lecture search text for the UI
      if (classroom.lecture?.name) {
        setLectureSearch(classroom.lecture.name);
      }
    } catch (error) {
      console.error("Gagal mengambil detail kelas:", error);
      toast.error("Gagal memuat data kelas. Silakan coba lagi.");
      router.back();
    } finally {
      setIsFetching(false);
    }
  };

  useEffect(() => {
    if (isEdit && editId) {
      fetchDetail(editId);
    }
  }, []);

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

  const toggleAssistant = (id: number) => {
    setFormData((p) => {
      const exists = p.assistants.includes(id);
      return {
        ...p,
        assistants: exists
          ? p.assistants.filter((a) => a !== id)
          : [...p.assistants, id],
      };
    });
  };

  const filteredLectures = selectLectureApi.filter((l) =>
    l.name.toLowerCase().includes(lectureSearch.toLowerCase())
  );

  const filteredAssistants = assistantList.filter((a) =>
    a.name.toLowerCase().includes(assistantSearch.toLowerCase())
  );

  const getAssistantName = (id: number) =>
    assistantList.find((a) => a.id === id);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Saat edit, BE menolak perubahan start_class (422), jadi field ini
    // tidak wajib diisi di UI dan tidak ikut dikirim. Skip validasinya.
    const requiredFields: (keyof PremiumClassForm)[] = [
      "name",
      "path_id",
      "class_category_id",
      "lecture_id",
      "end_class",
    ];
    if (!isEdit) {
      requiredFields.push("start_class");
    }
    const missing = requiredFields.filter((f) => !formData[f]);
    if (missing.length > 0 || formData.assistants.length === 0) {
      toast.error(
        "Mohon lengkapi semua field wajib (termasuk minimal 1 asisten)"
      );
      return;
    }

    setIsLoading(true);
    try {
      if (isEdit && editId) {
        // BE tidak izinkan ubah is_free & start_class saat edit (422)
        // Hanya field lain (termasuk end_class) yang boleh dikirim
        const {
          is_free: _isFree,
          start_class: _startClass,
          ...editableData
        } = formData;
        await putClassroomV3(editId, editableData as any);
        toast.success("Berhasil update kelas premium");
      } else {
        await createClassroomV3({
          ...formData,
          is_free: false,
        } as any);
        toast.success("Berhasil tambah kelas premium");
      }
      router.push(`/dashboard/${userRole}/kelas`);
    } catch (error: any) {
      const errorData = error?.data?.meta?.error || error?.data?.error;
      if (typeof errorData === "object" && errorData !== null) {
        const errorFields = Object.keys(errorData);
        toast.error(`Field berikut wajib diisi: ${errorFields.join(", ")}`);
      } else if (typeof errorData === "string") {
        toast.error(errorData);
      } else {
        toast.error(isEdit ? "Gagal update kelas. Silakan coba lagi." : "Gagal menambah kelas. Silakan coba lagi.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetching) return <SkeletonEditPremium />;

  return (
    <div className="w-full">
      <div className="mb-6">
        <div className="flex items-center justify-between w-full gap-3">
          <h1 className="text-xl sm:text-2xl font-bold text-[#1E3A8A]">
            {isEdit ? "Edit Kelas Premium" : "Tambah Kelas Premium"}
          </h1>
          <span className="bg-blue-100 text-[#1E3A8A] px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide">
            Premium
          </span>
        </div>
        <p className="text-sm text-gray-500 mt-1">
          Buat kelas premium terstruktur dengan jadwal tetap, dosen pengampu,
          asisten, dan sistem penilaian (tugas, UTS, UAS). Aktif sesuai window
          (tanggal mulai & selesai) yang ditentukan.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-gray-200 rounded-[11px] p-4 sm:p-6 shadow-sm"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 [&>div]:mb-0">
          <Input
            name="name"
            label="Nama Kelas"
            type="text"
            value={formData.name}
            onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
            required
          />

          <Input
            name="time_start"
            label="Jam Mulai"
            type="time"
            value={formData.time_start}
            onChange={(e) => setFormData((p) => ({ ...p, time_start: e.target.value }))}
            required
          />

          <div>
            <label htmlFor="path_id" className="block text-sm font-medium text-gray-700 mb-1">
              Path <span className="text-red-500">*</span>
            </label>
            <select
              id="path_id"
              value={formData.path_id || ""}
              onChange={(e) => setFormData((p) => ({ ...p, path_id: Number(e.target.value) }))}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/50 focus:border-[#1E3A8A]"
              required
            >
              <option value="">-- Pilih Path --</option>
              {selectPathApi.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <Input
            name="time_end"
            label="Jam Selesai"
            type="time"
            value={formData.time_end}
            onChange={(e) => setFormData((p) => ({ ...p, time_end: e.target.value }))}
            required
          />

          <div>
            <label htmlFor="class_category_id" className="block text-sm font-medium text-gray-700 mb-1">
              Kategori Kelas <span className="text-red-500">*</span>
            </label>
            <select
              id="class_category_id"
              value={formData.class_category_id || ""}
              onChange={(e) => setFormData((p) => ({ ...p, class_category_id: Number(e.target.value) }))}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/50 focus:border-[#1E3A8A]"
              required
            >
              <option value="">-- Pilih Kategori --</option>
              {selectCategoryApi.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <Input
            name="start_class"
            label="Start Class (Aktivasi Mulai)"
            type="date"
            value={formData.start_class}
            onChange={(e) => setFormData((p) => ({ ...p, start_class: e.target.value }))}
            required
          />

          <div className="block relative" ref={lectureRef}>
            <label htmlFor="lecture_search" className="block text-sm font-medium text-gray-700 mb-1">
              Dosen Pengampu <span className="text-red-500">*</span>
            </label>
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
              className="block w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none"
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

          <Input
            name="end_class"
            label="End Class (Aktivasi Selesai)"
            type="date"
            value={formData.end_class}
            onChange={(e) => setFormData((p) => ({ ...p, end_class: e.target.value }))}
            required
          />

          <div>
            <label htmlFor="day" className="block text-sm font-medium text-gray-700 mb-1">
              Hari <span className="text-red-500">*</span>
            </label>
            <select
              id="day"
              value={formData.day || ""}
              onChange={(e) => setFormData((p) => ({ ...p, day: Number(e.target.value) }))}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/50 focus:border-[#1E3A8A]"
              required
            >
              {DAYS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          <Input
            name="start_date"
            label="Tanggal Mulai"
            type="date"
            value={formData.start_date}
            onChange={(e) => setFormData((p) => ({ ...p, start_date: e.target.value }))}
            required
          />

          <Input
            name="quota"
            label="Kuota"
            type="number"
            value={formData.quota || ""}
            onChange={(e) => setFormData((p) => ({ ...p, quota: Number(e.target.value) }))}
            required
          />

          <Input
            name="room"
            label="Ruang"
            type="text"
            value={formData.room}
            onChange={(e) => setFormData((p) => ({ ...p, room: e.target.value }))}
            required
          />

          <Input
            name="max_absent"
            label="Max Absen"

            type="number"
            value={formData.max_absent || ""}
            onChange={(e) => setFormData((p) => ({ ...p, max_absent: Number(e.target.value) }))}
          />

          <Input
            name="total_class_session"
            label="Total Sesi Kelas"
            type="number"
            value={formData.total_class_session || ""}
            onChange={(e) => setFormData((p) => ({ ...p, total_class_session: Number(e.target.value) }))}
          />

          <div className="grid grid-cols-3 gap-3">
            <Input
              name="task_percent"
              label="Tugas %"
              type="number"
              value={formData.task_percent || ""}
              onChange={(e) => setFormData((p) => ({ ...p, task_percent: Number(e.target.value) }))}
              required
            />
            <Input
              name="uts_percent"
              label="UTS %"
              type="number"
              value={formData.uts_percent || ""}
              onChange={(e) => setFormData((p) => ({ ...p, uts_percent: Number(e.target.value) }))}
              required
            />
            <Input
              name="uas_percent"
              label="UAS %"
              type="number"
              value={formData.uas_percent || ""}
              onChange={(e) => setFormData((p) => ({ ...p, uas_percent: Number(e.target.value) }))}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              name="course_percent"
              label="Course %"
              type="number"
              value={formData.course_percent || ""}
              onChange={(e) => setFormData((p) => ({ ...p, course_percent: Number(e.target.value) }))}
              required
            />
            <Input
              name="assignment_percent"
              label="Assignment %"
              type="number"
              value={formData.assignment_percent || ""}
              onChange={(e) => setFormData((p) => ({ ...p, assignment_percent: Number(e.target.value) }))}
              required
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Asisten <span className="text-red-500">*</span>
            </label>

            {/* Search input */}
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
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/50 focus:border-[#1E3A8A]"
              />
            </div>

            {/* Selected asisten chips */}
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
                        onClick={() => toggleAssistant(id)}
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

            {/* Search results dropdown */}
            {assistantSearch && filteredAssistants.length > 0 && (
              <div className="mt-2 border border-gray-300 rounded-md bg-white shadow-sm max-h-48 overflow-y-auto">
                {filteredAssistants
                  .filter((a) => !formData.assistants.includes(a.id))
                  .map((a) => (
                    <div
                      key={a.id}
                      className="cursor-pointer p-2 text-sm hover:bg-gray-100 border-b border-gray-100 last:border-0"
                      onClick={() => {
                        toggleAssistant(a.id);
                        setAssistantSearch("");
                      }}
                    >
                      <div className="text-gray-800 font-medium">{a.name}</div>
                      {a.nim && <div className="text-xs text-gray-500">NIM: {a.nim}</div>}
                    </div>
                  ))}
              </div>
            )}
            {assistantSearch && filteredAssistants.length === 0 && (
              <p className="text-xs text-gray-500 mt-2">Asisten tidak ditemukan.</p>
            )}

            {formData.assistants.length === 0 && !assistantSearch && (
              <p className="text-xs text-gray-500 mt-2">
                Ketik nama asisten untuk mencari & memilih.
              </p>
            )}
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="description"
              className="block text-sm font-semibold text-[#1E3A8A] mb-2"
            >
              Deskripsi Kelas
            </label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
              rows={5}
              required
              className="block w-full px-4 py-3 border border-gray-300 rounded-lg text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/50 focus:border-[#1E3A8A] transition-colors resize-y"
              placeholder="Jelaskan secara singkat tentang kelas ini, materi yang akan dipelajari, target peserta, atau informasi penting lainnya..."
            />
            <p className="text-xs text-gray-500 mt-1">
              {formData.description.length} karakter
            </p>
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
          <Button
            text="Batal"
            type="button"
            onClick={() => router.back()}
            className="!bg-gray-200 !text-gray-700 hover:!bg-gray-300 w-full sm:w-auto"
          />
          <Button
            text={isLoading ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Tambah Kelas Premium"}
            type="submit"
            disabled={isLoading}
            className="w-full sm:w-auto"
          />
        </div>
      </form>
      <ToastContainer />
    </div>
  );
};

export default TambahKelasPremiumPage;
