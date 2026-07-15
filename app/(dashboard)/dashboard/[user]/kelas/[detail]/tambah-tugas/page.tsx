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
  const fromPreview = searchParams.get("fromPreview") === "true";

  const [isLoading, setIsLoading] = useState(false);

  // Clear draft data from localStorage on clean mount (if not returning from preview)
  useEffect(() => {
    if (typeof window !== "undefined" && !fromPreview) {
      localStorage.removeItem("preview_new");
      localStorage.removeItem("tugas_builder_new");
    }
  }, [fromPreview]);

  // Synchronous state initialization from local storage if coming back from preview
  const [initialBlocks, setInitialBlocks] = useState<Block[]>(() => {
    if (typeof window !== "undefined" && fromPreview) {
      const saved = localStorage.getItem("tugas_builder_new");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          return Array.isArray(parsed) ? parsed : (parsed.blocks || []);
        } catch {}
      }
    }
    return [];
  });

  const [initialTitle, setInitialTitle] = useState(() => {
    if (typeof window !== "undefined" && fromPreview) {
      const saved = localStorage.getItem("tugas_builder_new");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (!Array.isArray(parsed)) return parsed.title || "";
        } catch {}
      }
    }
    return "";
  });

  const [startTime, setStartTime] = useState(() => {
    if (typeof window !== "undefined" && fromPreview) {
      const saved = localStorage.getItem("tugas_builder_new");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (!Array.isArray(parsed)) return parsed.startTime || "";
        } catch {}
      }
    }
    return "";
  });

  const [deadline, setDeadline] = useState(() => {
    if (typeof window !== "undefined" && fromPreview) {
      const saved = localStorage.getItem("tugas_builder_new");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (!Array.isArray(parsed)) return parsed.deadline || "";
        } catch {}
      }
    }
    return "";
  });

  const [initialAssignmentType, setInitialAssignmentType] = useState<"task" | "uts" | "uas">((): "task" | "uts" | "uas" => {
    if (typeof window !== "undefined" && fromPreview) {
      const saved = localStorage.getItem("tugas_builder_new");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (!Array.isArray(parsed) && parsed.type) {
            const parsedType = parsed.type.toLowerCase();
            if (parsedType === "task" || parsedType === "uts" || parsedType === "uas") {
              return parsedType as "task" | "uts" | "uas";
            }
          }
        } catch {}
      }
    }
    return "task";
  });

  const [initialSoal, setInitialSoal] = useState("");
  const [initialDeskripsi, setInitialDeskripsi] = useState("");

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

      const response: any = isAdmin
        ? await createAssignmentAdmin(IdClassroom, payload)
        : await createAssignmentAssistant(IdClassroom, payload);
      const successMsg = response?.meta?.message || response?.message || "Tugas berhasil ditambahkan";
      toast.success(successMsg);

      const rolePath = getRolePath(role_user || "admin");
      router.replace(`/dashboard/${rolePath}/kelas/${IdClassroom}/tambah-tugas?idClassroom=${IdClassroom}`);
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
    }
  };

  const handleCancel = () => {
    if (IdClassroom) {
      const rolePath = getRolePath(role_user || "admin");
      router.push(`/dashboard/${rolePath}/kelas/${IdClassroom}`);
    } else {
      router.back();
    }
  };

  const handlePreview = (data: { title: string; blocks: any[]; startTime: string; deadline: string; assignmentType?: "task" | "uts" | "uas" }) => {
    const previewData = {
      title: data.title,
      blocks: data.blocks,
      startTime: data.startTime,
      deadline: data.deadline,
      itemId: `temp_${Date.now()}`,
      classroomId: IdClassroom,
    };
    sessionStorage.setItem("kelas_tugas_preview_new", JSON.stringify(previewData));
    sessionStorage.setItem("kelas_tugas_preview_new_title", data.title);

    if (typeof window !== "undefined") {
      localStorage.setItem("preview_new", "true");
      localStorage.setItem("tugas_builder_new", JSON.stringify({
        blocks: data.blocks,
        title: data.title,
        startTime: data.startTime,
        deadline: data.deadline,
        type: data.assignmentType || "task"
      }));
    }

    // Use absolute path with role_user to ensure correct routing for all roles
    const rolePath = getRolePath(role_user || "admin");
    const previewUrl = `/dashboard/${rolePath}/kelas/${IdClassroom}/tugas/preview?idClassroom=${IdClassroom}&idAssignment=new`;
    router.push(previewUrl);
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-primary1">
          Tambah Tugas
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Gunakan form builder untuk membuat tugas dengan seret komponen
        </p>
      </div>

      <TugasFormBuilder
        itemId="new"
        courseId={IdClassroom || ""}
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
        fromPreview={fromPreview}
      />

      <ToastContainer />
    </div>
  );
}
