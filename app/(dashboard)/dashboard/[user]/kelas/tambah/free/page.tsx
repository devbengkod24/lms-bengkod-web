"use client";
import React, { useEffect, useState } from "react";
import Input from "@/app/component/general/Input";
import Button from "@/app/component/general/Button";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { SelectPath } from "@/app/interface/SelectData";
import { getSelectPaths } from "@/app/api/kelas";
import { createClassroomV3, putClassroomV3 } from "@/app/api/kelas";
import { getDetailClassroomV3 } from "@/app/api/detailClassroom";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import SkeletonEditFree from "@/app/component/skleton/SkeletonEditFree";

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
  const searchParams = useSearchParams();
  const userRole = String(params["user"]);
  const editId = searchParams.get("idClassroom");
  const isEdit = !!editId;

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
  const [isFetching, setIsFetching] = useState(isEdit);

  const fetchPaths = async () => {
    try {
      const response = await getSelectPaths();
      setSelectPathApi(response.data);
    } catch (error) {
      console.error("Gagal mengambil data path:", error);
    }
  };

  const fetchDetail = async (id: string) => {
    try {
      const response: any = await getDetailClassroomV3(id);
      // Response shape: { data: { name, path_id, start_class, end_class, description, course_percent, assignment_percent, ... } }
      const data = response.data?.data ?? response.data;
      setFormData({
        name: data.name || "",
        is_free: true,
        path_id: data.path_id ?? undefined,
        start_class: data.start_class || "",
        end_class: data.end_class || "",
        description: data.description || "",
        course_percent: data.course_percent ?? 100,
        assignment_percent: data.assignment_percent ?? 0,
      });
    } catch (error) {
      console.error("Gagal mengambil detail kelas:", error);
      toast.error("Gagal memuat data kelas. Silakan coba lagi.");
      router.back();
    } finally {
      setIsFetching(false);
    }
  };

  useEffect(() => {
    fetchPaths();
    if (isEdit && editId) {
      fetchDetail(editId);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.path_id || !formData.start_class || !formData.end_class) {
      toast.error("Mohon lengkapi field wajib");
      return;
    }

    setIsLoading(true);
    try {
      if (isEdit && editId) {
        // BE tidak izinkan ubah is_free & start_class saat edit (422)
        // Hanya field lain yang boleh dikirim
        const { is_free: _isFree, start_class: _startClass, ...editableData } = formData;
        await putClassroomV3(editId, editableData as any);
        toast.success("Berhasil update kelas free");
      } else {
        await createClassroomV3({
          ...formData,
          is_free: true,
        } as any);
        toast.success("Berhasil tambah kelas free");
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

  if (isFetching) return <SkeletonEditFree />;

  return (
    <div className="w-full">
      <div className="mb-6">
        <div className="flex items-center justify-between w-full gap-3">
          <h1 className="text-xl sm:text-2xl font-bold text-[#1E3A8A]">
            {isEdit ? "Edit Kelas Free" : "Tambah Kelas Free"}
          </h1>
          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide">
            Free
          </span>
        </div>
        <p className="text-sm text-gray-500 mt-1">
          Buat kelas gratis dengan aktivasi window (tanggal mulai & selesai).
          Cocok untuk pelatihan, workshop, atau event singkat tanpa kurikulum formal.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-[12px] p-4 sm:p-6 shadow-sm">
        {/* Grid untuk field-field utama */}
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
            name="start_class"
            label="Start Class (Aktivasi Mulai)"
            type="date"
            value={formData.start_class}
            onChange={(e) => setFormData((p) => ({ ...p, start_class: e.target.value }))}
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
            name="end_class"
            label="End Class (Aktivasi Selesai)"
            type="date"
            value={formData.end_class}
            onChange={(e) => setFormData((p) => ({ ...p, end_class: e.target.value }))}
            required
          />

        </div>

        {/* Section Assignment — di bawah end_class, full-width */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 [&>div]:mb-0">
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
        </div>

        {/* Description — di bawah assignment */}
        <div className="mt-4">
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

        {/* Submit buttons */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
          <Button
            text="Batal"
            type="button"
            onClick={() => router.back()}
            className="!bg-gray-200 !text-gray-700 hover:!bg-gray-300 w-full sm:w-auto"
          />
          <Button
            text={isLoading ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Tambah Kelas Free"}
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

export default TambahKelasFreePage;
