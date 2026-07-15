"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from "@hello-pangea/dnd";
import { toast } from "react-toastify";
import ToolboxSidebar, {
  type BlockType,
  type Template,
} from "./ToolboxSidebar";
import {
  FIELD_TYPE_LABELS,
  getAdminDetailSubSection,
  getAdminDetailSection,
  getAdminDetailSubSubSection,
} from "@/app/api/admin/course";
import { uploadFile } from "@/app/api/request";


export interface Block {
  id: string;
  builder_field_id?: number | null; // Original ID from backend (null for new blocks)
  type: BlockType;
  content: string;
  order: number;
  points: number; // points for this block (0 if is_locked is true)
  is_locked?: boolean; // true = mahasiswa tidak bisa isi (hanya baca), false = mahasiswa bisa isi
}

export interface FileUploadConfig {
  uploadedFileName: string;
  uploadedFileUrl: string;
}

interface TugasFormBuilderProps {
  initialTitle?: string;
  initialBlocks?: Block[];
  initialStartTime?: string;
  initialDeadline?: string;
  courseId?: string;
  itemId?: string;
  subSectionId?: string;
  parentSectionId?: string; // sectionId from URL params - used to determine if this is sub-sub-section
  category?: "quiz" | "article" | "task";
  assignmentType?: "task" | "uts" | "uas"; // For kelas: type of assignment
  isSectionLevel?: boolean; // true when editing section-level assignment
  fromPreview?: boolean; // True when returning from preview
  onSave: (data: {
    title: string;
    blocks: Block[];
    config: FileUploadConfig;
    startTime: string;
    deadline: string;
    assignmentType?: "task" | "uts" | "uas";
  }) => void;
  onCancel?: () => void;
  onPreview?: (data: { title: string; blocks: Block[]; startTime: string; deadline: string }) => void; // Called when preview button is clicked (instead of showing modal)
  showHeaderButtons?: boolean;
  showConfigPanel?: boolean; // Show right panel for type configuration (for kelas)
}

// ==================== TOOLBOX ICONS ====================
const FileUploadIcon = () => (
  <svg
    className="w-4 h-4"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
    strokeWidth={2}
  >
    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </svg>
);

const LongTextIcon = () => (
  <svg
    className="w-4 h-4"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
    strokeWidth={2}
  >
    <line x1="4" y1="6" x2="20" y2="6" />
    <line x1="4" y1="12" x2="20" y2="12" />
    <line x1="4" y1="18" x2="14" y2="18" />
  </svg>
);

// ==================== BLOCK PREVIEW ====================
function BlockPreview({ block, onUpload }: { block: Block; onUpload?: (blockId: string, file: File) => void }) {
  // Support both new types (file, longtext) and legacy types (file_upload, long_text)
  const isFileUpload = block.type === "file" || block.type === "file_upload";
  const isLongText = block.type === "longtext" || block.type === "long_text";
  const isLocked = block.is_locked ?? false;

  if (isFileUpload) {
    let config = { allowedTypes: "", maxSize: "", label: "", uploadedFileName: "" };
    if (block.content) {
      try {
        config = JSON.parse(block.content);
      } catch {
        config.label = block.content;
      }
    }

    if (isLocked) {
      // Mode terkunci - tampilkan file ketentuan (read-only)
      return (
        <div className="mt-2">
          {config.uploadedFileName ? (
            <div className="flex items-center gap-3 bg-gray-100 border border-gray-300 rounded-lg px-4 py-3">
              <div className="w-10 h-10 bg-gray-200 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-600 truncate">{config.uploadedFileName}</p>
                <p className="text-xs text-gray-400">File ketentuan (terkunci)</p>
              </div>
            </div>
          ) : (
            <div className="min-h-[72px] border border-dashed border-gray-300 rounded-lg px-4 py-3 text-sm text-gray-400 text-center flex flex-col items-center justify-center bg-gray-50">
              <FileUploadIcon />
              <span className="mt-1">Belum ada file ketentuan</span>
            </div>
          )}
        </div>
      );
    } else {
      // Mode edit - upload zone aktif untuk mahasiswa
      return (
        <div className="mt-2">
          {config.uploadedFileName ? (
            <div className="flex items-center gap-3 bg-blue-50 border border-blue-200 rounded-lg px-4 py-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-700 truncate">{config.uploadedFileName}</p>
                <p className="text-xs text-blue-600">File upload</p>
              </div>
            </div>
          ) : (
            <label className="min-h-[72px] border border-dashed border-blue-300 rounded-lg px-4 py-3 text-sm text-blue-400 text-center flex flex-col items-center justify-center bg-blue-50 cursor-pointer hover:bg-blue-100 transition-colors">
              <FileUploadIcon />
              <span className="mt-1">Klik atau drop file di sini</span>
              <input
                type="file"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file && onUpload) {
                    onUpload(block.id, file);
                  }
                  e.target.value = ""; // reset input
                }}
              />
            </label>
          )}
        </div>
      );
    }
  }
  if (isLongText) {
    if (isLocked) {
      // Mode terkunci - tampilkan instruksi soal (read-only)
      return (
        <div className="mt-2 min-h-[72px] border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-600 bg-gray-50 flex items-start">
          {block.content || "Ketik instruksi/tugas untuk mahasiswa..."}
        </div>
      );
    } else {
      // Mode edit - textarea untuk jawaban mahasiswa
      return (
        <div className="min-h-[72px] border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-400 italic flex items-start mt-2">
          {block.content || "Ketik instruksi/tugas untuk mahasiswa..."}
        </div>
      );
    }
  }
  return null;
}

// ==================== MAIN FORM BUILDER ====================
const TugasFormBuilder: React.FC<TugasFormBuilderProps> = ({
  initialTitle = "",
  initialBlocks = [],
  initialStartTime = "",
  initialDeadline = "",
  courseId,
  itemId,
  subSectionId,
  parentSectionId,
  category = "task",
  assignmentType = "task",
  isSectionLevel = false,
  fromPreview = false,
  onSave,
  onCancel,
  onPreview,
  showHeaderButtons = true,
  showConfigPanel = false,
}) => {
  const storageKey = itemId || courseId || "";

  const isComingFromPreview =
    fromPreview ||
    (typeof window !== "undefined" &&
      itemId &&
      localStorage.getItem(`preview_${itemId}`) !== null)
      ? true
      : false;

  const [title, setTitle] = useState(() => {
    if (typeof window !== "undefined" && storageKey && itemId && isComingFromPreview) {
      const saved = localStorage.getItem(`tugas_builder_${storageKey}`);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (!Array.isArray(parsed)) return parsed.title || "";
        } catch {}
      }
    }
    return initialTitle;
  });

  const [startTime, setStartTime] = useState(() => {
    if (typeof window !== "undefined" && storageKey && itemId && isComingFromPreview) {
      const saved = localStorage.getItem(`tugas_builder_${storageKey}`);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (!Array.isArray(parsed)) return parsed.startTime || "";
        } catch {}
      }
    }
    return initialStartTime;
  });

  const [deadline, setDeadline] = useState(() => {
    if (typeof window !== "undefined" && storageKey && itemId && isComingFromPreview) {
      const saved = localStorage.getItem(`tugas_builder_${storageKey}`);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (!Array.isArray(parsed)) return parsed.deadline || "";
        } catch {}
      }
    }
    return initialDeadline;
  });

  const [blocks, setBlocks] = useState<Block[]>(() => {
    if (typeof window !== "undefined" && storageKey && itemId && isComingFromPreview) {
      const saved = localStorage.getItem(`tugas_builder_${storageKey}`);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          return Array.isArray(parsed) ? parsed : (parsed.blocks || []);
        } catch {}
      }
    }
    return initialBlocks;
  });

  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [draggingType, setDraggingType] = useState<BlockType | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const [selectedType, setSelectedType] = useState<"task" | "uts" | "uas">((): "task" | "uts" | "uas" => {
    if (typeof window !== "undefined" && storageKey && itemId && isComingFromPreview) {
      const saved = localStorage.getItem(`tugas_builder_${storageKey}`);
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
    return (assignmentType as "task" | "uts" | "uas") || "task";
  });

  // Convert initial datetime props from ISO format to datetime-local format
  useEffect(() => {
    if (initialStartTime) {
      const date = new Date(initialStartTime);
      if (!isNaN(date.getTime())) {
        const formatted = date.getFullYear() +
          '-' + String(date.getMonth() + 1).padStart(2, '0') +
          '-' + String(date.getDate()).padStart(2, '0') +
          'T' + String(date.getHours()).padStart(2, '0') +
          ':' + String(date.getMinutes()).padStart(2, '0');
        setStartTime(formatted);
      }
    }
    if (initialDeadline) {
      const date = new Date(initialDeadline);
      if (!isNaN(date.getTime())) {
        const formatted = date.getFullYear() +
          '-' + String(date.getMonth() + 1).padStart(2, '0') +
          '-' + String(date.getDate()).padStart(2, '0') +
          'T' + String(date.getHours()).padStart(2, '0') +
          ':' + String(date.getMinutes()).padStart(2, '0');
        setDeadline(formatted);
      }
    }
  }, [initialStartTime, initialDeadline]);

  const isFetchingRef = useRef(false);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const justCameBackFromPreview = useCallback(() => {
    if (typeof window === "undefined") return false;
    const previewFlag = localStorage.getItem(`preview_${itemId}`);
    if (previewFlag) {
      localStorage.removeItem(`preview_${itemId}`);
      return true;
    }
    return false;
  }, [itemId]);

  // Load from localStorage after mount (avoid hydration mismatch)
  useEffect(() => {
    if (!itemId || isFetchingRef.current) return;

    if (typeof window !== "undefined" && storageKey) {
      // Check if itemId is a valid numeric ID (not temporary)
      const numericItemId = Number(itemId);
      const isTemporaryId =
        itemId &&
        itemId.length >= 13 &&
        !isNaN(Number(itemId)) &&
        Number(itemId) > 1e12;

      console.log("[TugasFormBuilder] Checking load condition:", {
        itemId,
        numericItemId,
        isTemporaryId,
        storageKey,
        isSectionLevel,
        subSectionId,
        parentSectionId,
      });

      // Determine which API to call based on level
      let fetchFn;
      if (isSectionLevel) {
        fetchFn = getAdminDetailSection;
      } else if (parentSectionId) {
        fetchFn = getAdminDetailSubSubSection;
      } else {
        fetchFn = getAdminDetailSubSection;
      }

      // Skip API fetch if just came back from preview (keep local changes)
      const skipApiFetch = isComingFromPreview;

      // Fetch from API if valid numeric itemId AND not just came back from preview
      if (
        itemId &&
        !isTemporaryId &&
        !isNaN(numericItemId) &&
        numericItemId > 0 &&
        !skipApiFetch
      ) {
        console.log(
          "[TugasFormBuilder] Fetching from API for itemId:",
          numericItemId,
          isSectionLevel
            ? "(section level)"
            : !parentSectionId ||
                String(subSectionId) === String(parentSectionId)
              ? "(sub-section level)"
              : "(sub-sub-section level)",
        );
        isFetchingRef.current = true;
        fetchFn(numericItemId)
          .then((res) => {
            console.log("[TugasFormBuilder] API response:", res);
            // createRequest already returns response.data directly
            const data = res;
            if (
              data?.builder_fields &&
              Array.isArray(data.builder_fields)
            ) {
              const loadedBlocks = data.builder_fields.map((f: any, idx: number) => {
                // Defensive: ensure content is never null/empty/invalid
                const rawContent = f.content;
                const strContent = String(rawContent ?? "");
                const safeContent =
                  rawContent != null &&
                  rawContent !== undefined &&
                  strContent.trim() !== "" &&
                  strContent.toLowerCase() !== "null" &&
                  strContent.toLowerCase() !== "undefined"
                    ? rawContent
                    : " ";
                return {
                  id: f.id ? `block_${f.id}` : `block_${Date.now()}_${idx}`,
                  builder_field_id: f.id, // Preserve original ID for PUT
                  type: f.type,
                  content: safeContent,
                  order: f.sort_order || idx,
                  points: f.points ?? 0,
                  is_locked: f.is_locked ?? true, // Default true (locked/hanya baca) untuk komponen baru
                };
              });
              console.log("[TugasFormBuilder] Loaded blocks:", loadedBlocks);
              setBlocks(loadedBlocks);
            }
            if (data?.title) {
              setTitle(data.title);
            }
            // Sync type from API response (lowercase) to selectedType state
            if (data?.type) {
              const normalizedType = data.type.toLowerCase();
              if (normalizedType === "task" || normalizedType === "uts" || normalizedType === "uas") {
                setSelectedType(normalizedType);
              }
            }
            // Load startTime and end_time - convert ISO with timezone to datetime-local format (YYYY-MM-DDTHH:mm)
            if (data?.start_time) {
              const date = new Date(data.start_time);
              const formatted = date.getFullYear() +
                '-' + String(date.getMonth() + 1).padStart(2, '0') +
                '-' + String(date.getDate()).padStart(2, '0') +
                'T' + String(date.getHours()).padStart(2, '0') +
                ':' + String(date.getMinutes()).padStart(2, '0');
              setStartTime(formatted);
            }
            if (data?.end_time) {
              const date = new Date(data.end_time);
              const formatted = date.getFullYear() +
                '-' + String(date.getMonth() + 1).padStart(2, '0') +
                '-' + String(date.getDate()).padStart(2, '0') +
                'T' + String(date.getHours()).padStart(2, '0') +
                ':' + String(date.getMinutes()).padStart(2, '0');
              setDeadline(formatted);
            }
          })
          .catch((err) =>
            console.error(
              "[TugasFormBuilder] Failed to load sub-section:",
              err,
            ),
          )
          .finally(() => {
            isFetchingRef.current = false;
          });
      } else {
        console.log(
          "[TugasFormBuilder] Using localStorage fallback, storageKey:",
          storageKey,
        );
        // Fallback to localStorage for temp IDs
        const saved = localStorage.getItem(`tugas_builder_${storageKey}`);
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            // Handle both array format (saved directly) and object format (with blocks property)
            const blocksArray = Array.isArray(parsed) ? parsed : (parsed.blocks || []);
            // Sanitize loaded blocks: ensure content is never null/empty/invalid
            const sanitized = blocksArray.map((block: any) => {
              const rawContent = block.content;
              const strContent = String(rawContent ?? "");
              const safeContent =
                rawContent != null &&
                rawContent !== undefined &&
                strContent.trim() !== "" &&
                strContent.toLowerCase() !== "null" &&
                strContent.toLowerCase() !== "undefined"
                  ? rawContent
                  : " ";
              return {
                ...block,
                content: safeContent,
                points: block.points ?? 0, // Ensure points is always defined
              };
            });
            setBlocks(sanitized);
            if (!Array.isArray(parsed)) {
              // Only load these if parsed is object format
              setTitle(parsed.title || initialTitle);
              // Also load type and datetime from localStorage
              if (parsed.type) {
                const normalizedType = parsed.type.toLowerCase();
                if (normalizedType === "task" || normalizedType === "uts" || normalizedType === "uas") {
                  setSelectedType(normalizedType);
                }
              }
              if (parsed.startTime) {
                const date = new Date(parsed.startTime);
                const formatted = date.getFullYear() +
                  '-' + String(date.getMonth() + 1).padStart(2, '0') +
                  '-' + String(date.getDate()).padStart(2, '0') +
                  'T' + String(date.getHours()).padStart(2, '0') +
                  ':' + String(date.getMinutes()).padStart(2, '0');
                setStartTime(formatted);
              }
              if (parsed.deadline) {
                const date = new Date(parsed.deadline);
                const formatted = date.getFullYear() +
                  '-' + String(date.getMonth() + 1).padStart(2, '0') +
                  '-' + String(date.getDate()).padStart(2, '0') +
                  'T' + String(date.getHours()).padStart(2, '0') +
                  ':' + String(date.getMinutes()).padStart(2, '0');
                setDeadline(formatted);
              }
            }
          } catch {
            // keep initial blocks
          }
        }
      }
    }
    setIsHydrated(true);
    if (typeof window !== "undefined" && itemId) {
      localStorage.removeItem(`preview_${itemId}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey, itemId, isSectionLevel, subSectionId, parentSectionId]);

  // Save to localStorage when blocks change
  useEffect(() => {
    if (typeof window !== "undefined" && storageKey && isHydrated) {
      localStorage.setItem(
        `tugas_builder_${storageKey}`,
        JSON.stringify({ blocks, title, startTime, deadline }),
      );
      localStorage.setItem(`title_${storageKey}`, title);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blocks, title, startTime, deadline, storageKey, isHydrated]);

  const tools: { type: BlockType; label: string; svg: React.ReactNode }[] = [
    { type: "file_upload", label: "File Upload", svg: <FileUploadIcon /> },
    { type: "long_text", label: "Long Text", svg: <LongTextIcon /> },
  ];

  const activeBlock = blocks.find((b) => b.id === activeBlockId);

  // Callback when template is successfully applied via ToolboxSidebar
  const handleApplyTemplateSuccess = useCallback(() => {
    if (!itemId || isSectionLevel) return;

    const isTempId =
      itemId &&
      itemId.length >= 13 &&
      !isNaN(Number(itemId)) &&
      Number(itemId) > 1e12;
    if (isTempId) return;

    let fetchFn;
    if (!parentSectionId || String(subSectionId) === String(parentSectionId)) {
      fetchFn = getAdminDetailSubSection;
    } else {
      fetchFn = getAdminDetailSubSubSection;
    }

    const numericItemId = Number(itemId);
    if (!isNaN(numericItemId) && numericItemId > 0) {
      fetchFn(numericItemId)
        .then((res) => {
          const data = res;
          if (
            data?.builder_fields &&
            Array.isArray(data.builder_fields)
          ) {
            const loadedBlocks = data.builder_fields.map((f: any, idx: number) => {
              // Defensive: ensure content is never null/empty/invalid
              const rawContent = f.content;
              const strContent = String(rawContent ?? "");
              const safeContent =
                rawContent != null &&
                rawContent !== undefined &&
                strContent.trim() !== "" &&
                strContent.toLowerCase() !== "null" &&
                strContent.toLowerCase() !== "undefined"
                  ? rawContent
                  : " ";
              return {
                id: f.id ? `block_${f.id}` : `block_${Date.now()}_${idx}`,
                builder_field_id: f.id, // Preserve original ID for PUT
                type: f.type,
                content: safeContent,
                order: f.sort_order || idx,
                points: f.points ?? 0,
              };
            });
            setBlocks(loadedBlocks);
            if (loadedBlocks.length > 0) {
              setActiveBlockId(loadedBlocks[0].id);
            }
          }
          if (data?.title) {
            setTitle(data.title);
          }
          // Sync type from API response
          if (data?.type) {
            const normalizedType = data.type.toLowerCase();
            if (normalizedType === "task" || normalizedType === "uts" || normalizedType === "uas") {
              setSelectedType(normalizedType);
            }
          }
          // Convert datetime for datetime-local input
          if (data?.start_time) {
            const date = new Date(data.start_time);
            const formatted = date.getFullYear() +
              '-' + String(date.getMonth() + 1).padStart(2, '0') +
              '-' + String(date.getDate()).padStart(2, '0') +
              'T' + String(date.getHours()).padStart(2, '0') +
              ':' + String(date.getMinutes()).padStart(2, '0');
            setStartTime(formatted);
          }
          if (data?.end_time) {
            const date = new Date(data.end_time);
            const formatted = date.getFullYear() +
              '-' + String(date.getMonth() + 1).padStart(2, '0') +
              '-' + String(date.getDate()).padStart(2, '0') +
              'T' + String(date.getHours()).padStart(2, '0') +
              ':' + String(date.getMinutes()).padStart(2, '0');
            setDeadline(formatted);
          }
        })
        .catch((err) =>
          console.error(
            "[TugasFormBuilder] Failed to reload after template apply:",
            err,
          ),
        );
    }
  }, [itemId, subSectionId, parentSectionId, isSectionLevel]);

  const handleToolDragStart = (type: BlockType) => {
    setDraggingType(type);
  };

  const handleCanvasDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleCanvasDragLeave = () => {
    setIsDragOver(false);
  };

  const handleCanvasDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    const templateDataStr = e.dataTransfer.getData("template_data");
    if (templateDataStr) {
      try {
        const template: any = JSON.parse(templateDataStr);
        if (!template.builder_fields || template.builder_fields.length === 0) {
          toast.error("Template tidak memiliki fields");
          return;
        }

        // Convert builder_fields to blocks and append to existing blocks
        // Template blocks are NEW (no builder_field_id), existing blocks have builder_field_id
        const loadedBlocks = template.builder_fields.map((f: any, idx: number) => {
          // Defensive: ensure content is never null/empty/invalid
          const rawContent = f.content;
          const strContent = String(rawContent ?? "");
          const safeContent =
            rawContent != null &&
            rawContent !== undefined &&
            strContent.trim() !== "" &&
            strContent.toLowerCase() !== "null" &&
            strContent.toLowerCase() !== "undefined"
              ? rawContent
              : " ";
          return {
            id: `block_${Date.now()}_${idx}`,
            builder_field_id: null, // New blocks from template don't have ID yet
            type: f.type,
            content: safeContent,
            order: blocks.length + idx,
            points: f.points ?? 0,
            is_locked: f.is_locked ?? false, // Default: mahasiswa bisa isi (mode edit)
          };
        });

        // Append template blocks to existing blocks (not replace)
        const newBlocks = [...blocks, ...loadedBlocks];
        setBlocks(newBlocks);
        setActiveBlockId(loadedBlocks[0]?.id || null);
        toast.success("Template diterapkan ke canvas");
      } catch (error) {
        console.error("Failed to apply template:", error);
        toast.error("Gagal memuat template");
      }
      return;
    }

    if (!draggingType) return;

    // Support both new types (file, longtext) and legacy types (file_upload, long_text)
    const isFileUpload =
      draggingType === "file_upload" || draggingType === "file";

    const newBlock: Block = {
      id: `block_${Date.now()}`,
      type: draggingType,
      content: isFileUpload
        ? JSON.stringify({ uploadedFileName: "", uploadedFileUrl: "" })
        : "",
      order: blocks.length,
      points: 0, // Default: 0, user must set points if is_locked is false
      is_locked: false, // Default: mahasiswa bisa isi (mode edit)
    };
    setBlocks([...blocks, newBlock]);
    setActiveBlockId(newBlock.id);
    setDraggingType(null);
    toast.success(`Block ditambahkan`);
  };

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const srcIdx = result.source.index;
    const dstIdx = result.destination.index;
    if (srcIdx === dstIdx) return;

    const newBlocks = [...blocks];
    const [moved] = newBlocks.splice(srcIdx, 1);
    newBlocks.splice(dstIdx, 0, moved);
    setBlocks(newBlocks.map((b, i) => ({ ...b, order: i })));
  };

  const handleAddBlock = (type: BlockType) => {
    const isFileUpload = type === "file_upload" || type === "file";

    const newBlock: Block = {
      id: `block_${Date.now()}`,
      builder_field_id: null, // New blocks don't have ID yet
      type,
      content: isFileUpload
        ? JSON.stringify({ uploadedFileName: "", uploadedFileUrl: "" })
        : "",
      order: blocks.length,
      points: 0, // Default: 0, user must set points if is_locked is false
      is_locked: false, // Default: mahasiswa bisa isi (mode edit)
    };
    setBlocks([...blocks, newBlock]);
    setActiveBlockId(newBlock.id);
    toast.success(`Block ditambahkan`);
  };

  const handleUpdateBlock = (updated: Block) => {
    setBlocks(blocks.map((b) => (b.id === updated.id ? updated : b)));
  };

  const handleDeleteBlock = (id: string) => {
    setBlocks(blocks.filter((b) => b.id !== id));
    if (activeBlockId === id) setActiveBlockId(null);
    toast.success("Block dihapus");
  };


  const handleFileUpload = async (blockId: string, file: File) => {
    const block = blocks.find((b) => b.id === blockId);
    if (!block) {
      console.error("[handleFileUpload] Block not found:", blockId);
      toast.error("Block tidak ditemukan");
      return;
    }
    try {
      const uploadResult = await uploadFile(file);
      // API returns flat response: { url, file_name, file_size, mime_type }
      const data = uploadResult;
      console.log("[handleFileUpload] Upload result:", data, "block.content before:", block.content);

      // Parse existing content or initialize with label
      let config: Record<string, any> = {};
      if (block.content) {
        try {
          config = JSON.parse(block.content);
        } catch {
          config = { label: block.content };
        }
      }

      // Update config with uploaded file data
      config.uploadedFileName = data.file_name || file.name;
      config.uploadedFileUrl = data.url || "";

      const newContent = JSON.stringify(config);
      console.log("[handleFileUpload] New content:", newContent);

      handleUpdateBlock({ ...block, content: newContent });
      toast.success(`File "${file.name}" berhasil diupload`);
    } catch (err: any) {
      console.error("[handleFileUpload] Upload failed:", err);
      toast.error("Gagal mengupload file: " + (err?.message || "Unknown error"));
    }
  };

  const handleSave = async () => {
    const totalPoints = blocks.reduce((sum, block) => sum + (block.points || 0), 0);
    if (totalPoints !== 100) {
      toast.error(`Total poin harus 100, sekarang: ${totalPoints}`);
      setIsSaving(false);
      return;
    }

    setIsSaving(true);
    try {
      const fileUploadBlock = blocks.find((b) => b.type === "file" || b.type === "file_upload");
      let config: FileUploadConfig = { uploadedFileName: "", uploadedFileUrl: "" };
      if (fileUploadBlock?.content) {
        try {
          config = JSON.parse(fileUploadBlock.content);
        } catch {
          config = { uploadedFileName: "", uploadedFileUrl: "" };
        }
      }

      // Sanitize blocks before sending — pastikan semua block punya content valid
      const sanitizedBlocks = blocks.map((block) => {
        const isFileType = block.type === "file" || block.type === "file_upload";
        if (isFileType) {
          let fileConfig: Record<string, any> = {};
          try {
            fileConfig = JSON.parse(block.content);
          } catch {}

          // Kalau file belum diupload, pastikan content tetap valid JSON
          if (!fileConfig.uploadedFileUrl && !fileConfig.uploadedFileName) {
            return {
              ...block,
              content: JSON.stringify({ uploadedFileName: "", uploadedFileUrl: "" }),
            };
          }
        }
        // Pastikan longtext tidak kirim content kosong
        if ((block.type === "longtext" || block.type === "long_text") && !block.content?.trim()) {
          return { ...block, content: "-" };
        }
        return block;
      });

      await onSave({ title, blocks: sanitizedBlocks, config, startTime, deadline, assignmentType: selectedType });
    } finally {
      setIsSaving(false);
    }
  };

return (
    <>
      {/* Builder Header with Buttons */}
      {showHeaderButtons && (
        <div className="flex items-center justify-end mb-4 gap-2">
          <button
            type="button"
            onClick={() => onPreview ? onPreview({ title, blocks, startTime, deadline }) : setShowPreview(true)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-[8px] text-xs font-medium text-gray-600 hover:bg-gray-50 transition-all"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="16px"
              viewBox="0 0 24 24"
              width="16px"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            Preview
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 border border-gray-300 rounded-[8px] text-xs font-medium text-gray-600 hover:bg-gray-50 transition-all"
            >
              Batal
            </button>
          )}
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 px-4 py-2 bg-primary1 hover:bg-primary2 text-white rounded-[8px] text-xs font-semibold transition-all shadow-sm disabled:opacity-50"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="16px"
              viewBox="0 0 24 24"
              width="16px"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" />
              <polyline points="17 21 17 13 7 13 7 21" />
              <polyline points="7 3 7 8 15 8" />
            </svg>
            {isSaving ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      )}

      {/* Builder Body */}
      <div className="flex gap-4 h-[calc(100vh-140px)] overflow-hidden">

        {/* LEFT: TOOLBOX SIDEBAR */}
        <ToolboxSidebar
          category={category}
          courseId={courseId}
          subSectionId={subSectionId}
          onDragStart={(type) => handleToolDragStart(type as BlockType)}
          onAddComponent={(type) => handleAddBlock(type as BlockType)}
          onApplyTemplate={(template) => {
            if (template.builder_fields && template.builder_fields.length > 0) {
              const loadedBlocks = template.builder_fields.map((f: any, idx: number) => {
                const rawContent = f.content;
                const strContent = String(rawContent ?? "");
                const safeContent =
                  rawContent != null &&
                  rawContent !== undefined &&
                  strContent.trim() !== "" &&
                  strContent.toLowerCase() !== "null" &&
                  strContent.toLowerCase() !== "undefined"
                    ? rawContent
                    : " ";
                return {
                  id: `block_${Date.now()}_${idx}`,
                  builder_field_id: null,
                  type: f.type,
                  content: safeContent,
                  order: blocks.length + idx,
                  points: f.points ?? 0,
                };
              });
              const newBlocks = [...blocks, ...loadedBlocks];
              setBlocks(newBlocks);
              setActiveBlockId(loadedBlocks[0]?.id || null);
              toast.success("Template diterapkan ke canvas");
            }
          }}
          onApplyTemplateSuccess={handleApplyTemplateSuccess}
        />

        {/* CENTER: CANVAS - sticky header + scrollable content */}
        <div className="flex-1 min-w-0 flex flex-col h-full">

          {/* ONLY "Canvas Tugas" STICKY */}
          <div className="flex-shrink-0 bg-white rounded-[12px] shadow-sm border border-[#e2e8f0] p-4 mb-3">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-bold text-primary1 text-lg">Canvas Tugas</h3>
                <p className="text-xs text-neutral3 mt-0.5">Seret komponen untuk mengubah urutan</p>
              </div>
            </div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ketik judul tugas di sini..."
              className="w-full border border-[#e2e8f0] rounded-[8px] px-3 py-2 text-sm text-primary1 outline-none focus:border-primary1 transition-colors"
            />
          </div>

          {/* SCROLLABLE AREA - includes Jadwal and Blocks */}
          <div className="flex-1 overflow-y-auto min-h-0">

            {/* Schedule Settings Card */}
            <div className="bg-white rounded-[12px] shadow-sm border border-[#e2e8f0] p-4 mb-3">
              <div className="flex items-center gap-2 mb-3">
                <svg
                  className="w-4 h-4 text-gray-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <h4 className="text-sm font-semibold text-gray-700">
                  Jadwal Pengerjaan
                  <span className="ml-2 text-xs font-normal text-gray-500">
                    (Opsional)
                  </span>
                </h4>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-[#6b7280] uppercase tracking-wider block mb-1.5">
                    Mulai
                  </label>
                  <input
                    type="datetime-local"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full border border-[#e2e8f0] rounded-[8px] px-3 py-2 text-sm text-primary1 outline-none focus:border-primary1 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#6b7280] uppercase tracking-wider block mb-1.5">
                    Selesai
                  </label>
                  <input
                    type="datetime-local"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full border border-[#e2e8f0] rounded-[8px] px-3 py-2 text-sm text-primary1 outline-none focus:border-primary1 transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Drop Zone when no blocks */}
            {blocks.length === 0 && (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOver(true);
                }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={handleCanvasDrop}
                className={`border-2 border-dashed rounded-[12px] py-4 text-center text-xs transition-all ${
                  isDragOver && draggingType
                    ? "border-[#1E3A8A] bg-[#f0f5fe] text-[#1E3A8A]"
                    : "border-[#e2e8f0] text-[#888888] hover:border-[#1E3A8A]/50"
                }`}
              >
                <svg
                  className="w-5 h-5 mx-auto mb-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                >
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                {isDragOver ? "Lepaskan di sini" : "Drag komponen ke sini"}
              </div>
            )}

            {/* DnD blocks */}
            <DragDropContext onDragEnd={handleDragEnd}>
              <Droppable droppableId="canvas-blocks">
                {(provided) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    onDragOver={handleCanvasDragOver}
                    onDragLeave={handleCanvasDragLeave}
                    onDrop={handleCanvasDrop}
                    className={`rounded-[12px] transition-all ${
                      isDragOver && draggingType
                        ? "bg-blue-50 border-2 border-blue-500"
                        : ""
                    }`}
                  >
                    {blocks.map((block, index) => (
                      <Draggable
                        key={block.id}
                        draggableId={block.id}
                        index={index}
                      >
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            onClick={() => setActiveBlockId(block.id)}
                            className={`w-full bg-white rounded-[12px] shadow-sm border border-[#e2e8f0] p-4 mb-3 transition-all flex items-start gap-3 ${
                              activeBlockId === block.id
                                ? "border-blue-500 shadow-md"
                                : "hover:border-blue-500/50"
                            } ${snapshot.isDragging ? "shadow-lg opacity-90" : "cursor-pointer"}`}
                          >
                            <div
                              {...provided.dragHandleProps}
                              className="text-gray-400 cursor-grab flex-shrink-0 mt-0.5"
                            >
                              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                <circle cx="9" cy="5" r="1.5" />
                                <circle cx="15" cy="5" r="1.5" />
                                <circle cx="9" cy="12" r="1.5" />
                                <circle cx="15" cy="12" r="1.5" />
                                <circle cx="9" cy="19" r="1.5" />
                                <circle cx="15" cy="19" r="1.5" />
                              </svg>
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs font-semibold">
                                    #{index + 1}
                                  </span>
                                  <p className="font-semibold text-gray-700 text-sm capitalize">
                                    {block.type.replace("_", " ")}
                                  </p>
                                </div>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteBlock(block.id);
                                  }}
                                  className="p-1.5 rounded-md bg-red-50 text-red-500 hover:bg-red-100 transition-all"
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    height="14px"
                                    viewBox="0 0 24 24"
                                    width="14px"
                                    fill="none"
                                    stroke="#ef4444"
                                    strokeWidth="2"
                                  >
                                    <polyline points="3 6 5 6 21 6" />
                                    <path d="M19 6l-1 14H6L5 6" />
                                    <path d="M9 6V4h6v2" />
                                  </svg>
                                </button>
                              </div>
                              <BlockPreview block={block} onUpload={handleFileUpload} />
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>

            {/* Drop Zone when blocks exist */}
            {blocks.length > 0 && (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOver(true);
                }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={handleCanvasDrop}
                className={`border-2 border-dashed rounded-[12px] py-4 text-center text-xs transition-all ${
                  isDragOver && draggingType
                    ? "border-blue-500 bg-blue-50 text-blue-600"
                    : "border-[#e2e8f0] text-[#888888] hover:border-blue-500/50"
                }`}
              >
                <svg
                  className="w-5 h-5 mx-auto mb-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                >
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                {isDragOver ? "Lepaskan di sini" : "Drag blok ke sini"}
              </div>
            )}

          </div>
          {/* END SCROLLABLE BLOCKS AREA */}

        </div>
        {/* END CENTER CANVAS */}

        {/* RIGHT: PROPERTIES PANEL */}
        <div className="w-72 bg-white rounded-[12px] shadow-sm border border-[#e2e8f0] flex-shrink-0 sticky top-0 h-[calc(100vh-140px)] flex flex-col overflow-hidden">
          {/* Assignment Type Configuration - for kelas */}
          {showConfigPanel && (
            <div className="px-4 pt-4 pb-3 border-b border-[#e2e8f0]">
              <p className="text-xs font-bold text-[#888888] uppercase tracking-wider">Tipe Penugasan</p>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value as "task" | "uts" | "uas")}
                className="w-full mt-2 border border-[#e2e8f0] rounded-[8px] px-3 py-2 text-sm text-primary1 outline-none focus:border-primary1 transition-colors bg-white"
              >
                <option value="task">Tugas</option>
                <option value="uts">UTS</option>
                <option value="uas">UAS</option>
              </select>
            </div>
          )}

          <div className="px-4 pt-4 pb-3 border-b border-[#e2e8f0]">
            <p className="text-xs font-bold text-[#888888] uppercase tracking-wider">Komponen</p>
            <p className="text-sm font-medium text-primary1 mt-0.5 capitalize">
              {activeBlock ? activeBlock.type.replace("_", " ") : "Belum dipilih"}
            </p>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {!activeBlock ? (
              <div className="flex flex-col items-center text-center pt-6">
                <svg
                  className="w-10 h-10 text-[#e2e8f0] mb-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <path d="M9 3v18M15 3v18M3 9h18M3 15h18" />
                </svg>
                <p className="text-xs text-[#888888] leading-relaxed">
                  Klik komponen di canvas untuk mengedit propertinya
                </p>
              </div>
            ) : (
              <div>
                {activeBlock.type === "file" && (
                  <>
                    {/* Points Input */}
                    <div className="pt-0 border-t border-gray-100">
                      <label className="text-xs font-medium text-[#6b7280] uppercase tracking-wider block mb-1.5">
                        Poin
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={activeBlock.points}
                        onChange={(e) =>
                          handleUpdateBlock({
                            ...activeBlock,
                            points: parseInt(e.target.value) || 0,
                          })
                        }
                        disabled={activeBlock.is_locked}
                        placeholder={activeBlock.is_locked ? "0 (terkunci)" : "0-100"}
                        className="w-full border border-[#e2e8f0] rounded-[8px] px-3 py-2 text-sm text-primary1 outline-none focus:border-primary1 transition-colors mb-1 disabled:bg-gray-100 disabled:text-gray-400"
                      />
                      <p className="text-[10px] text-gray-400">
                        {activeBlock.is_locked
                          ? "Poin otomatis 0 karena komponen terkunci"
                          : "Masukkan poin (0-100). Total semua poin harus 100."}
                      </p>
                    </div>

                    {/* is_locked Toggle */}
                    <div className="mt-4 pt-3 border-t border-gray-100">
                      <label className="flex items-center justify-between cursor-pointer">
                        <div>
                          <p className="text-xs font-medium text-gray-700">Kunci Komponen</p>
                          <p className="text-[10px] text-gray-400 mt-0.5">
                            {activeBlock.is_locked
                              ? "Mode terkunci – hanya ditampilkan ke mahasiswa"
                              : "Mode edit – mahasiswa dapat mengisi komponen ini"}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const newLocked = !activeBlock.is_locked;
                            handleUpdateBlock({
                              ...activeBlock,
                              is_locked: newLocked,
                              points: newLocked ? 0 : activeBlock.points,
                            });
                          }}
                          className={`relative w-11 h-6 rounded-full transition-colors ${
                            activeBlock.is_locked ? "bg-red-400" : "bg-green-400"
                          }`}
                        >
                          <span
                            className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                              activeBlock.is_locked ? "translate-x-5" : "translate-x-0"
                            }`}
                          />
                        </button>
                      </label>
                    </div>
                  </>
                )}

                {activeBlock.type === "longtext" && (
                  <>
                    <label className="text-xs font-medium text-[#6b7280] uppercase tracking-wider block mb-1.5">
                      Instruksi / Tugas
                    </label>
                    <textarea
                      value={activeBlock.content}
                      onChange={(e) =>
                        handleUpdateBlock({ ...activeBlock, content: e.target.value })
                      }
                      placeholder="Ketik instruksi/tugas untuk mahasiswa..."
                      className="w-full border border-[#e2e8f0] rounded-[8px] px-3 py-2 text-sm text-primary1 outline-none focus:border-primary1 transition-colors resize-none"
                      rows={4}
                    />

                    {/* Points Input */}
                    <div className="mt-4 pt-3 border-t border-gray-100">
                      <label className="text-xs font-medium text-[#6b7280] uppercase tracking-wider block mb-1.5">
                        Poin
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={activeBlock.points}
                        onChange={(e) =>
                          handleUpdateBlock({
                            ...activeBlock,
                            points: parseInt(e.target.value) || 0,
                          })
                        }
                        disabled={activeBlock.is_locked}
                        placeholder={activeBlock.is_locked ? "0 (terkunci)" : "0-100"}
                        className="w-full border border-[#e2e8f0] rounded-[8px] px-3 py-2 text-sm text-primary1 outline-none focus:border-primary1 transition-colors mb-1 disabled:bg-gray-100 disabled:text-gray-400"
                      />
                      <p className="text-[10px] text-gray-400">
                        {activeBlock.is_locked
                          ? "Poin otomatis 0 karena komponen terkunci"
                          : "Masukkan poin (0-100). Total semua poin harus 100."}
                      </p>
                    </div>

                    {/* is_locked Toggle */}
                    <div className="mt-4 pt-3 border-t border-gray-100">
                      <label className="flex items-center justify-between cursor-pointer">
                        <div>
                          <p className="text-xs font-medium text-gray-700">Kunci Komponen</p>
                          <p className="text-[10px] text-gray-400 mt-0.5">
                            {activeBlock.is_locked
                              ? "Mode terkunci – hanya ditampilkan ke mahasiswa"
                              : "Mode edit – mahasiswa dapat mengisi komponen ini"}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const newLocked = !activeBlock.is_locked;
                            handleUpdateBlock({
                              ...activeBlock,
                              is_locked: newLocked,
                              points: newLocked ? 0 : activeBlock.points,
                            });
                          }}
                          className={`relative w-11 h-6 rounded-full transition-colors ${
                            activeBlock.is_locked ? "bg-red-400" : "bg-green-400"
                          }`}
                        >
                          <span
                            className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                              activeBlock.is_locked ? "translate-x-5" : "translate-x-0"
                            }`}
                          />
                        </button>
                      </label>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
        {/* END RIGHT PROPERTIES PANEL */}

      </div>
      {/* END BUILDER BODY */}

      {/* Preview Modal */}
      {showPreview && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[9999] p-4 overflow-y-auto">
          <div className="bg-white rounded-[12px] w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-[#e2e8f0]">
              <h3 className="text-lg font-bold text-primary1">Preview Tugas</h3>
              <button
                type="button"
                onClick={() => setShowPreview(false)}
                className="p-2 hover:bg-gray-100 rounded-[8px] transition-colors text-gray-500 hover:text-gray-700"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto bg-[#F1F4F9] p-4">
              {/* Main Preview Panel - matches HTML design */}
              <div className="bg-white rounded-[14px] border border-[#E5E7EB] overflow-hidden shadow-sm">

                {/* 1. HERO SECTION */}
                <div className="px-5 pt-5 pb-4 border-l-4 border-[#1B3A6B] bg-gradient-to-br from-[#F8FAFF] to-white">
                  {/* Badge + Title */}
                  <div className="flex items-center justify-between flex-wrap gap-2 mb-[10px]">
                    <div className="inline-flex items-center gap-[5px] text-[11px] font-bold uppercase tracking-[.07em] text-[#2550A0] bg-[#EEF3FB] border border-[#C7D9F5] px-[10px] py-[3px] rounded-full">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="w-3 h-3">
                        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                        <polyline points="14 2 14 8 20 8"/>
                      </svg>
                      Tugas
                    </div>
                    <div className="inline-flex items-center gap-[6px] text-[11.5px] font-semibold text-[#92400E] bg-[#FEF3C7] border border-[#FCD34D] px-[11px] py-[4px] rounded-full">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                      </svg>
                      Mode Preview Admin
                    </div>
                  </div>
                  <h1 className="text-[20px] font-extrabold text-[#1B3A6B] tracking-[-0.3px] leading-[1.3] mb-3">
                    {title || <span className="text-gray-300 italic">Tanpa Judul</span>}
                  </h1>
                  {/* Meta row */}
                  <div className="flex flex-wrap gap-2 items-center">
                    {startTime && (
                      <div className="inline-flex items-center gap-[5px] text-[12px] text-[#6B7280] bg-[#F1F4F9] border border-[#E5E7EB] px-[10px] py-[4px] rounded-full">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3 h-3">
                          <rect x="3" y="4" width="18" height="18" rx="2"/>
                          <line x1="16" y1="2" x2="16" y2="6"/>
                          <line x1="8" y1="2" x2="8" y2="6"/>
                          <line x1="3" y1="10" x2="21" y2="10"/>
                        </svg>
                        Diberikan: {new Date(startTime).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "short", year: "numeric" })} · {new Date(startTime).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
                      </div>
                    )}
                    {deadline && (
                      <div className="inline-flex items-center gap-[5px] text-[12px] font-bold text-[#92400E] bg-[#FEF6E4] border border-[#FBBF24] px-[10px] py-[4px] rounded-full">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-3 h-3">
                          <circle cx="12" cy="12" r="10"/>
                          <polyline points="12 6 12 12 16 14"/>
                        </svg>
                        Deadline: {new Date(deadline).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "short", year: "numeric" })} · {new Date(deadline).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
                      </div>
                    )}
                  </div>
                </div>

                {/* 2. SECTION SOAL */}
                {(() => {
                  // Extract soal from first LONG_TEXT block with is_locked: true
                  const soalBlock = blocks.find(b => (b.type === "longtext" || b.type === "long_text") && b.is_locked === true);
                  const soalContent = soalBlock?.content || "";
                  return (
                    <div className="px-[1.75rem] py-5 border-t border-[#E5E7EB]">
                      <div className="text-[10.5px] font-bold uppercase tracking-widest text-[#9CA3AF] mb-[10px]">Soal</div>
                      <div className="text-[13.5px] text-[#374151] leading-[1.75]">
                        {soalContent ? (
                          <p className="whitespace-pre-wrap">{soalContent}</p>
                        ) : (
                          <p className="text-gray-300 italic">Soal belum diisi</p>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {/* 3. SECTION DESKRIPSI */}
                {(() => {
                  // Extract deskripsi from LONG_TEXT block with is_locked: false
                  const descBlock = blocks.find(b => (b.type === "longtext" || b.type === "long_text") && b.is_locked === false);
                  const deskripsiContent = descBlock?.content || "";
                  return (
                    <div className="px-[1.75rem] py-5 border-t border-[#E5E7EB]">
                      <div className="text-[10.5px] font-bold uppercase tracking-widest text-[#9CA3AF] mb-[10px]">Deskripsi</div>
                      <div className="text-[13.5px] text-[#374151] leading-[1.75]">
                        {deskripsiContent ? (
                          <p className="whitespace-pre-wrap">{deskripsiContent}</p>
                        ) : (
                          <p className="text-gray-300 italic">Deskripsi belum diisi</p>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {/* 4. SECTION KOMPONEN BUILDER (DYNAMIC) */}
                <div className="px-[1.75rem] py-5 border-t border-[#E5E7EB]">
                  <div className="text-[10.5px] font-bold uppercase tracking-widest text-[#9CA3AF] mb-3">Lampiran & Komponen</div>
                  {blocks.length === 0 ? (
                    <div className="flex flex-col items-center py-6 text-center">
                      <svg className="w-10 h-10 text-gray-300 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                        <path d="M9 12h6M9 16h6M9 8h6M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z"/>
                      </svg>
                      <p className="text-sm text-gray-400">Belum ada komponen</p>
                    </div>
                  ) : (
                    <div className="space-y-0">
                      {blocks.map((block, index) => {
                        const isLastBlock = index === blocks.length - 1;
                        return (
                          <div key={block.id} className={!isLastBlock ? "border-b border-gray-100 py-3" : "py-3"}>
                            {/* Block content - using switch-case like existing */}
                            {block.type === "file" && (() => {
                              const fileConfig = JSON.parse(block.content || "{}");
                              const isLocked = block.is_locked ?? true;
                              if (isLocked && fileConfig.uploadedFileName) {
                                return (
                                  <div className="flex items-center gap-3 bg-blue-50 border border-blue-200 rounded-lg px-4 py-3">
                                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                      <svg className="w-5 h-5 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                                        <polyline points="14 2 14 8 20 8"/>
                                      </svg>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-sm font-medium text-blue-700 truncate">{fileConfig.uploadedFileName}</p>
                                      <p className="text-xs text-blue-600">File Ketentuan</p>
                                    </div>
                                    {fileConfig.uploadedFileUrl && (
                                      <a href={fileConfig.uploadedFileUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 p-2">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                                          <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/>
                                        </svg>
                                      </a>
                                    )}
                                  </div>
                                );
                              }
                              if (isLocked) {
                                return (
                                  <div className="min-h-[72px] border border-dashed border-gray-300 rounded-lg px-4 py-3 text-center bg-gray-50 flex flex-col items-center justify-center">
                                    <svg className="w-8 h-8 text-gray-400 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                                      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
                                      <polyline points="17 8 12 3 7 8"/>
                                      <line x1="12" y1="3" x2="12" y2="15"/>
</svg>
                                    <span className="text-xs text-gray-400">Belum ada file ketentuan</span>
                                  </div>
                                );
                              }
                              return (
                                <div className="flex items-center gap-2 text-gray-600 bg-gray-50 border border-dashed border-gray-300 rounded-lg px-4 py-3">
                                  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
                                    <polyline points="17 8 12 3 7 8"/>
                                    <line x1="12" y1="3" x2="12" y2="15"/>
                                  </svg>
                                  <span>{fileConfig.label || "Upload file"}</span>
                                </div>
                              );
                            })()}
                            {block.type === "longtext" && (
                              <div className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-gray-400 italic min-h-[60px] flex items-center">
                                {block.is_locked ? block.content : "Ketik jawaban di sini..."}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* 5. SECTION PENGUMPULAN TUGAS */}
                <div className="px-[1.75rem] py-5 border-t border-[#E5E7EB]">
                  <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
                    <div className="text-[10.5px] font-bold uppercase tracking-widest text-[#9CA3AF]">Pengumpulan tugas</div>
                    <div className="inline-flex items-center gap-[6px] text-[11.5px] font-semibold text-[#92400E] bg-[#FEF6E4] border border-[#FBBF24] px-[12px] py-[5px] rounded-full">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-3.5 h-3.5">
                        <circle cx="12" cy="12" r="10"/>
                        <line x1="12" y1="8" x2="12" y2="12"/>
                        <line x1="12" y1="16" x2="12.01" y2="16"/>
                      </svg>
                      Hanya oleh mahasiswa
                    </div>
                  </div>

                  {/* Upload zone - disabled */}
                  <div className="border-2 border-dashed border-[#D1D5DB] rounded-[10px] px-4 py-6 text-center bg-[#F1F4F9] pointer-events-none select-none opacity-60 mb-4">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7 text-[#9CA3AF] mx-auto mb-[7px]">
                      <polyline points="16 16 12 12 8 16"/>
                      <line x1="12" y1="12" x2="12" y2="21"/>
                      <path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3"/>
                    </svg>
                    <p className="text-[13px] font-semibold text-[#6B7280]">Klik upload atau drag& drop</p>
                    <small className="text-[11px] text-[#9CA3AF]">.pdf, .doc, .docx · maks. 10 MB</small>
                  </div>

                  {/* Divider */}
                  <div className="h-[1px] bg-[#E5E7EB] my-4"></div>

                  {/* Komentar - disabled */}
                  <div className="text-[10.5px] font-bold uppercase tracking-widest text-[#9CA3AF] mb-[6px]">
                    Komentar untuk dosen <span className="text-[10px] font-medium tracking-normal normal-case">(opsional)</span>
                  </div>
                  <textarea
                    placeholder="Catatan revisi, kendala, dsb..."
                    disabled
                    className="w-full border border-[#E5E7EB] rounded-[8px] px-[11px] py-[9px] text-[13px] text-[#9CA3AF] bg-[#F1F4F9] pointer-events-none leading-[1.55] resize-none min-h-[64px]"
                    rows={3}
                  />
                </div>

              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TugasFormBuilder;