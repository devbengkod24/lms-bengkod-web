"use client";

import React from "react";
import {
  RiAlignLeft,
  RiCheckboxLine,
  RiDraggable,
  RiImageLine,
  RiInputMethodLine,
  RiRadioButtonLine,
  RiText,
  RiUpload2Line,
  RiVideoLine,
} from "@remixicon/react";
import type { BuilderComponentType, ToolboxItem } from "../../types/builder";

interface TemplateToolboxProps {
  tools: ToolboxItem[];
  onAddTool: (type: BuilderComponentType) => void;
}

export function getComponentIcon(type: BuilderComponentType, size = 15) {
  switch (type) {
    case "single_choice":
      return <RiRadioButtonLine size={size} />;
    case "multiple_choice":
      return <RiCheckboxLine size={size} />;
    case "long_text":
      return <RiAlignLeft size={size} />;
    case "short_text":
      return <RiInputMethodLine size={size} />;
    case "file_upload":
      return <RiUpload2Line size={size} />;
    case "rich_text":
      return <RiText size={size} />;
    case "image":
      return <RiImageLine size={size} />;
    case "video_embed":
      return <RiVideoLine size={size} />;
  }
}

export function TemplateToolbox({ tools, onAddTool }: TemplateToolboxProps) {
  const handleDragStart = (
    e: React.DragEvent<HTMLButtonElement>,
    type: BuilderComponentType,
  ) => {
    e.dataTransfer.setData("application/x-toolbox-type", type);
    e.dataTransfer.effectAllowed = "copy";
  };

  return (
    <aside className="rounded-xl border border-line bg-white p-4 flex flex-col">
      <div>
        <h3 className="!text-[14px] !font-semibold text-ink">Toolbox</h3>
        <span className="block !text-[11px] !font-normal text-muted-foreground mt-0.5">
          Seret ke canvas
        </span>
      </div>

      <div className="mt-3.5 space-y-2.5">
        {tools.map((tool) => (
          <button
            key={tool.type}
            type="button"
            draggable
            onDragStart={(e) => handleDragStart(e, tool.type)}
            onClick={() => onAddTool(tool.type)}
            className="w-full flex items-center gap-2.5 rounded-lg border border-line bg-[#F9FAFB] px-2.5 py-2.5 text-left transition-colors hover:border-navy200 hover:bg-navy50/50 cursor-grab active:cursor-grabbing"
          >
            <RiDraggable size={14} className="text-[#9CA3AF] shrink-0" />
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#EEF2FF] text-navy900">
              {getComponentIcon(tool.type, 14)}
            </span>
            <span className="!text-[13px] !font-medium text-ink truncate">
              {tool.label}
            </span>
          </button>
        ))}
      </div>
    </aside>
  );
}
