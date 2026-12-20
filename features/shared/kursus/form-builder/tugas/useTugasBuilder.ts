"use client";

import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getAdminDetailSection, getAdminDetailSubSection, getAdminDetailSubSubSection } from "@/app/api/admin/course";
import { uploadFile } from "@/app/api/request";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import { builderTitleKey, type BuilderLoadState } from "../shared";
import type { BlockType, Template } from "../ToolboxSidebar";
import {
  assignmentType, fieldsToBlocks, fileSettings, localTime, newBlock, type ApiField, type Block, type TugasDraft,
} from "./tugasModel";

export interface BuilderOptions {
  initialTitle?: string;
  initialBlocks?: Block[];
  initialStartTime?: string;
  initialDeadline?: string;
  assignmentType?: TugasDraft["assignmentType"];
  courseId?: string;
  itemId?: string;
  parentSectionId?: string;
  subSectionId?: string;
  isSectionLevel?: boolean;
  showConfigPanel?: boolean;
  fromPreview?: boolean;
  classroomPreviewKey?: string;
  onLoadStateChange?: (state: BuilderLoadState) => void;
  onChange?: () => void;
}

type Detail = { title?: string; type?: string; start_time?: string; end_time?: string; builder_fields?: ApiField[] };

function restore(saved: string, initial: TugasDraft): TugasDraft {
  const parsed = JSON.parse(saved);
  const data = Array.isArray(parsed) ? { blocks: parsed } : parsed;
  if (!Array.isArray(data.blocks)) throw new Error();
  return {
    title: data.title ?? initial.title,
    startTime: localTime(data.startTime ?? initial.startTime),
    deadline: localTime(data.deadline ?? initial.deadline),
    assignmentType: assignmentType(data.type ?? initial.assignmentType),
    blocks: data.blocks.map((block: Block) => ({ ...block, points: block.is_locked ? 0 : block.points ?? 0 })),
  };
}

export function useTugasBuilder(options: BuilderOptions) {
  const { itemId, courseId = "", parentSectionId, subSectionId, isSectionLevel, showConfigPanel, fromPreview, onLoadStateChange } = options;
  const { classroomPreviewKey } = options;
  const storageKey = itemId || courseId;
  const draftKey = `tugas_builder_${storageKey}`;
  const [initial] = useState<TugasDraft>(() => ({
    title: options.initialTitle ?? "", blocks: options.initialBlocks ?? [],
    startTime: localTime(options.initialStartTime), deadline: localTime(options.initialDeadline),
    assignmentType: options.assignmentType ?? "task",
  }));
  const [draft, setDraft] = useState(initial);
  const [state, setState] = useState<BuilderLoadState>("loading");
  const [attempt, setAttempt] = useState(0);
  const [uploading, setUploading] = useState<string[]>([]);
  const loadState = uploading.length ? "loading" : state;

  useEffect(() => { onLoadStateChange?.(loadState); }, [loadState, onLoadStateChange]);

  useEffect(() => {
    let active = true;
    async function load() {
      setState("loading");
      if (classroomPreviewKey) {
        const snapshot = fromPreview && sessionStorage.getItem(classroomPreviewKey);
        if (!fromPreview) sessionStorage.removeItem(classroomPreviewKey);
        setDraft(snapshot ? restore(snapshot, initial) : initial);
        setState("ready");
        return;
      }
      const previewKey = `preview_${storageKey}`;
      const preview = fromPreview || localStorage.getItem(previewKey) !== null;
      const numericId = Number(itemId);
      const existing = numericId > 0 && numericId <= 1e12;
      if (!showConfigPanel && existing && (isSectionLevel || parentSectionId || subSectionId) && !preview) {
        const fetchDetail = isSectionLevel ? getAdminDetailSection : parentSectionId ? getAdminDetailSubSubSection : getAdminDetailSubSection;
        const detail: Detail = await fetchDetail(numericId);
        if (!active) return;
        setDraft({
          title: detail.title || initial.title, blocks: fieldsToBlocks(detail.builder_fields ?? []),
          startTime: localTime(detail.start_time), deadline: localTime(detail.end_time),
          assignmentType: assignmentType(detail.type),
        });
      } else {
        const saved = localStorage.getItem(draftKey);
        if (saved && (preview || !showConfigPanel)) setDraft(restore(saved, initial));
        else setDraft(initial);
      }
      setState("ready");
    }
    load().catch(() => { if (active) setState("error"); });
    return () => { active = false; };
  }, [classroomPreviewKey, itemId, parentSectionId, subSectionId, isSectionLevel, fromPreview, draftKey, storageKey, initial, attempt, showConfigPanel]);

  useEffect(() => {
    if (classroomPreviewKey || !storageKey || state !== "ready") return;
    const { assignmentType: type, ...data } = draft;
    try {
      localStorage.removeItem(`preview_${storageKey}`);
      localStorage.setItem(draftKey, JSON.stringify(showConfigPanel ? { ...data, type } : data));
      localStorage.setItem(builderTitleKey("tugas", courseId, storageKey), draft.title);
    } catch {
      setState("error");
    }
  }, [classroomPreviewKey, draft, storageKey, state, courseId, draftKey, showConfigPanel]);

  function change(changes: Partial<TugasDraft>) {
    setDraft(current => ({ ...current, ...changes }));
    options.onChange?.();
  }

  function append(type: BlockType) {
    change({ blocks: [...draft.blocks, newBlock(type, draft.blocks.length)] });
  }

  function applyTemplate(template: Template) {
    if (!template.builder_fields?.length) return toast.error("Template belum berisi komponen.");
    const added = fieldsToBlocks(template.builder_fields, draft.blocks.length);
    change({ blocks: [...draft.blocks, ...added] });
    toast.success("Template ditambahkan ke canvas.");
  }

  async function upload(id: string, file: File) {
    if (uploading.includes(id)) return;
    setUploading(current => [...current, id]);
    try {
      const { file_name, url } = await uploadFile(file);
      if (!/^https?:\/\//.test(url)) throw new Error();
      setDraft(current => ({
        ...current, blocks: current.blocks.map(block => block.id !== id ? block : {
          ...block, content: JSON.stringify({ ...fileSettings(block.content), uploadedFileName: file_name || file.name, uploadedFileUrl: url }),
        }),
      }));
      options.onChange?.();
      toast.success("File berhasil diunggah.");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "File gagal diunggah. Coba lagi."));
    } finally {
      setUploading(current => current.filter(key => key !== id));
    }
  }

  return { draft, change, append, applyTemplate, upload, uploading, state, loadState, retry: () => setAttempt(attempt + 1) };
}

export type TugasBuilder = ReturnType<typeof useTugasBuilder>;
