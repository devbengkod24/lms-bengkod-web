"use client";
import React, { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";
import TugasFormBuilder, { Block, FileUploadConfig } from "@/app/component/kursus/form-builder/TugasFormBuilder";
import {
  updateAssignmentAdmin,
  updateAssignmentAssistant,
  deleteAssignmentAdmin,
  deleteAssignmentAssistant,
  getAssignmentDetailAdmin,
  getAssignmentDetailAssistant,
} from "@/app/api/penugasan";
import Cookies from "js-cookie";
import { getRolePath } from "@/app/lib/getRolePath";

export default function DetailEditKelas() {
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

  // Clear draft data from localStorage on clean mount (if not returning from preview)
  useEffect(() => {
    if (typeof window !== "undefined" && idAssignment && !fromPreview) {
      localStorage.removeItem(`preview_${idAssignment}`);
      localStorage.removeItem(`tugas_builder_${idAssignment}`);
    }
  }, [fromPreview, idAssignment]);

  // Synchronous state initialization from local storage if coming back from preview
  const [isLoading, setIsLoading] = useState(() => {
    if (typeof window !== "undefined" && idAssignment) {
      return !fromPreview;
    }
    return true;
  });

  const [initialBlocks, setInitialBlocks] = useState<Block[]>(() => {
    if (typeof window !== "undefined" && idAssignment && fromPreview) {
      const saved = localStorage.getItem(`tugas_builder_${idAssignment}`);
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
    if (typeof window !== "undefined" && idAssignment && fromPreview) {
      const saved = localStorage.getItem(`tugas_builder_${idAssignment}`);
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
    if (typeof window !== "undefined" && idAssignment && fromPreview) {
      const saved = localStorage.getItem(`tugas_builder_${idAssignment}`);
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
    if (typeof window !== "undefined" && idAssignment && fromPreview) {
      const saved = localStorage.getItem(`tugas_builder_${idAssignment}`);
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
    if (typeof window !== "undefined" && idAssignment && fromPreview) {
      const saved = localStorage.getItem(`tugas_builder_${idAssignment}`);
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

  // Fetch existing assignment data since this is the edit page
  useEffect(() => {
    if (!idAssignment || !IdClassroom) {
      toast.error("Detail tugas tidak valid");
      router.back();
      return;
    }

    const isPreview = fromPreview || (typeof window !== "undefined" && localStorage.getItem(`preview_${idAssignment}`) !== null);
    if (isPreview) {
      // Already hydrated synchronously from local storage, do not query API
      return;
    }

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
                content = JSON.stringify({
                  uploadedFileName: parsed.uploadedFileName || "",
                  uploadedFileUrl: parsed.uploadedFileUrl || "",
                });
              } else if (typeof content === "string" && content.startsWith("http")) {
                const fileNameFromUrl = content.split("/").pop() || "Uploaded file";
                content = JSON.stringify({
                  uploadedFileName: f.file_name || fileNameFromUrl,
                  uploadedFileUrl: content,
                });
              } else if (f.file_url || f.file_name) {
                content = JSON.stringify({
                  uploadedFileName: f.file_name || "",
                  uploadedFileUrl: f.file_url || "",
                });
              } else {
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
  }, [idAssignment, IdClassroom, isAdmin, router]);

  const handleSave = async (data: {
    title: string;
    blocks: Block[];
    config: FileUploadConfig;
    startTime: string;
    deadline: string;
    assignmentType?: "task" | "uts" | "uas";
  }) => {
    if (!IdClassroom || !idAssignment) {
      toast.error("Informasi tugas tidak lengkap");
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
            if (rawContent.startsWith("http")) {
              fileConfig = { uploadedFileUrl: rawContent, uploadedFileName: "" };
            } else {
              fileConfig = { label: rawContent };
            }
          }
        }

        let finalContent: string;
        if (isFileType) {
          if (fileConfig.uploadedFileUrl && fileConfig.uploadedFileUrl.startsWith("http")) {
            finalContent = fileConfig.uploadedFileUrl;
          } else if (fileConfig.uploadedFileName || fileConfig.label) {
            finalContent = JSON.stringify({
              uploadedFileName: fileConfig.uploadedFileName || "",
              uploadedFileUrl: fileConfig.uploadedFileUrl || "",
              label: fileConfig.label || "",
            });
          } else {
            finalContent = "-";
          }
        } else {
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
        ? await updateAssignmentAdmin(IdClassroom, idAssignment, payload)
        : await updateAssignmentAssistant(IdClassroom, idAssignment, payload);
      const successMsg = response?.meta?.message || response?.message || "Tugas berhasil diperbarui";
      toast.success(successMsg);

      const rolePath = getRolePath(role_user || "admin");
      router.replace(`/dashboard/${rolePath}/kelas/${IdClassroom}/edit-tugas?idClassroom=${IdClassroom}&idAssignment=${idAssignment}`);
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
      itemId: idAssignment,
      classroomId: IdClassroom,
    };
    sessionStorage.setItem(`kelas_tugas_preview_${idAssignment}`, JSON.stringify(previewData));
    sessionStorage.setItem(`kelas_tugas_preview_${idAssignment}_title`, data.title);

    if (typeof window !== "undefined" && idAssignment) {
      localStorage.setItem(`preview_${idAssignment}`, "true");
      localStorage.setItem(`tugas_builder_${idAssignment}`, JSON.stringify({
        blocks: data.blocks,
        title: data.title,
        startTime: data.startTime,
        deadline: data.deadline,
        type: data.assignmentType || "task"
      }));
    }

    const rolePath = getRolePath(role_user || "admin");
    const previewUrl = `/dashboard/${rolePath}/kelas/${IdClassroom}/tugas/preview?idClassroom=${IdClassroom}&idAssignment=${idAssignment}`;
    router.push(previewUrl);
  };

  if (isLoading) {
    const rolePath = getRolePath(role_user || "admin");
    return (
      <div className="max-w-7xl mx-auto">
        {/* Header row matching TugasFormBuilder header */}
        <div className="lg:max-w-screen-xl mx-auto px-2 lg:px-4 pt-4 mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-32 h-6 bg-gray-200 rounded animate-pulse" />
              <div className="w-16 h-5 bg-gray-100 rounded animate-pulse" />
            </div>
            <div className="flex items-center gap-2">
              <div className="w-20 h-8 bg-gray-100 rounded-[8px] animate-pulse" />
              <div className="w-20 h-8 bg-gray-100 rounded-[8px] animate-pulse" />
              <div className="w-20 h-8 bg-gray-200 rounded-[8px] animate-pulse" />
            </div>
          </div>
        </div>

        {/* Builder Body matching TugasFormBuilder flex columns */}
        <div className="flex gap-4 h-[calc(100vh-140px)] overflow-hidden animate-pulse">
          {/* LEFT: TOOLBOX SIDEBAR (width 64) */}
          <div className="w-64 bg-white rounded-[12px] shadow-sm border border-[#e2e8f0] p-4 flex-shrink-0 h-full flex flex-col">
            <div className="flex border-b border-[#e2e8f0] mb-4">
              <div className="w-1/2 h-8 bg-gray-200 rounded-t-lg" />
              <div className="w-1/2 h-8 bg-gray-100 rounded-t-lg" />
            </div>
            <div className="space-y-3">
              <div className="w-full h-12 bg-gray-100 rounded-[8px]" />
              <div className="w-full h-12 bg-gray-100 rounded-[8px]" />
            </div>
          </div>

          {/* CENTER: CANVAS */}
          <div className="flex-1 min-w-0 flex flex-col h-full">
            {/* Sticky Canvas Header */}
            <div className="flex-shrink-0 bg-white rounded-[12px] shadow-sm border border-[#e2e8f0] p-4 mb-3">
              <div className="w-36 h-5 bg-gray-200 rounded mb-3" />
              <div className="w-full h-10 bg-gray-100 rounded-[8px]" />
            </div>

            {/* Scrollable area blocks */}
            <div className="flex-1 space-y-3">
              {/* Schedule card */}
              <div className="bg-white rounded-[12px] shadow-sm border border-[#e2e8f0] p-4 mb-3">
                <div className="w-44 h-4 bg-gray-200 rounded mb-4" />
                <div className="grid grid-cols-2 gap-3">
                  <div className="w-full h-10 bg-gray-100 rounded-[8px]" />
                  <div className="w-full h-10 bg-gray-100 rounded-[8px]" />
                </div>
              </div>
              
              {/* Component block items */}
              <div className="bg-white border border-[#e2e8f0] rounded-[12px] px-5 py-4 h-32" />
              <div className="bg-white border border-[#e2e8f0] rounded-[12px] px-5 py-4 h-32" />
            </div>
          </div>

          {/* RIGHT: PROPERTIES PANEL (width 72) */}
          <div className="w-72 bg-white rounded-[12px] shadow-sm border border-[#e2e8f0] flex-shrink-0 h-full flex flex-col overflow-hidden">
            <div className="p-4 border-b border-[#e2e8f0]">
              <div className="w-32 h-4 bg-gray-200 rounded" />
              <div className="w-full h-10 bg-gray-100 rounded-[8px] mt-3" />
            </div>
            <div className="p-4 border-b border-[#e2e8f0]">
              <div className="w-24 h-4 bg-gray-200 rounded" />
              <div className="w-36 h-5 bg-gray-100 rounded mt-2" />
            </div>
            <div className="p-4 flex-1">
              <div className="w-full h-full bg-gray-50 rounded-[8px] flex items-center justify-center">
                <div className="w-48 h-4 bg-gray-100 rounded" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-primary1">Edit Tugas</h1>
        <p className="text-sm text-gray-500 mt-1">
          Gunakan form builder untuk mengedit tugas dengan seret komponen
        </p>
      </div>

      <TugasFormBuilder
        itemId={idAssignment || ""}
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
