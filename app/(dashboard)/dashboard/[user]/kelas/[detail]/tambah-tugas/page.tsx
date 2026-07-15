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
import { getRolePath } from "@/app/lib/getRolePath";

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
          console.log("[fetchAssignmentDetail] response:", response);
          const data = response.data?.data ?? response.data;

          setInitialTitle(data.title || "");
          setInitialSoal(data.soal || data.description || "");
          setInitialDeskripsi(data.description || "");

          if (data.start_time) setStartTime(data.start_time);
          if (data.end_time) setDeadline(data.end_time);

          const type = data.type;
          if (type === "task" || type === "uts" || type === "uas") {
            setInitialAssignmentType(type);
          }

          if (data.builder_fields && Array.isArray(data.builder_fields)) {
            const blocks = data.builder_fields.map((f: any, idx: number) => {
              const isFileType = f.type === "file" || f.type === "file_upload" || f.type === "UPLOAD_FILE";
              let content = f.content || "";

              if (isFileType) {
                let parsed: any = null;
                try {
                  parsed = JSON.parse(content);
                } catch {}

                if (parsed && (parsed.uploadedFileUrl || parsed.uploadedFileName)) {
                  // Case 1: Already valid JSON format
                  content = JSON.stringify({
                    uploadedFileName: parsed.uploadedFileName || "",
                    uploadedFileUrl: parsed.uploadedFileUrl || "",
                  });
                } else if (typeof content === "string" && content.startsWith("http")) {
                  // Case 2: Plain URL string from backend
                  const fileNameFromUrl = content.split("/").pop() || "Uploaded file";
                  content = JSON.stringify({
                    uploadedFileName: f.file_name || fileNameFromUrl,
                    uploadedFileUrl: content,
                  });
                } else if (f.file_url || f.file_name) {
                  // Case 3: Separate top-level fields
                  content = JSON.stringify({
                    uploadedFileName: f.file_name || "",
                    uploadedFileUrl: f.file_url || "",
                  });
                } else {
                  // Case 4: No file info - set empty JSON
                  content = JSON.stringify({ uploadedFileName: "", uploadedFileUrl: "" });
                }
              }

              return {
                id: f.id ? `block_${f.id}` : `block_${Date.now()}_${idx}`,
                builder_field_id: f.id || null,
                type: f.type,
                content,
                order: f.sort_order || idx,
                points: f.points ?? 0,
                is_locked: f.is_locked ?? true,
              };
            });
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
      console.log("[handleSave] data.blocks:", JSON.stringify(data.blocks, null, 2));

      const builderFields = data.blocks.map((block, idx) => {
        const isFileType = block.type === "file" || block.type === "file_upload";
        let rawContent = block.content ?? "";
        let fileConfig: Record<string, any> = {};

        if (isFileType && rawContent) {
          try {
            fileConfig = JSON.parse(rawContent);
          } catch {
            // If parse fails and looks like URL, treat as plain URL
            if (rawContent.startsWith("http")) {
              fileConfig = { uploadedFileUrl: rawContent, uploadedFileName: "" };
            } else {
              fileConfig = { label: rawContent };
            }
          }
        }

        let finalContent: string;
        if (isFileType) {
          // If we have a valid uploaded URL, send plain URL
          if (fileConfig.uploadedFileUrl && fileConfig.uploadedFileUrl.startsWith("http")) {
            finalContent = fileConfig.uploadedFileUrl;
          }
          // If we have filename/label but no URL, send JSON with all info
          else if (fileConfig.uploadedFileName || fileConfig.label) {
            finalContent = JSON.stringify({
              uploadedFileName: fileConfig.uploadedFileName || "",
              uploadedFileUrl: fileConfig.uploadedFileUrl || "",
              label: fileConfig.label || "",
            });
          }
          else {
            finalContent = "-";
          }
        } else {
          // Non-file types: must have content
          finalContent = rawContent.trim() || "-";
        }

        return {
          type: block.type,
          content: finalContent,
          points: block.points ?? 0,
          sort_order: idx + 1,
          is_required: false,
          is_locked: block.is_locked ?? true,
          correct_answer_text: null,
          options: [],
        };
      });

      const payload = {
        title: data.title,
        type: data.assignmentType || "task",
        builder_fields: builderFields,
        start_time: data.startTime || new Date().toISOString(),
        end_time: data.deadline || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      };

      console.log("[handleSave] payload:", JSON.stringify(payload, null, 2));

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
    } catch (error: any) {
      console.error("Error saving assignment:", error);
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
      const composed = [headerMessage, ...fieldMessages].filter(Boolean).join("\n");
      if (composed) {
        toast.error(composed, { autoClose: 6000 });
      } else if (typeof errorData === "string") {
        toast.error(errorData);
      } else if (error?.message) {
        toast.error(error.message);
      } else {
        toast.error("Gagal menyimpan tugas");
      }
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

  const handlePreview = (data: { title: string; blocks: any[]; startTime: string; deadline: string }) => {
    const previewData = {
      title: data.title,
      blocks: data.blocks,
      startTime: data.startTime,
      deadline: data.deadline,
      itemId: idAssignment || `temp_${Date.now()}`,
      classroomId: IdClassroom,
    };
    sessionStorage.setItem(`kelas_tugas_preview_${idAssignment || "new"}`, JSON.stringify(previewData));
    sessionStorage.setItem(`kelas_tugas_preview_${idAssignment || "new"}_title`, data.title);

    // Use absolute path with role_user to ensure correct routing for all roles
    const rolePath = getRolePath(role_user || "admin");
    const previewUrl = `/dashboard/${rolePath}/kelas/${IdClassroom}/tugas/preview?idClassroom=${IdClassroom}&idAssignment=${idAssignment || "new"}`;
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
          Gunakan form builder untuk membuat tugas dengan seret komponen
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
