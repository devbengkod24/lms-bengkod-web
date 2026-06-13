"use client";
import React, { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";
import TugasFormBuilder, { Block, FileUploadConfig } from "@/app/component/kursus/form-builder/TugasFormBuilder";
import {
  createAssignmentAdmin,
  updateAssignmentAdmin,
  deleteAssignmentAdmin,
  getAssignmentDetailAdmin,
  createAssignmentAssistant,
  updateAssignmentAssistant,
  deleteAssignmentAssistant,
  getAssignmentDetailAssistant,
} from "@/app/api/penugasan";
import Cookies from "js-cookie";

export default function DetailTambahKelas() {
  const searchParams = useSearchParams();
  const router = useRouter();

  let role_user = Cookies.get("user_role");
  if (role_user == "superadmin") {
    role_user = "admin";
  }

  const isAdmin = role_user === "admin";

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

      const fetchFn = isAdmin ? getAssignmentDetailAdmin : getAssignmentDetailAssistant;

      fetchFn(IdClassroom, idAssignment)
        .then((response: any) => {
          // API wraps data in response.data.data
          const data = response.data?.data ?? response.data;

          setInitialTitle(data.title || "");
          setInitialSoal(data.soal || data.description || "");
          setInitialDeskripsi(data.description || "");

          // Set schedule data
          if (data.start_time) setStartTime(data.start_time);
          if (data.end_time) setDeadline(data.end_time);

          // Set assignment type (task/uts/uas)
          const type = data.type;
          if (type === "task" || type === "uts" || type === "uas") {
            setInitialAssignmentType(type);
          }

          // Convert builder_fields to blocks if available
          if (data.builder_fields && Array.isArray(data.builder_fields)) {
            const blocks = data.builder_fields.map((f: any, idx: number) => ({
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
  }, [idAssignment, IdClassroom, isAdmin]);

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

      const payload = {
        title: data.title,
        type: data.assignmentType || "task",
        builder_fields: builderFields,
        start_time: data.startTime || new Date().toISOString(),
        end_time: data.deadline || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      };

      if (idAssignment) {
        isAdmin
          ? await updateAssignmentAdmin(IdClassroom, idAssignment, payload)
          : await updateAssignmentAssistant(IdClassroom, idAssignment, payload);
        toast.success("Tugas berhasil diperbarui");
      } else {
        isAdmin
          ? await createAssignmentAdmin(IdClassroom, payload)
          : await createAssignmentAssistant(IdClassroom, payload);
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

  const handleDelete = async () => {
    if (!IdClassroom || !idAssignment) return;

    setIsLoading(true);
    try {
      isAdmin
        ? await deleteAssignmentAdmin(IdClassroom, idAssignment)
        : await deleteAssignmentAssistant(IdClassroom, idAssignment);
      toast.success("Tugas berhasil dihapus");
      router.back();
    } catch (error) {
      console.error("Error deleting assignment:", error);
      toast.error("Gagal menghapus tugas");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    router.push(`../`);
  };

  const handlePreview = () => {
    const previewData = {
      title: initialTitle,
      blocks: initialBlocks,
      startTime: startTime,
      deadline: deadline,
      itemId: idAssignment || `temp_${Date.now()}`,
      classroomId: IdClassroom,
    };
    sessionStorage.setItem(`kelas_tugas_preview_${idAssignment || "new"}`, JSON.stringify(previewData));
    sessionStorage.setItem(`kelas_tugas_preview_${idAssignment || "new"}_title`, initialTitle);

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