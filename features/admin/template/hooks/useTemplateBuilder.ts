"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { findTemplateDetail, saveBuilderTemplate } from "../services/templateService";
import { canSaveTemplate, templateListUrl } from "../utils/templateAccess";
import type { TemplateCategory } from "../types";
import {
  COMP_DEFAULTS,
  type BuilderComponent,
  type BuilderComponentType,
} from "../types/builder";

let seq = 0;
function nextCompId() {
  seq += 1;
  return `comp_${Date.now()}_${seq}`;
}

export function useTemplateBuilder(templateId?: number) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const listUrl = templateListUrl(pathname);

  const rawCat = searchParams.get("category") as TemplateCategory | null;
  const initialCategory: TemplateCategory =
    rawCat === "quiz" || rawCat === "tugas" || rawCat === "artikel" ? rawCat : "quiz";

  const isEditing = templateId !== undefined;
  const [category, setCategory] = useState<TemplateCategory>(initialCategory);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [components, setComponents] = useState<BuilderComponent[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [loadedId, setLoadedId] = useState<number | null>(null);
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const ready = canSaveTemplate(templateId, loadedId);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  useEffect(() => {
    if (templateId === undefined) return;
    if (!Number.isSafeInteger(templateId) || templateId <= 0) {
      setLoadError("ID template tidak valid.");
      return;
    }
    let cancelled = false;
    findTemplateDetail(templateId)
      .then((data) => {
        if (!cancelled) {
          setTitle(data.title);
          setDescription(data.description);
          setCategory(data.category);
          setComponents(data.components);
          setSelectedId(data.components[0]?.id ?? null);
          setLoadedId(templateId);
        }
      })
      .catch((err) => {
        if (!cancelled) setLoadError(getApiErrorMessage(err, "Gagal memuat detail template"));
      });
    return () => {
      cancelled = true;
    };
  }, [templateId, attempt]);

  const retry = () => {
    setLoadError("");
    setAttempt((value) => value + 1);
  };

  const addComponent = (type: BuilderComponentType) => {
    const def = COMP_DEFAULTS[type];
    const next: BuilderComponent = {
      id: nextCompId(),
      type,
      label: def.label,
      hint: "",
      required: false,
      options: def.options ? [...def.options] : undefined,
    };
    setComponents((prev) => [...prev, next]);
    setSelectedId(next.id);
  };

  const removeComponent = (id: string) => {
    setComponents((prev) => prev.filter((c) => c.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const moveComponent = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= components.length) return;
    setComponents((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(fromIndex, 1);
      copy.splice(toIndex, 0, moved);
      return copy;
    });
  };

  const updateComponent = (id: string, patch: Partial<BuilderComponent>) => {
    setComponents((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const handleSave = async () => {
    if (!ready || isSubmitting) return;
    if (!title.trim()) {
      toast.error("Nama template belum diisi");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await saveBuilderTemplate({
        id: templateId,
        title,
        description,
        category,
        components,
      });
      toast.success(
        getApiSuccessMessage(
          res,
          isEditing ? "Template berhasil diperbarui!" : "Template berhasil dibuat!",
        ),
      );
      router.push(listUrl);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Gagal menyimpan template. Coba lagi."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedComponent = components.find((c) => c.id === selectedId) ?? null;

  return {
    isEditing,
    isLoading: !ready && !loadError,
    canSave: ready && !isSubmitting,
    loadError,
    retry,
    backToList: () => router.push(listUrl),
    isSubmitting,
    category,
    title,
    setTitle,
    description,
    setDescription,
    components,
    selectedId,
    setSelectedId,
    selectedComponent,
    addComponent,
    removeComponent,
    moveComponent,
    updateComponent,
    handleSave,
    isPreviewOpen,
    setIsPreviewOpen,
  };
}
