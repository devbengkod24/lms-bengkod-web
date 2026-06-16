
"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import dynamic from "next/dynamic";
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from "@hello-pangea/dnd";
import { toast } from "react-toastify";
import ToolboxSidebar, { BlockType, type Template } from "./ToolboxSidebar";
import ImagePickerModal from "./ImagePickerModal";
import {
  FIELD_TYPE_LABELS,
  getAdminDetailSubSection,
  getAdminDetailSection,
  getAdminDetailSubSubSection,
} from "@/app/api/admin/course";
import { marked } from "marked";

const MDEditor = dynamic(() => import("@uiw/react-md-editor"), { ssr: false });

// ==================== TYPES ====================
export type ArticleBlockType =
  | "richtext"
  | "image"
  | "video"
  | "file"
  | "rich_text"
  | "file_upload"
  | "voice";

interface Block {
  id: string;
  builder_field_id?: number | null; // Original ID from backend (null for new blocks)
  type: ArticleBlockType;
  content: string;
  order: number;
  altText?: string;
  caption?: string;
  alignment?: "left" | "center" | "right";
  width?: "auto" | "custom";
  widthValue?: string;
  displayName?: string;
  uploadInstruction?: string;
  allowedFileTypes?: string[];
  maxFileSize?: string;
}

interface ArticleFormBuilderProps {
  initialTitle?: string;
  initialBlocks?: Block[];
  courseId?: string;
  itemId?: string;
  subSectionId?: string;
  parentSectionId?: string; // sectionId from URL params - used to determine if this is sub-sub-section
  category?: "quiz" | "article" | "task";
  isSectionLevel?: boolean; // true when editing section-level article
  onSave: (data: { title: string; blocks: Block[] }) => void;
  onCancel?: () => void;
  showHeaderButtons?: boolean;
}

const RichTextIcon = () => (
  <svg
    className="w-4 h-4"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
    strokeWidth={2}
  >
    <path d="M4 6h16M4 12h16M4 18h8" />
  </svg>
);

const ImageIcon = () => (
  <svg
    className="w-4 h-4"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
    strokeWidth={2}
  >
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <polyline points="21 15 16 10 5 21" />
  </svg>
);

const VideoIcon = () => (
  <svg
    className="w-4 h-4"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
    strokeWidth={2}
  >
    <polygon points="5 3 19 12 5 21 5 3" />
  </svg>
);

const DragHandle = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
    <circle cx="9" cy="5" r="1.5" />
    <circle cx="15" cy="5" r="1.5" />
    <circle cx="9" cy="12" r="1.5" />
    <circle cx="15" cy="12" r="1.5" />
    <circle cx="9" cy="19" r="1.5" />
    <circle cx="15" cy="19" r="1.5" />
  </svg>
);

const FileUploadIcon = () => (
  <svg
    className="w-6 h-6"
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

// ==================== BLOCK PREVIEW ====================
function BlockPreview({
  block,
  onUpdate,
  onOpenImagePicker,
}: {
  block: Block;
  onUpdate?: (content: string) => void;
  onOpenImagePicker?: (blockId: string) => void;
}) {
  const bodyMinHeight = "min-h-[72px]";
  const isRichText = block.type === "rich_text" || block.type === "richtext";
  const isImage = block.type === "image";
  const isVideo = block.type === "video";
  const isFileUpload = block.type === "file_upload" || block.type === "file";

  if (isRichText) {
    return (
      <div className="mt-2">
        <div className="space-y-2" data-color-mode="light">
          <MDEditor
            value={
              block.content || "## Judul\n\nTulis konten artikel di sini..."
            }
            preview="edit"
            hideToolbar={false}
            visibleDragbar={false}
            style={{ borderRadius: "8px", minHeight: "140px" }}
            className="bg-white"
            textareaProps={{ placeholder: "Tulis konten artikel di sini..." }}
            onChange={(val) => onUpdate?.(val || "")}
          />
        </div>
      </div>
    );
  }
  if (isImage) {
    return (
      <div
        className={`w-full mt-2`}
      >
        {block.content ? (
          <div
            className="cursor-pointer rounded-lg overflow-hidden border border-gray-200 hover:border-blue-400 transition-all"
            onClick={() => onOpenImagePicker?.(block.id)}
          >
            <img
              src={block.content}
              alt={block.caption || "Gambar artikel"}
              className="w-full object-cover max-h-96"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            {block.caption && (
              <p className="text-xs text-center px-2 py-1.5 bg-gray-50 text-gray-600">
                {block.caption}
              </p>
            )}
          </div>
        ) : (
          <div
            className="cursor-pointer bg-[#f0f5fe] rounded-lg border border-gray-200 hover:border-blue-400 transition-all flex flex-col items-center justify-center py-12"
            onClick={() => onOpenImagePicker?.(block.id)}
          >
            <svg
              className="w-8 h-8 text-gray-400 mb-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
            >
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
            <p className="text-sm text-gray-500">Klik untuk pilih gambar</p>
          </div>
        )}
      </div>
    );
  }
  if (isVideo) {
    const isYouTube =
      block.content.includes("youtube.com") ||
      block.content.includes("youtu.be");
    return (
      <div
        className={`w-full ${block.content ? "min-h-[200px]" : bodyMinHeight} bg-blue-50 rounded-lg flex flex-col items-center justify-center mt-2 text-gray-400 text-sm border border-gray-200`}
      >
        {block.content ? (
          isYouTube ? (
            <iframe
              src={block.content
                .replace("watch?v=", "embed/")
                .replace("youtu.be/", "www.youtube.com/embed/")}
              className="w-full h-[320px] rounded-md"
              allowFullScreen
            />
          ) : (
            <div className="cursor-pointer w-full h-12 bg-[#f0f5fe] rounded-[6px] flex items-center justify-center mt-2 text-[#888888] text-xs gap-1.5">
              <svg
                className="w-3 h-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
              >
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              <span>Paste URL video</span>
            </div>
          )
        ) : (
          <div className="cursor-pointer w-full h-12 bg-[#f0f5fe] rounded-[6px] flex items-center justify-center mt-2 text-[#888888] text-xs gap-1.5">
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
            >
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
            <span>Paste URL video</span>
          </div>
        )}
      </div>
    );
  }
  if (isFileUpload) {
    return (
      <div
        className={`w-full ${bodyMinHeight} bg-blue-50 rounded-lg flex flex-col items-center justify-center mt-2 text-gray-400 text-sm border border-gray-200`}
      >
        <FileUploadIcon />
        <span className="text-gray-400 text-sm mt-1">
          Klik atau drop file di sini
        </span>
        {block.uploadInstruction && (
          <span className="text-xs text-gray-500 mt-1 truncate max-w-full px-2">
            {block.uploadInstruction}
          </span>
        )}
      </div>
    );
  }
  if (block.type === "voice") {
    // Check URL types
    const isGoogleDrive =
      block.content.includes("drive.google.com") ||
      block.content.includes("googledrive.com");
    const isSoundCloud = block.content.includes("soundcloud.com");
    const isMixcloud = block.content.includes("mixcloud.com");
    const isYouTube =
      block.content.includes("youtube.com") ||
      block.content.includes("youtu.be");

    // Get embed URL based on type
    const getEmbedUrl = (url: string) => {
      if (isGoogleDrive) {
        if (url.includes("drive.google.com/file/d/")) {
          const fileId = url.split("/file/d/")[1]?.split("/")[0];
          return `https://drive.google.com/file/d/${fileId}/preview`;
        }
        if (url.includes("drive.google.com/open?id=")) {
          const fileId = url.split("id=")[1]?.split("&")[0];
          return `https://drive.google.com/file/d/${fileId}/preview`;
        }
      }
      if (isSoundCloud) {
        return `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&color=%2300FF00&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=false`;
      }
      if (isMixcloud) {
        return `${url.replace("www.mixcloud.com", "mixcloud.com/oembed")}`;
      }
      if (isYouTube) {
        if (url.includes("youtube.com/watch")) {
          const videoId = new URL(url).searchParams.get("v");
          return `https://www.youtube.com/embed/${videoId}?autoplay=0&controls=1&disablekb=1&enablejsapi=1&modestbranding=1&rel=0`;
        }
        if (url.includes("youtu.be/")) {
          const videoId = url.split("youtu.be/")[1]?.split("?")[0];
          return `https://www.youtube.com/embed/${videoId}?autoplay=0&controls=1&disablekb=1&enablejsapi=1&modestbranding=1&rel=0`;
        }
      }
      return url;
    };

    // For SoundCloud/Mixcloud - use oEmbed iframe approach
    const isOEmbed = isMixcloud;

    return (
      <div
        className={`w-full ${block.content ? "min-h-[80px]" : bodyMinHeight} bg-blue-50 rounded-lg flex flex-col items-center justify-center mt-2 text-gray-400 text-sm border border-gray-200`}
      >
        {block.content ? (
          <div className="w-full p-3">
            {/* WhatsApp VN Style Player */}
            <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-lg p-3 border border-green-200">
              <div className="flex items-center gap-3">
                {/* Play Button */}
                <button
                  onClick={() => {
                    // Try to play via iframe postMessage for YouTube/Google Drive
                    const iframe = document.getElementById(`voice-iframe-${block.id}`) as HTMLIFrameElement;
                    if (iframe && iframe.contentWindow) {
                      iframe.contentWindow.postMessage('{"event":"command","func":"playVideo","args":""}', '*');
                    }
                    // Try audio element for direct URLs
                    const audio = document.getElementById(`voice-audio-${block.id}`) as HTMLAudioElement;
                    if (audio) {
                      audio.play().catch(() => {});
                    }
                  }}
                  className="w-10 h-10 bg-green-500 hover:bg-green-600 rounded-full flex items-center justify-center flex-shrink-0 transition-colors shadow-md"
                >
                  <svg id={`play-icon-${block.id}`} className="w-5 h-5 text-white ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                    <polygon points="5 3 19 12 5 21 5 3"/>
                  </svg>
                </button>

                {/* Waveform / Progress Bar */}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-700 truncate mb-1">
                    {block.displayName || "Voice Note"}
                  </p>
                  {/* Fake waveform bars for VN style */}
                  <div className="flex items-end gap-0.5 h-6">
                    {[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30].map((i) => (
                      <div
                        key={i}
                        className="w-1 bg-green-400 rounded-full animate-pulse"
                        style={{
                          height: `${Math.random() * 20 + 4}px`,
                          animationDelay: `${i * 0.05}s`
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* Duration placeholder */}
                <span className="text-xs text-gray-500 flex-shrink-0">0:00</span>
              </div>

              {/* Hidden iframe for embed playback */}
              {(isGoogleDrive || isYouTube) && (
                <iframe
                  id={`voice-iframe-${block.id}`}
                  src={getEmbedUrl(block.content)}
                  className="hidden"
                  allow="autoplay; encrypted-media"
                />
              )}

              {/* Hidden audio element for direct MP3 URLs */}
              {!isGoogleDrive && !isYouTube && !isOEmbed && (
                <audio
                  id={`voice-audio-${block.id}`}
                  src={block.content}
                  className="hidden"
                />
              )}
            </div>
          </div>
        ) : (
          <div className="cursor-pointer w-full h-12 bg-[#f0f5fe] rounded-[6px] flex items-center justify-center mt-2 text-[#888888] text-xs gap-1.5">
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
            >
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" y1="19" x2="12" y2="23" />
              <line x1="8" y1="23" x2="16" y2="23" />
            </svg>
            <span>Paste URL Audio</span>
          </div>
        )}
      </div>
    );
  }
  return null;
}

const ArticleFormBuilder: React.FC<ArticleFormBuilderProps> = ({
  initialTitle = "",
  initialBlocks = [],
  courseId,
  itemId,
  subSectionId,
  parentSectionId,
  category = "article",
  isSectionLevel = false,
  onSave,
  onCancel,
  showHeaderButtons = true,
}) => {
  const [title, setTitle] = useState(initialTitle);
  const [blocks, setBlocks] = useState<Block[]>(initialBlocks);
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [draggingType, setDraggingType] = useState<ArticleBlockType | null>(
    null,
  );
  const [isDragOver, setIsDragOver] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [imagePickerBlockId, setImagePickerBlockId] = useState<string | null>(
    null,
  );

  const storageKey = itemId || courseId || "";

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

      console.log("[ArticleFormBuilder] Checking load condition:", {
        itemId,
        numericItemId,
        isTemporaryId,
        storageKey,
        isSectionLevel,
        subSectionId,
        parentSectionId,
      });

      // Determine which API to call based on level
      // - isSectionLevel=true: section level -> getAdminDetailSection
      // - parentSectionId is defined and different from subSectionId: sub-sub-section level -> getAdminDetailSubSubSection
      // - otherwise: sub-section level -> getAdminDetailSubSection
      let fetchFn;
      if (isSectionLevel) {
        fetchFn = getAdminDetailSection;
      } else if (parentSectionId) {
        fetchFn = getAdminDetailSubSubSection;
      } else {
        fetchFn = getAdminDetailSubSection;
      }

      // Skip API fetch if just came back from preview (keep local changes)
      const skipApiFetch =
        typeof window !== "undefined" &&
        localStorage.getItem(`preview_${itemId}`) !== null;

      // Fetch from API if valid numeric itemId
      if (
        itemId &&
        !isTemporaryId &&
        !isNaN(numericItemId) &&
        numericItemId > 0 &&
        !skipApiFetch
      ) {
        console.log(
          "[ArticleFormBuilder] Fetching from API for itemId:",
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
            console.log("[ArticleFormBuilder] API response:", res);
            // createRequest already returns response.data directly
            const data = res;
            if (data?.builder_fields && Array.isArray(data.builder_fields)) {
              const loadedBlocks = data.builder_fields.map(
                (f: any, idx: number) => {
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
                  };
                },
              );
              console.log("[ArticleFormBuilder] Loaded blocks:", loadedBlocks);
              setBlocks(loadedBlocks);
            }
            if (data?.title) {
              setTitle(data.title);
            }
          })
          .catch((err) =>
            console.error(
              "[ArticleFormBuilder] Failed to load sub-section:",
              err,
            ),
          )
          .finally(() => {
            isFetchingRef.current = false;
          });
      } else {
        console.log(
          "[ArticleFormBuilder] Using localStorage fallback, storageKey:",
          storageKey,
        );
        // Fallback to localStorage for temp IDs
        const saved = localStorage.getItem(`article_builder_${storageKey}`);
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            // Sanitize loaded blocks: ensure content is never null/empty/invalid
            const sanitized = parsed.map((block: any) => {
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
              return { ...block, content: safeContent };
            });
            setBlocks(sanitized);
          } catch {
            /* keep initial blocks */
          }
        }
      }

      // Always load title from localStorage
      const savedTitle = localStorage.getItem(`title_${storageKey}`);
      if (savedTitle) {
        setTitle(savedTitle);
      }
    }
    setIsHydrated(true);
  }, [storageKey, itemId, isSectionLevel, subSectionId, parentSectionId]);

  useEffect(() => {
    if (typeof window !== "undefined" && storageKey && isHydrated) {
      localStorage.setItem(
        `article_builder_${storageKey}`,
        JSON.stringify(blocks),
      );
      localStorage.setItem(`title_${storageKey}`, title);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blocks, title, storageKey, isHydrated]);

  const activeBlock = blocks.find((b) => b.id === activeBlockId);

  // Callback when template is successfully applied via ToolboxSidebar
  const handleApplyTemplateSuccess = useCallback(() => {
    if (!itemId || isSectionLevel) return;

    // Compute isTemporaryId inline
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
          if (data?.builder_fields && Array.isArray(data.builder_fields)) {
            const loadedBlocks = data.builder_fields.map(
              (f: any, idx: number) => ({
                id: `block_${Date.now()}_${idx}`,
                type: f.type,
                content: f.content || "",
                order: f.sort_order || idx,
              }),
            );
            setBlocks(loadedBlocks);
            if (loadedBlocks.length > 0) {
              setActiveBlockId(loadedBlocks[0].id);
            }
          }
          if (data?.title) {
            setTitle(data.title);
          }
        })
        .catch((err) =>
          console.error(
            "[ArticleFormBuilder] Failed to reload after template apply:",
            err,
          ),
        );
    }
  }, [itemId, subSectionId, parentSectionId, isSectionLevel]);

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
        const loadedBlocks = template.builder_fields.map(
          (f: any, idx: number) => {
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
            };
          },
        );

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
    const newBlock: Block = {
      id: `block_${Date.now()}`,
      type: draggingType,
      content: "",
      order: blocks.length,
    };
    setBlocks([...blocks, newBlock]);
    setActiveBlockId(newBlock.id);
    setDraggingType(null);
    toast.success(`Block ${draggingType} ditambahkan`);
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

  const handleAddBlock = (type: ArticleBlockType) => {
    const newBlock: Block = {
      id: `block_${Date.now()}`,
      builder_field_id: null, // New blocks don't have ID yet
      type,
      content: "",
      order: blocks.length,
    };
    setBlocks([...blocks, newBlock]);
    setActiveBlockId(newBlock.id);
    toast.success(`Block ${type} ditambahkan`);
  };

  const handleUpdateBlock = (updated: Block) => {
    setBlocks(blocks.map((b) => (b.id === updated.id ? updated : b)));
  };
  const handleDeleteBlock = (id: string) => {
    setBlocks(blocks.filter((b) => b.id !== id));
    if (activeBlockId === id) setActiveBlockId(null);
    toast.success("Block dihapus");
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave({ title, blocks });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      {showHeaderButtons && (
        <div className="flex items-center justify-end mb-4 gap-2">
          <button
            type="button"
            onClick={() => setShowPreview(true)}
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

      <div className="flex gap-4" style={{ height: "calc(100vh - 200px)" }}>
        <ToolboxSidebar
          category={category}
          courseId={courseId}
          subSectionId={subSectionId}
          onDragStart={(type) => setDraggingType(type as ArticleBlockType)}
          onAddComponent={(type) => handleAddBlock(type as ArticleBlockType)}
          onApplyTemplate={(template) => {
            if (template.builder_fields && template.builder_fields.length > 0) {
              const loadedBlocks = template.builder_fields.map(
                (f: any, idx: number) => {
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
                  };
                },
              );
              // Append template blocks to existing blocks (not replace)
              const newBlocks = [...blocks, ...loadedBlocks];
              setBlocks(newBlocks);
              setActiveBlockId(loadedBlocks[0]?.id || null);
              toast.success("Template diterapkan ke canvas");
            }
          }}
          onApplyTemplateSuccess={handleApplyTemplateSuccess}
        />

        <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
          <div className="flex-shrink-0 bg-white rounded-[12px] shadow-sm border border-[#e2e8f0] p-4 mb-3">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-bold text-primary1 text-lg">
                  Canvas Artikel
                </h3>
                <p className="text-xs text-neutral3 mt-0.5">
                  Drag untuk mengubah urutan
                </p>
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-[#6b7280] uppercase tracking-wider block mb-1.5">
                Judul Artikel
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ketik judul artikel di sini..."
                className="w-full border border-[#e2e8f0] rounded-[8px] px-3 py-2 text-sm text-primary1 outline-none focus:border-primary1 transition-colors"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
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

            {!isHydrated ? (
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-24 bg-gray-100 rounded-[12px] animate-pulse"
                  />
                ))}
              </div>
            ) : (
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
                              } ${
                                snapshot.isDragging
                                  ? "shadow-lg opacity-90"
                                  : "cursor-pointer"
                              }`}
                            >
                              {/* Drag Handle */}
                              <div
                                {...provided.dragHandleProps}
                                className={`cursor-grab active:cursor-grabbing flex-shrink-0 mt-0.5 p-1 rounded hover:bg-gray-100 ${
                                  snapshot.isDragging
                                    ? "text-blue-500"
                                    : "text-gray-400"
                                }`}
                              >
                                <DragHandle />
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs font-semibold">
                                      #{index + 1}
                                    </span>
                                    <p className="font-semibold text-gray-700 text-sm capitalize">
                                      {block.type.replace("_", " ")}
                                    </p>
                                  </div>

                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeleteBlock(block.id);
                                    }}
                                    className="p-1.5 rounded-md bg-red-50 text-red-500 hover:bg-red-100 transition-all flex items-center justify-center"
                                  >
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      height="14px"
                                      width="14px"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                    >
                                      <polyline points="3 6 5 6 21 6" />
                                      <path d="M19 6l-1 14H6L5 6" />
                                      <path d="M9 6V4h6v2" />
                                    </svg>
                                  </button>
                                </div>

                                <BlockPreview
                                  block={block}
                                  onUpdate={(content) =>
                                    handleUpdateBlock({
                                      ...block,
                                      content,
                                    })
                                  }
                                  onOpenImagePicker={(blockId) => {
                                    setImagePickerBlockId(blockId);
                                    setShowImagePicker(true);
                                  }}
                                />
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
            )}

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
        </div>

        <div className="w-72 bg-white rounded-[12px] shadow-sm border border-[#e2e8f0] flex-shrink-0 sticky top-0 h-[calc(100vh-140px)] flex flex-col overflow-hidden">
          <div className="px-4 pt-4 pb-3 border-b border-gray-100">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              KOMPONEN
            </p>
            <p className="text-sm font-semibold text-primary1 mt-0.5 capitalize">
              {activeBlock
                ? activeBlock.type.replace("_", " ")
                : "Belum dipilih"}
            </p>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            {!activeBlock ? (
              <div className="flex flex-col items-center text-center pt-6">
                <svg
                  className="w-10 h-10 text-gray-200 mb-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <path d="M9 3v18M15 3v18M3 9h18M3 15h18" />
                </svg>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Klik komponen di canvas untuk mengedit propertinya
                </p>
              </div>
            ) : activeBlock.type === "rich_text" ? (
              <div className="space-y-4">
                <div className="bg-blue-50 rounded-lg p-3 text-center">
                  <svg
                    className="w-6 h-6 text-blue-400 mx-auto mb-1"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                  >
                    <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  <p className="text-xs text-blue-600 font-medium">
                    Edit konten langsung di canvas
                  </p>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider block mb-1.5">
                    Petunjuk
                  </label>
                  <textarea
                    value={activeBlock.uploadInstruction || ""}
                    onChange={(e) =>
                      handleUpdateBlock({
                        ...activeBlock,
                        uploadInstruction: e.target.value,
                      })
                    }
                    placeholder="Petunjuk tambahan..."
                    className="w-full border border-gray-200 rounded-[8px] px-3 py-2 text-sm text-primary1 outline-none focus:border-primary1 transition-colors resize-none"
                    rows={3}
                  />
                </div>
              </div>
            ) : activeBlock.type === "image" ? (
              <div className="space-y-4">
                {/* Image Preview */}
                {activeBlock.content && (
                  <div className="relative">
                    <img
                      src={activeBlock.content}
                      alt={activeBlock.caption || "Preview"}
                      className="w-full rounded-lg border border-gray-200"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                    <button
                      onClick={() => {
                        handleUpdateBlock({
                          ...activeBlock,
                          content: "",
                          caption: "",
                        });
                      }}
                      className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                  </div>
                )}
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider block mb-1.5">
                    Keterangan Gambar
                  </label>
                  <input
                    type="text"
                    value={activeBlock.caption || ""}
                    onChange={(e) =>
                      handleUpdateBlock({
                        ...activeBlock,
                        caption: e.target.value,
                      })
                    }
                    placeholder="Caption gambar"
                    className="w-full border border-gray-200 rounded-[8px] px-3 py-2 text-xs text-primary1 outline-none focus:border-primary1 transition-colors"
                  />
                </div>
                <label className="flex items-center gap-2 px-4 py-3 bg-blue-50 hover:bg-blue-100 rounded-[8px] cursor-pointer transition-colors border border-blue-200">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (ev) => {
                          handleUpdateBlock({
                            ...activeBlock,
                            content: ev.target?.result as string,
                          });
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                  <svg
                    className="w-4 h-4 text-blue-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                  >
                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                  <span className="text-xs text-blue-600 font-medium">
                    Upload dari Device
                  </span>
                </label>
              </div>
            ) : activeBlock.type === "video" ? (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider block mb-1.5">
                    URL Video
                  </label>
                  <input
                    type="text"
                    value={activeBlock.content}
                    onChange={(e) =>
                      handleUpdateBlock({
                        ...activeBlock,
                        content: e.target.value,
                      })
                    }
                    placeholder="https://youtube.com/..."
                    className="w-full border border-gray-200 rounded-[8px] px-3 py-2 text-sm text-primary1 outline-none focus:border-primary1 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider block mb-1.5">
                    Nama Tampilan
                  </label>
                  <input
                    type="text"
                    value={activeBlock.displayName || ""}
                    onChange={(e) =>
                      handleUpdateBlock({
                        ...activeBlock,
                        displayName: e.target.value,
                      })
                    }
                    placeholder="Nama video"
                    className="w-full border border-gray-200 rounded-[8px] px-3 py-2 text-sm text-primary1 outline-none focus:border-primary1 transition-colors"
                  />
                </div>
              </div>
            ) : activeBlock.type === "voice" ? (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider block mb-1.5">
                    URL Audio
                  </label>
                  <input
                    type="text"
                    value={activeBlock.content}
                    onChange={(e) =>
                      handleUpdateBlock({
                        ...activeBlock,
                        content: e.target.value,
                      })
                    }
                    placeholder="Google Drive, SoundCloud, Mixcloud, YouTube, atau direct .mp3"
                    className="w-full border border-gray-200 rounded-[8px] px-3 py-2 text-sm text-primary1 outline-none focus:border-primary1 transition-colors"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    Supported: Google Drive, SoundCloud, Mixcloud, YouTube, direct .mp3
                  </p>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider block mb-1.5">
                    Nama Tampilan
                  </label>
                  <input
                    type="text"
                    value={activeBlock.displayName || ""}
                    onChange={(e) =>
                      handleUpdateBlock({
                        ...activeBlock,
                        displayName: e.target.value,
                      })
                    }
                    placeholder="Nama voice"
                    className="w-full border border-gray-200 rounded-[8px] px-3 py-2 text-sm text-primary1 outline-none focus:border-primary1 transition-colors"
                  />
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {showPreview && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-[12px] w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-[#e2e8f0]">
              <h3 className="text-lg font-bold text-primary1">
                Preview Artikel
              </h3>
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
            <div className="flex-1 overflow-y-auto p-6">
              <h1 className="text-2xl font-bold text-primary1 mb-4">
                {title || "Tanpa Judul"}
              </h1>
              <div className="space-y-4">
                {blocks.length === 0 ? (
                  <p className="text-gray-400 italic">Belum ada konten</p>
                ) : (
                  blocks.map((block) => (
                    <div key={block.id}>
                      {(block.type === "rich_text" ||
                        block.type === "richtext") && (
                        <div
                          className="prose prose-sm max-w-none"
                          dangerouslySetInnerHTML={{
                            __html: block.content
                              ? (marked.parse(block.content) as string)
                              : "<p className='text-gray-400 italic'>Kosong</p>",
                          }}
                        />
                      )}
                      {block.type === "image" && block.content && (
                        <img
                          src={block.content}
                          alt={block.altText || ""}
                          className="max-w-full rounded-lg"
                        />
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Image Picker Modal */}
      <ImagePickerModal
        isOpen={showImagePicker}
        onClose={() => {
          setShowImagePicker(false);
          setImagePickerBlockId(null);
        }}
        onSelect={(image) => {
          if (imagePickerBlockId) {
            handleUpdateBlock({
              ...blocks.find((b) => b.id === imagePickerBlockId)!,
              content: image.full_url,
              caption: image.title,
            });
          }
          setShowImagePicker(false);
          setImagePickerBlockId(null);
        }}
      />
    </>
  );
};

export default ArticleFormBuilder;
export type { Block, ArticleBlockType as BlockType };
