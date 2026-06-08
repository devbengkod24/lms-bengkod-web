"use client";
import React, { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";
import TugasFormBuilder, { Block } from "@/app/component/kursus/form-builder/TugasFormBuilder";
import { createAssigment, getDetailAssignment, updateAssignment } from "@/app/api/penugasan";
import Cookies from "js-cookie";

export default function DetailTambahKelas() {
  const searchParams = useSearchParams();
  const router = useRouter();

  let role_user = Cookies.get("user_role");
  if (role_user == "superadmin") {
    role_user = "admin";
  }

  const IdClassroom = searchParams.get("idClassroom");
  const idAssignment = searchParams.get("idAssignment");

  const [isLoading, setIsLoading] = useState(false);
  const [initialBlocks, setInitialBlocks] = useState<Block[]>([]);
  const [initialTitle, setInitialTitle] = useState("");
  const [initialSoal, setInitialSoal] = useState("");
  const [initialDeskripsi, setInitialDeskripsi] = useState("");
  const [startTime, setStartTime] = useState("");
  const [deadline, setDeadline] = useState("");

  // Fetch existing assignment data if editing
  useEffect(() => {
    if (idAssignment && IdClassroom) {
      setIsLoading(true);
      getDetailAssignment(IdClassroom, idAssignment, role_user)
        .then((response: any) => {
          setInitialTitle(response.data.title || "");
          setInitialSoal(response.data.soal || response.data.description || "");
          setInitialDeskripsi(response.data.description || "");

          // Set schedule data
          if (response.data.start_time) setStartTime(response.data.start_time);
          if (response.data.deadline) setDeadline(response.data.deadline);

          // Convert builder_fields to blocks if available
          if (response.data.builder_fields && Array.isArray(response.data.builder_fields)) {
            const blocks = response.data.builder_fields.map((f: any, idx: number) => ({
              id: f.id ? `block_${f.id}` : `block_${Date.now()}_${idx}`,
              builder_field_id: f.id || null,
              type: f.type,
              content: f.content || "",
              order: f.sort_order || idx,
              is_locked: f.is_locked ?? true,
            }));
            setInitialBlocks(blocks);
          }
        })
        .catch((error) => {
          console.error("Error fetching assignment details:", error);
          toast.error("Gagal memuat detail tugas");
        })
        .finally(() => setIsLoading(false));
    }
  }, [idAssignment, IdClassroom, role_user]);

  const handleSave = async (data: {
    title: string;
    blocks: Block[];
    config: { allowedTypes: string; maxSize: string; label: string };
    startTime: string;
    deadline: string;
  }) => {
    if (!IdClassroom) {
      toast.error("Classroom ID not found");
      return;
    }

    setIsLoading(true);
    try {
      // Convert blocks to builder_fields format
      const builderFields = data.blocks.map((block, idx) => ({
        type: block.type,
        content: block.content,
        sort_order: idx + 1,
        is_required: false,
        is_locked: block.is_locked ?? true,
      }));

      const payload: any = {
        title: data.title,
        type: "task",
        description: data.soal || "",
        builder_fields: builderFields,
        start_time: data.startTime || new Date().toISOString(),
        deadline: data.deadline || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      };

      if (idAssignment) {
        await updateAssignment(payload, IdClassroom, idAssignment, role_user);
        toast.success("Tugas berhasil diperbarui");
      } else {
        await createAssigment(payload, IdClassroom, role_user);
        toast.success("Tugas berhasil ditambahkan");
      }

      router.push(`../`);
    } catch (error) {
      console.error("Error saving assignment:", error);
      toast.error("Gagal menyimpan tugas");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    router.push(`../`);
  };

  const handlePreview = () => {
    // Save current draft to localStorage for preview page to read
    const previewData = {
      title: initialTitle,
      blocks: initialBlocks,
      startTime: startTime,
      deadline: deadline,
      itemId: idAssignment || `temp_${Date.now()}`,
      classroomId: IdClassroom,
    };
    localStorage.setItem(`kelas_tugas_preview_${idAssignment || "new"}`, JSON.stringify(previewData));
    localStorage.setItem(`kelas_tugas_preview_${idAssignment || "new"}_title`, initialTitle);

    // Navigate to preview page
    const previewUrl = `../tugas/preview?idClassroom=${IdClassroom}&idAssignment=${idAssignment || "new"}`;
    router.push(previewUrl);
  };

  if (isLoading && idAssignment) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-gray-500">Memuat...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-primary1">
          {idAssignment ? "Edit Tugas" : "Tambah Tugas"}
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Gunakan form builder untuk membuat tugas dengan komponen drag & drop
        </p>
      </div>

      {/* Custom Header Buttons */}
      <div className="flex items-center justify-end mb-4 gap-2">
        <button
          type="button"
          onClick={handlePreview}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-[8px] text-xs font-medium text-gray-600 hover:bg-gray-50 transition-all"
        >
          <svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 0 24 24" width="16px" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
          Preview
        </button>
        <button
          type="button"
          onClick={handleCancel}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-[8px] text-xs font-medium text-gray-600 hover:bg-gray-50 transition-all"
        >
          Batal
        </button>
      </div>

      <TugasFormBuilder
        initialTitle={initialTitle}
        initialBlocks={initialBlocks}
        category="task"
        onSave={handleSave}
        onCancel={handleCancel}
        onPreview={handlePreview}
        showHeaderButtons={false}
      />

      <ToastContainer />
    </div>
  );
}