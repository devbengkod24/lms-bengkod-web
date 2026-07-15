"use client";
import React, { useEffect, useState } from "react";
import { SelectPath } from "@/app/interface/SelectData";
import { getSelectPaths, createClassroomV3 } from "@/app/api/kelas";
import { useParams, useRouter } from "next/navigation";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

interface FreeClassForm {
  name: string;
  is_free: true;
  path_id: number | undefined;
  start_class: string;
  end_class: string;
  description: string;
  course_percent: number | undefined;
  assignment_percent: number | undefined;
}

const TambahKelasFreePage = () => {
  const params = useParams();
  const router = useRouter();
  const userRole = String(params["user"]);

  const [formData, setFormData] = useState<FreeClassForm>({
    name: "",
    is_free: true,
    path_id: undefined,
    start_class: "",
    end_class: "",
    description: "",
    course_percent: 100,
    assignment_percent: 0,
  });
  const [selectPathApi, setSelectPathApi] = useState<SelectPath[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchPaths = async () => {
      try {
        const response = await getSelectPaths();
        setSelectPathApi(response.data);
      } catch (error) {
        console.error("Gagal mengambil data path:", error);
      }
    };
    fetchPaths();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.path_id || !formData.start_class || !formData.end_class) {
      toast.error("Mohon lengkapi field wajib");
      return;
    }

    setIsLoading(true);
    try {
      const response = await createClassroomV3({
        ...formData,
        is_free: true,
      } as any);
      const successMessage =
        response?.data?.meta?.message ||
        response?.data?.message ||
        "Berhasil tambah kelas free";
      toast.success(successMessage);
      router.push(`/dashboard/${userRole}/kelas`);
    } catch (error: any) {
      const headerMessage =
        error?.data?.meta?.message ||
        error?.data?.message ||
        error?.response?.data?.meta?.message;
      const errorData = error?.data?.meta?.error || error?.data?.error;
      const fieldMessages: string[] = [];
      if (errorData && typeof errorData === "object" && !Array.isArray(errorData)) {
        for (const [field, messages] of Object.entries(errorData)) {
          if (Array.isArray(messages)) {
            for (const msg of messages) {
              if (msg) fieldMessages.push(`${field}: ${msg}`);
            }
          } else if (typeof messages === "string" && messages) {
            fieldMessages.push(`${field}: ${messages}`);
          }
        }
      }
      const composed = [
        headerMessage,
        ...fieldMessages,
      ]
        .filter(Boolean)
        .join("\n");
      if (composed) {
        toast.error(composed, { autoClose: 6000 });
      } else if (typeof errorData === "string") {
        toast.error(errorData);
      } else {
        toast.error("Gagal menambah kelas. Silakan coba lagi.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit}>
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">

          {/* Header */}
          <div className="flex items-start justify-between mb-5">
            <div>
              <p className="font-medium text-[#1E3A8A] text-base">Tambah Kelas Free</p>
              <p className="text-sm text-gray-400 mt-0.5">
                Buat kelas gratis dengan aktivasi window (tanggal mulai &amp; selesai).
                Cocok untuk pelatihan, workshop, atau event singkat tanpa kurikulum formal.
              </p>
            </div>
            <span className="text-xs px-3 py-1 rounded-full bg-[#EEF2FB] text-[#1E3A8A] border border-blue-200 font-medium whitespace-nowrap">
              Tambah Data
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
              <label className="text-sm font-medium text-gray-700">
                Nama Kelas <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                placeholder="Contoh: Kelas Workshop Web"
                value={formData.name}
                onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                required
                className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#185FA5] transition-all"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700">
                Path <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.path_id || ""}
                onChange={(e) => setFormData((p) => ({ ...p, path_id: Number(e.target.value) }))}
                required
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
          </div>

          <hr className="border-gray-100 mb-5" />

          {/* Section: Periode kelas */}
          <div className="flex items-center gap-2 mb-3">
            <svg xmlns="http://www.w3.org/2000/svg" height="15px" viewBox="0 0 24 24" width="15px" className="fill-gray-400">
               <path d="M0 0h24v24H0V0z" fill="none" />
              <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z" />
            </svg>
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Periode kelas</span>
          </div>
          <div className="grid grid-cols-2 gap-4 mb-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700">
                Aktivasi Mulai <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="start_class"
                value={formData.start_class}
                onChange={(e) => setFormData((p) => ({ ...p, start_class: e.target.value }))}
                required
                className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#185FA5] transition-all"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700">
                Aktivasi Selesai <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="end_class"
                value={formData.end_class}
                onChange={(e) => setFormData((p) => ({ ...p, end_class: e.target.value }))}
                required
                className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#185FA5] transition-all"
              />
            </div>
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
              {isLoading ? "Menyimpan..." : "Tambah Kelas Free"}
            </button>
          </div>
        </div>
      </form>
      <ToastContainer />
    </div>
  );
};

export default TambahKelasFreePage;
