"use client";
import React, { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";
import TugasFormBuilder, { Block, FileUploadConfig } from "@/app/component/kursus/form-builder/TugasFormBuilder";
import { createAssignmentV3, getAssignmentDetailV3, updateAssignmentV3 } from "@/app/api/penugasan";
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
  const [initialAssignmentType, setInitialAssignmentType] = useState<"task" | "uts" | "uas">("task");

  // Fetch existing assignment data if editing
  useEffect(() => {
    if (idAssignment && IdClassroom) {
      setIsLoading(true);
      getAssignmentDetailV3(IdClassroom, idAssignment)
        .then((response: any) => {
          setInitialTitle(response.data.title || "");
          setInitialSoal(response.data.soal || response.data.description || "");
          setInitialDeskripsi(response.data.description || "");

          // Set schedule data
          if (response.data.start_time) setStartTime(response.data.start_time);
          if (response.data.end_time) setDeadline(response.data.end_time);

          // Set assignment type (task/uts/uas)
          const type = response.data.type;
          if (type === "uts" || type === "uas") {
            setInitialAssignmentType(type);
          }

          // Convert builder_fields to blocks if available
          if (response.data.builder_fields && Array.isArray(response.data.builder_fields)) {
            const blocks = response.data.builder_fields.map((f: any, idx: number) => ({
              id: f.id ? `block_${f.id}` : `block_${Date.now()}_${idx}`,
              builder_field_id: f.id || null,
              type: f.type,
              content: f.content || "",
              order: f.sort_order || idx,
              points: f.points ?? 0,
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
    config: FileUploadConfig;
    startTime: string;
    deadline: string;
    assignmentType?: "task" | "uts" | "uas";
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
        points: block.points ?? 0,
        sort_order: idx + 1,
        is_required: false,
        is_locked: block.is_locked ?? true,
        correct_answer_text: null,
        options: [],
      }));

      // Create JSON payload for v3 API
      const payload = {
        title: data.title,
        type: data.assignmentType || "task",
        builder_fields: builderFields,
        start_time: data.startTime || new Date().toISOString(),
        end_time: data.deadline || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      };

      if (idAssignment) {
        await updateAssignmentV3(IdClassroom, idAssignment, payload);
        toast.success("Tugas berhasil diperbarui");
      } else {
        await createAssignmentV3(IdClassroom, payload);
        toast.success("Tugas berhasil ditambahkan");
      }

      router.back();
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

      <TugasFormBuilder
        initialTitle={initialTitle}
        initialBlocks={initialBlocks}
        initialStartTime={startTime}
        initialDeadline={deadline}
        category="task"
        onSave={handleSave}
        onCancel={handleCancel}
        onPreview={handlePreview}
        showHeaderButtons={true}
        showConfigPanel={true}
        assignmentType={initialAssignmentType}
      />

      <ToastContainer />
    </div>
  );
}