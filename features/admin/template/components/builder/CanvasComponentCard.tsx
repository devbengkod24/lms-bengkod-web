"use client";

import React from "react";
import {
  RiArrowDownSLine,
  RiArrowUpSLine,
  RiDeleteBinLine,
  RiDraggable,
} from "@remixicon/react";
import type { BuilderComponent, BuilderComponentType } from "../../types/builder";
import { getComponentIcon } from "./TemplateToolbox";

const TYPE_LABELS: Record<BuilderComponentType, string> = {
  single_choice: "Single Choice",
  multiple_choice: "Multiple Choice",
  long_text: "Text",
  short_text: "Short Text",
  file_upload: "File Upload",
  rich_text: "Rich Text",
  image: "Image",
  video_embed: "Video Embedded",
};

interface CanvasComponentCardProps {
  component: BuilderComponent;
  index: number;
  total: number;
  isSelected: boolean;
  onSelect: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
  onDragStart: (e: React.DragEvent<HTMLDivElement>) => void;
  onDrop: (e: React.DragEvent<HTMLDivElement>) => void;
}

export function CanvasComponentCard({
  component: comp,
  index,
  total,
  isSelected,
  onSelect,
  onMoveUp,
  onMoveDown,
  onRemove,
  onDragStart,
  onDrop,
}: CanvasComponentCardProps) {
  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragOver={(e) => e.preventDefault()}
      onDrop={onDrop}
      onClick={onSelect}
      className={`group rounded-lg border bg-white p-3.5 transition-all cursor-pointer ${
        isSelected
          ? "border-navy800 ring-1 ring-navy800/20"
          : "border-line hover:border-lineStrong"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5 min-w-0">
          <RiDraggable size={15} className="mt-0.5 text-[#9CA3AF] shrink-0 cursor-grab" />
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#EEF2FF] text-navy900">
            {getComponentIcon(comp.type, 13)}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="!text-[11px] !font-medium text-navy800 bg-navy50 px-1.5 py-0.5 rounded">
                {TYPE_LABELS[comp.type]}
              </span>
              {comp.required && (
                <span className="!text-[11px] !font-medium text-danger bg-[#FEF2F2] px-1.5 py-0.5 rounded">
                  Wajib
                </span>
              )}
            </div>
            <div className="mt-1 !text-[13px] !font-medium text-ink break-words">
              {comp.label || "Tanpa label"}
            </div>
            {comp.hint && (
              <div className="mt-0.5 !text-[11px] !font-normal text-muted-foreground break-words">
                {comp.hint}
              </div>
            )}
            {comp.options && comp.options.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {comp.options.map((opt, optIdx) => (
                  <span
                    key={optIdx}
                    className="inline-flex items-center rounded border border-line bg-[#F9FAFB] px-2 py-0.5 !text-[11px] text-muted-foreground"
                  >
                    {opt}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            disabled={index === 0}
            onClick={onMoveUp}
            title="Pindah ke atas"
            className="rounded p-1 text-muted-foreground hover:bg-canvas hover:text-ink disabled:opacity-30"
          >
            <RiArrowUpSLine size={15} />
          </button>
          <button
            type="button"
            disabled={index === total - 1}
            onClick={onMoveDown}
            title="Pindah ke bawah"
            className="rounded p-1 text-muted-foreground hover:bg-canvas hover:text-ink disabled:opacity-30"
          >
            <RiArrowDownSLine size={15} />
          </button>
          <button
            type="button"
            onClick={onRemove}
            title="Hapus komponen"
            className="rounded p-1 text-danger/80 hover:bg-[#FEF2F2] hover:text-danger"
          >
            <RiDeleteBinLine size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
