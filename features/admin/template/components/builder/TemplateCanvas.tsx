"use client";

import React, { useState } from "react";
import { RiAddBoxLine } from "@remixicon/react";
import type { BuilderComponent, BuilderComponentType } from "../../types/builder";
import { CanvasComponentCard } from "./CanvasComponentCard";

interface TemplateCanvasProps {
  components: BuilderComponent[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onAddComponent: (type: BuilderComponentType) => void;
  onMoveComponent: (fromIndex: number, toIndex: number) => void;
  onRemoveComponent: (id: string) => void;
}

export function TemplateCanvas({
  components,
  selectedId,
  onSelect,
  onAddComponent,
  onMoveComponent,
  onRemoveComponent,
}: TemplateCanvasProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDropOnCanvas = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const toolboxType = e.dataTransfer.getData("application/x-toolbox-type") as BuilderComponentType;
    if (toolboxType) onAddComponent(toolboxType);
  };

  const handleItemDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.dataTransfer.setData("application/x-canvas-index", String(index));
    e.dataTransfer.effectAllowed = "move";
  };

  const handleItemDrop = (e: React.DragEvent<HTMLDivElement>, targetIndex: number) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    const rawIndex = e.dataTransfer.getData("application/x-canvas-index");
    if (rawIndex !== "") {
      const fromIndex = Number(rawIndex);
      if (!Number.isNaN(fromIndex) && fromIndex !== targetIndex) {
        onMoveComponent(fromIndex, targetIndex);
      }
      return;
    }

    const toolboxType = e.dataTransfer.getData("application/x-toolbox-type") as BuilderComponentType;
    if (toolboxType) onAddComponent(toolboxType);
  };

  return (
    <section className="rounded-xl border border-line bg-white p-4 flex-1 flex flex-col min-h-[380px]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="!text-[14px] !font-semibold text-ink">Canvas</h3>
          <span className="inline-flex items-center rounded-md bg-[#F3F4F6] px-2 py-0.5 !text-[11px] !font-medium text-muted-foreground">
            {components.length} komponen
          </span>
        </div>
        <span className="!text-[11px] !font-normal text-muted-foreground">
          Seret komponen untuk mengubah urutan
        </span>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDropOnCanvas}
        className={`mt-3 flex-1 rounded-xl border transition-colors ${
          components.length === 0
            ? `border-dashed p-8 flex flex-col items-center justify-center text-center ${
                isDragOver ? "border-navy800 bg-navy50/40" : "border-lineStrong bg-[#F9FAFB]"
              }`
            : `p-3 space-y-2.5 ${
                isDragOver ? "border-navy800 bg-navy50/20" : "border-line bg-[#F9FAFB]/60"
              }`
        }`}
      >
        {components.length === 0 ? (
          <>
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF2FF] text-navy900">
              <RiAddBoxLine size={18} />
            </div>
            <span className="!text-[14px] !font-semibold text-ink">Drag komponen ke sini</span>
            <span className="mt-1 max-w-[300px] !text-[12px] !font-normal leading-relaxed text-muted-foreground">
              Tarik komponen dari panel Toolbox di sebelah kiri untuk mulai menyusun struktur template
            </span>
          </>
        ) : (
          components.map((comp, idx) => (
            <CanvasComponentCard
              key={comp.id}
              component={comp}
              index={idx}
              total={components.length}
              isSelected={comp.id === selectedId}
              onSelect={() => onSelect(comp.id)}
              onMoveUp={() => onMoveComponent(idx, idx - 1)}
              onMoveDown={() => onMoveComponent(idx, idx + 1)}
              onRemove={() => onRemoveComponent(comp.id)}
              onDragStart={(e) => handleItemDragStart(e, idx)}
              onDrop={(e) => handleItemDrop(e, idx)}
            />
          ))
        )}
      </div>
    </section>
  );
}
