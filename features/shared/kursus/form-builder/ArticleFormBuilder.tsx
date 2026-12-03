"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import {
  getAdminDetailSection,
  getAdminDetailSubSection,
  getAdminDetailSubSubSection,
} from "@/app/api/admin/course";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import {
  builderFieldsToArticleFields,
  type ApiBuilderField,
  type ArticleField,
} from "./article-editor/conversion";
import type { ArticleEditor } from "./article-editor/schema";

function CanvasSkeleton() {
  return (
    <div className="w-full pt-10">
      <div className="h-7 w-2/5 animate-pulse rounded-md bg-neutral5" />
      <div className="mt-8 space-y-3">
        <div className="h-3.5 w-full animate-pulse rounded bg-neutral5" />
        <div className="h-3.5 w-11/12 animate-pulse rounded bg-neutral5" />
        <div className="h-3.5 w-3/4 animate-pulse rounded bg-neutral5" />
      </div>
    </div>
  );
}

const ArticleBlockEditor = dynamic(() => import("./article-editor/ArticleBlockEditor"), {
  ssr: false,
  loading: CanvasSkeleton,
});

interface ArticleDetail {
  title?: string;
  builder_fields?: ApiBuilderField[];
}

type LoadState =
  | { status: "loading" }
  | { status: "ready"; fields: ArticleField[] }
  | { status: "error"; message: string };

interface ArticleFormBuilderProps {
  initialTitle?: string;
  itemId?: string;
  parentSectionId?: string | null;
  isSectionLevel?: boolean;
  isAdmin?: boolean;
  toolbarAction?: ReactNode;
  onChange?: () => void;
  onEditorReady?: (editor: ArticleEditor | null) => void;
}

function contentSignature(fields: ArticleField[]): string {
  return JSON.stringify(fields.map(({ type, content }) => [type, content.trim()]));
}

function isTemporaryId(itemId: string): boolean {
  return itemId.length >= 13 && !Number.isNaN(Number(itemId)) && Number(itemId) > 1e12;
}

function isArticleField(value: unknown): value is ArticleField {
  return (
    value !== null &&
    typeof value === "object" &&
    "type" in value &&
    typeof value.type === "string" &&
    "content" in value &&
    typeof value.content === "string"
  );
}

function readDraft(itemId: string): ArticleField[] | null {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(`article_builder_${itemId}`) ?? "null");
    return Array.isArray(parsed) ? parsed.filter(isArticleField) : null;
  } catch {
    return null;
  }
}

export default function ArticleFormBuilder({
  initialTitle = "",
  itemId = "",
  parentSectionId,
  isSectionLevel = false,
  isAdmin = true,
  toolbarAction,
  onChange,
  onEditorReady,
}: ArticleFormBuilderProps) {
  const [title, setTitle] = useState(initialTitle);
  const [loadState, setLoadState] = useState<LoadState>({ status: "loading" });
  const [loadAttempt, setLoadAttempt] = useState(0);
  const storedSignatureRef = useRef("");

  useEffect(() => {
    let cancelled = false;
    const previewFlagKey = `preview_${itemId}`;
    const isReturningFromPreview = localStorage.getItem(previewFlagKey) !== null;
    const clearPreviewFlag = window.setTimeout(() => localStorage.removeItem(previewFlagKey), 0);
    const cleanup = () => {
      cancelled = true;
      window.clearTimeout(clearPreviewFlag);
    };

    const draft = itemId ? readDraft(itemId) : null;
    const numericId = Number(itemId);
    if ((isReturningFromPreview && draft) || !itemId || isTemporaryId(itemId) || !(numericId > 0)) {
      storedSignatureRef.current = contentSignature(draft ?? []);
      setLoadState({ status: "ready", fields: draft ?? [] });
      return cleanup;
    }

    setLoadState({ status: "loading" });
    const fetchDetail = isSectionLevel
      ? getAdminDetailSection
      : parentSectionId
        ? getAdminDetailSubSubSection
        : getAdminDetailSubSection;

    fetchDetail(numericId)
      .then((detail: ArticleDetail | null) => {
        if (cancelled) return;
        const fields = builderFieldsToArticleFields(detail?.builder_fields ?? [], {
          keepFieldIds: true,
        });
        localStorage.setItem(`article_builder_${itemId}`, JSON.stringify(fields));
        storedSignatureRef.current = contentSignature(fields);
        if (detail?.title) {
          setTitle(detail.title);
          localStorage.setItem(`title_${itemId}`, detail.title);
        }
        setLoadState({ status: "ready", fields });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setLoadState({
          status: "error",
          message: getApiErrorMessage(error, "Gagal memuat isi artikel"),
        });
      });

    return cleanup;
  }, [itemId, isSectionLevel, parentSectionId, loadAttempt]);

  const handleTitleChange = (nextTitle: string) => {
    setTitle(nextTitle);
    localStorage.setItem(`title_${itemId}`, nextTitle);
    onChange?.();
  };

  const handleFieldsChange = (fields: ArticleField[]) => {
    const signature = contentSignature(fields);
    if (signature === storedSignatureRef.current) return;
    storedSignatureRef.current = signature;
    localStorage.setItem(`article_builder_${itemId}`, JSON.stringify(fields));
    onChange?.();
  };

  if (loadState.status === "loading") return <CanvasSkeleton />;

  if (loadState.status === "error") {
    return (
      <div className="mx-auto flex w-full max-w-[880px] flex-col items-center px-6 py-16 text-center">
        <p className="text-sm font-medium text-neutral1">{loadState.message}</p>
        <p className="mt-1 text-xs text-neutral3">
          Editor tidak dibuka agar isi artikel yang tersimpan tidak tertimpa.
        </p>
        <button
          type="button"
          onClick={() => setLoadAttempt((attempt) => attempt + 1)}
          className="mt-4 rounded-[8px] border border-gray-300 px-4 py-2 text-xs font-medium text-gray-600 transition-all hover:bg-gray-50"
        >
          Coba lagi
        </button>
      </div>
    );
  }

  return (
    <ArticleBlockEditor
      key={`${itemId}-${loadAttempt}`}
      initialFields={loadState.fields}
      title={title}
      isAdmin={isAdmin}
      toolbarAction={toolbarAction}
      onTitleChange={handleTitleChange}
      onFieldsChange={handleFieldsChange}
      onEditorReady={onEditorReady}
    />
  );
}

export type { ArticleField };
